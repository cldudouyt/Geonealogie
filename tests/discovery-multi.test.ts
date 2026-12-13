import {test} from 'node:test';
import assert from 'node:assert/strict';
import { combineScans, searchSources } from '../src/lib/discovery-multi';
import { extractParents, searchArchives, searchBnf } from '../src/lib/discovery-records';
import { webAnswer } from '../src/lib/discovery-web';
import type { Scan, Target } from '../src/lib/discoveries';

const target:Target = {id:'private',name:'Hélène Dupont',given:'Hélène',surname:'Dupont',birth:'1843',death:'1910',place:'Confidentiel',missing:2};
const signal = new AbortController().signal;
const act = {
  Event:{'@eid':'E',EventDate:{Year:'1863'}},
  Person:['Hélène Dupont','Anne Duval','André Dufour','Lucie Durand'].map((name,i)=>({
    '@pid':String(i),PersonName:{PersonNameFirstName:name.split(' ')[0],PersonNameLastName:name.split(' ')[1]}
  })),
  RelationEP:['Bruid','Moeder van de bruid','Bruidegom','Moeder van de bruidegom'].map((role,i)=>({
    PersonKeyRef:String(i),EventKeyRef:'E',RelationType:role
  }))
};
test('marriage records keep spouses, namesakes and unrelated events separate',()=>{
  assert.deepEqual(extractParents(act,target,'Bruid',1863),['Anne Duval']);
  assert.deepEqual(extractParents(act,target,'Bruidegom',1863),[]);
  assert.deepEqual(extractParents(act,target,'Bruid',1900),[]);
  assert.deepEqual(extractParents({...act,RelationEP:[...act.RelationEP,act.RelationEP[0]]},target,'Bruid',1863),[]);
});
test('archive records require a matching year and role, use a fixed host and retain provenance',async t=>{
  const hit = {personname:'Helene DUPONT',_relationtype:'Bruid',eventdate:{year:1863},identifier:'xy-18',archive_code:'abc',archive_org:'Archives de test'};
  const docs = [{...hit,identifier:'https://example.invalid'},{...hit,_relationtype:'Moeder'},hit,hit];
  const urls:string[]=[];
  t.mock.method(globalThis,'fetch',async(url:string)=>{
    urls.push(url);
    return Response.json(url.includes('search.json')?{response:{docs}}:act);
  });
  const result=await searchArchives(target,signal,['1863']);
  assert.equal(urls.length,2);
  assert.equal(result.length,1);
  assert.deepEqual(result[0].parents,['Anne Duval']);
  assert.equal(result[0].links[0].label,'Archives de test');
  assert.match(result[0].links[0].href,/^https:\/\/www\.openarchieven\.nl\//);
  assert.doesNotMatch(urls.join(' '),/1843|1863|1910|private|Confidentiel/);
});
test('an outage affects only its own source and preserves reviewed or unavailable leads',async t=>{
  t.mock.method(globalThis,'fetch',async(url:string)=>{
    if (url.includes('bnf.fr')) return new Response('Bad Gateway',{status:502});
    if (url.includes('wikidata.org')) return Response.json({search:[]});
    return Response.json({response:{number_found:0}});
  });
  const scan=await searchSources(target,signal,[]);
  assert.equal(scan.partial,true);
  assert.deepEqual(scan.sources?.filter(s=>s.failed).map(s=>s.name),['BnF']);
  const old:Scan={partial:false,checked:'2024',leads:[
    {key:'Q1',title:'old',detail:'',links:[]},
    {key:'Q2',title:'reviewed',detail:'',links:[]},
    {source:'BnF',key:'bnf-5',title:'book',detail:'',links:[]}
  ]};
  const merged=combineScans(scan,old,key=>key==='Q2');
  assert.deepEqual(merged.leads.map(l=>l.key),['Q2','bnf-5']);
  assert.ok(merged.leads.every(l=>l.previous));
  assert.equal(combineScans(old,merged,()=>false),merged);
});
test('catalogue ignores conflicting dates, unrelated books and off-site links',async t=>{
  const record=(title:string,id:string)=>'<srw:recordData><dc:title>'+title+'</dc:title><dc:identifier>https://catalogue.bnf.fr/ark:/12148/'+id+'</dc:identifier></srw:recordData>';
  t.mock.method(globalThis,'fetch',async()=>new Response('<srw:numberOfRecords>4</srw:numberOfRecords>'+
    record('Hélène Dupont (1843-1910)','cb123')+record('Hélène Dupont (1898-1960)','cb124')+
    record('Jean Dupont','cb125')+record('Hélène Dupont','cb126').replace('catalogue.bnf.fr','example.invalid')));
  const result=await searchBnf(target,signal);
  assert.deepEqual(result.map(r=>r.key),['bnf-cb123']);
});
test('web answers require source evidence and the associated search suggestions',()=>{
  const meta={groundingChunks:[{web:{uri:'https://example.com/x',title:'Notice'}}],groundingSupports:[{groundingChunkIndices:[0]}],searchEntryPoint:{renderedContent:'<div>Recherche</div>'}};
  assert.equal(webAnswer('piste',meta)?.links[0].label,'Notice');
  assert.equal(webAnswer('piste',undefined),null);
  assert.equal(webAnswer('piste',{...meta,searchEntryPoint:undefined}),null);
  assert.equal(webAnswer('piste',{...meta,groundingChunks:[{web:{uri:'javascript:void(0)'}}]}),null);
});
