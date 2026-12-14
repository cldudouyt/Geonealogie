import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditLinks } from '../src/lib/link-audit';
import type { getStore, PersonRecord } from '../src/lib/gedcom-store';

function sample(): Awaited<ReturnType<typeof getStore>> {
  const people = ['A','B','C','D','E','F'].map(id=>({
    id, displayName:id, adoptiveParentIds:[], adoptedChildIds:[],
  } as unknown as PersonRecord));
  return {
    persons:new Map(people.map(p=>[p.id,p])), families:new Map(),
    childToParents:new Map([['C',['A','B']],['D',['A','B']]]),
    parentToChildren:new Map([['A',['C','D']],['B',['C','D']]]),
    spouseRelations:new Map([['A',[{spouseId:'B', familyId:'F1'}]],['B',[{spouseId:'A',familyId:'F1'}]]]),
  };
}

test('link audit counts pairs once and distinguishes cycles from shared ancestors',()=>{
  const g=sample();
  const result=auditLinks(g);
  assert.equal(result.filiations,4);
  assert.equal(result.siblings,1);
  assert.equal(result.couples,1);
  assert.equal(result.groups.broken.length,0);
  assert.equal(result.groups.loops.length,0);
  assert.equal(result.groups.isolated.length,2);
  g.childToParents.set('A',['C']);
  g.parentToChildren.set('C',['A']);
  assert.deepEqual(auditLinks(g).groups.loops.map(f=>f.ids.sort()),[['A','C']]);
  g.childToParents.set('D',['A','B','C']);
  g.parentToChildren.set('C',['A','D']);
  const { groups }=auditLinks(g);
  assert.equal(groups.parents.length,1);
  assert.equal(groups.roles.filter(f=>f.ids[0]==='D'&&f.ids[1]==='C').length,1);
  g.spouseRelations.delete('B');
  assert.equal(auditLinks(g).groups.broken.length,1);
});

test('link audit identifies chronological conflicts and respects uncertain dates',()=>{
  const g=sample();
  g.persons.get('A')!.deathDateRaw='1850';
  g.persons.get('C')!.birthDateRaw='1900';
  g.persons.get('D')!.birthDateRaw='BEF 1900';
  g.persons.get('B')!.birthDateRaw='1820';
  g.persons.get('B')!.burialDateRaw='1 MAR 1901';
  g.persons.get('B')!.deathDateRaw='5 MAR 1901';
  for(const rows of g.spouseRelations.values())rows[0].marriageDateRaw='1818';
  const {groups}=auditLinks(g);
  assert.equal(groups.chronology.length,3);
  assert.ok(groups.chronology.every(f=>!f.ids.includes('D')));
});
