import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reconcileFamilies } from '../src/lib/gedcom/family-reconciliation';
import type { FamilyRecord } from '../src/lib/gedcom-store';

const family = (id: string, values: Partial<FamilyRecord> = {}): FamilyRecord =>
  ({id, husbandId:'h', wifeId:'w', childrenIds:[], ...values});
const records = (...rows: FamilyRecord[]) => new Map(rows.map(row=>[row.id,row]));

test('combine complementary facts and preserve each child exactly once',()=>{
  const families = records(
    family('a',{marriageDateRaw:'1911',marriagePlace:'Bas Rhin',childrenIds:['1','2']}),
    family('b',{marriageDateRaw:'3 JAN 1911',marriagePlace:'Bas-Rhin',childrenIds:['2','3']}),
    family('c',{divorceDateRaw:'12 MAR 1940',childrenIds:['1']}),
  );
  reconcileFamilies(families);
  assert.equal(families.size,1);
  const [combined] = families.values();
  assert.equal(combined.marriageDateRaw,'3 JAN 1911');
  assert.equal(combined.divorceDateRaw,'12 MAR 1940');
  assert.deepEqual(combined.childrenIds.sort(),['1','2','3']);
});

test('preserve conflicting dates, possible remarriages, ambiguous links and unknown parents',()=>{
  const families = records(
    family('a',{marriageDateRaw:'3 JAN 1911'}),
    family('b',{marriageDateRaw:'3 JUL 1911'}),
    family('c',{childrenIds:['child']}),
    family('d',{husbandId:undefined,childrenIds:['other']}),
    family('e',{husbandId:undefined,childrenIds:['third']}),
  );
  const before = structuredClone(families);
  families.set('f',family('f',{husbandId:undefined,childrenIds:['other']}));
  reconcileFamilies(families);
  assert.deepEqual(families,before);
  for (const [left,right] of [
    [{marriageDateRaw:'BEF 1900'},{marriageDateRaw:'1900'}],
    [{marriagePlace:'Paris'},{marriagePlace:'Nantes'}],
    [{divorceDateRaw:'1935'},{divorceDateRaw:'1940'}],
  ]) {
    const pair = records(family('f',left),family('g',right));
    reconcileFamilies(pair);
    assert.equal(pair.size,2);
  }
});
