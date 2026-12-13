import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {PersonRecord} from '../src/lib/gedcom-store';
import {audit, eligible, familyLeads, target} from '../src/lib/discoveries';
import {matches, searchWiki} from '../src/lib/discovery-search';

function person(id:string, deathYear?:string):PersonRecord {
  return {id,givenNames:'Hélène',surname:'DUPONT',displayName:'Hélène DUPONT',birthYear:'1850',deathYear,
    sex:'F',occupations:[],events:[],isAdopted:false,adoptiveParentIds:[],adoptedChildIds:[],marriedSurnames:[]};
}
const graph = {
  persons:new Map(['self','p','gp','other','sibling'].map(id=>[id,person(id,id==='self'?undefined:'1920')])),
  childToParents:new Map([['self',['p','p']],['p',['gp']],['sibling',['gp','other']],['gp',['self','missing']]]),
  parentToChildren:new Map([['gp',['p','sibling','sibling']]])
};
test('limits discovery to identified people with credible death years and a missing parent',()=>{
  assert.equal(eligible(person('a')),false);
  assert.equal(eligible({...person('a','2000'),surname:''}),false);
  assert.equal(eligible(person('a','2100'),2026),false);
  assert.equal(eligible(person('a','1820')),false);
  assert.equal(target(graph,'sibling'),undefined);
  assert.equal(target(graph,'self'),undefined);
  assert.equal(target(graph,'p')?.missing,1);
});
test('counts distinct direct ancestors, ignores missing records and terminates on cycles',()=>{
  const stats=audit(graph,'self');
  assert.deepEqual([stats.total,stats.none,stats.one],[2,0,2]);
  assert.equal(audit(graph,'self',true).total,5);
});
test('co-parents remain suggestions and never change relationships',()=>{
  const snapshot=structuredClone(graph);
  const links=familyLeads(graph,'p');
  assert.equal(links.length,1);
  assert.equal(links[0].links[0].href,'/person/other');
  assert.deepEqual(graph,snapshot);
});
const row=target(graph,'p')!;
const claim=(value:{id?:string;time?:string;precision?:number})=>[{mainsnak:{datavalue:{value}}}];
const human={
  id:'Q42',labels:{fr:{value:'Helene Dupont'}},
  claims:{P31:claim({id:'Q5'}),P570:claim({time:'+1920-01-01T00:00:00Z',precision:9}),P25:claim({id:'Q51'})}
};
test('excludes undated homonyms, non-humans and conflicting years',()=>{
  assert.equal(matches(row,human),true);
  assert.equal(matches({...row,death:'1919'},human),false);
  assert.equal(matches({...row,surname:'Durand'},human),false);
  assert.equal(matches(row,{...human,claims:{...human.claims,P31:[]}}),false);
  assert.equal(matches(row,{...human,claims:{...human.claims,P570:[]}}),false);
  assert.equal(matches(row,{...human,claims:{...human.claims,P569:claim({time:'+1900-01-01',precision:9})}}),false);
});
test('manual lookup transmits names but no private metadata, resolves relatives and distinguishes outages',async t=>{
  const calls:string[]=[];
  const outputs=[{search:[{id:'Q42'}]},{entities:{Q42:human}},{entities:{Q51:{id:'Q51',labels:{fr:{value:'Jeanne Exemple'}}}}}];
  t.mock.method(globalThis,'fetch',async(url:string)=>{
    calls.push(url);
    return outputs.length?Response.json(outputs.shift()!):new Response(null,{status:503});
  });
  const result=await searchWiki({...row,place:'Commune confidentielle'},new AbortController().signal);
  assert.match(result[0].detail,/Jeanne Exemple/);
  assert.equal(calls.length,3);
  assert.equal(new URL(calls[0]).searchParams.get('search'),'Hélène DUPONT');
  assert.doesNotMatch(calls.join(' '),/1850|1920|confidentielle/);
  await assert.rejects(searchWiki(row,new AbortController().signal),/indisponible/);
});
