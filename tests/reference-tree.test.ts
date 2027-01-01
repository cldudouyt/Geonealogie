import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { referenceTree } from '../src/lib/review-copy';
import { databaseOverQuota } from '../src/lib/quota';
import { planReview } from '../src/lib/reviewed-january';

test('La copie ne remplace jamais les données en cas d’erreur d’accès ou de réseau', () => {
  assert.ok(databaseOverQuota(new Error('Server error (HTTP status 402)')));
  assert.ok(databaseOverQuota(new Error('Your account or project has exceeded the quota.')));
  for (const e of ['Network error','HTTP status 403','HTTP status 500','Missing session']) {
    assert.equal(databaseOverQuota(new Error(e)),false);
  }
});

test('Copie de consultation · périmètre, liens, sources et métiers sans écriture', async () => {
  const snapshot = await readFile('data/overrides.json','utf8');
  const copy = await referenceTree();
  const ids = new Set(copy.people.map(p => p.id));
  assert.equal(ids.size,866);
  assert.equal(copy.pairs.length,4);
  assert.equal(copy.entries.length,212);
  assert.equal(copy.entries.filter(p => p.probable).length,77);
  assert.ok(copy.entries.every(p => p.refs.length && ids.has(p.target) && (!p.linked || ids.has(p.linked))));
  assert.equal(copy.people.filter(p => p.job).length,219);
  assert.equal(copy.people.filter(p => p.jobSource && p.job).length,29);
  for (const p of copy.people) {
    for (const id of [...p.parents,...p.children,...p.adoptive,...p.adopted,...p.partners.map(q=>q.id)]) {
      assert.ok(ids.has(id));
    }
    for (const key of ['notes','photoUrl','history','birthPlaceFull','personVersions']) assert.ok(!(key in p));
  }
  assert.equal(copy.people.find(p => p.id==='79')?.job,'Tailleur d’habits');
  assert.equal(await readFile('data/overrides.json','utf8'),snapshot);
  const local = JSON.parse(snapshot);
  local.researchDecisions = {'jules-crestey':'dismissed'};
  local.persons['126'] = {occupation:'Correction prioritaire'};
  local.persons['79'] = {occupation:'Correction familiale'};
  const before = structuredClone(local);
  const {proposed,result} = await planReview(local);
  assert.deepEqual(local,before);
  assert.equal(proposed.persons['126'].occupation,'Correction prioritaire');
  assert.equal(copy.people.find(p=>p.id==='112')?.jobSource?.probable,true);
  assert.equal(copy.people.find(p=>p.id==='127')?.jobSource?.probable,false);
  assert.equal(proposed.persons['79'].occupation,'Correction familiale');
  assert.ok(!result.keys.includes('jules-crestey'));
  assert.ok(!result.keys.includes('prudence-villain'));
});
