import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

let dir: string;

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-merge-cascade-'));
  process.env.GEO_DATA_DIR = dir;
  process.env.GEDCOM_PATH = path.resolve(__dirname, 'fixtures/sample.ged');
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  // I14 (duplicate child) merges into I13 first, then I12 (duplicate mother)
  // merges into I11 — reproducing the real-world order where a person's own
  // duplicate is resolved before their parent's duplicate is noticed.
  await writeFile(path.join(dir, 'overrides.json'), JSON.stringify({
    persons: {}, newPersons: [], mergedPersons: { I14: 'I13', I12: 'I11' },
  }));
  const { clearStore } = await import('../src/lib/gedcom-store');
  clearStore();
});

after(async () => {
  const { clearStore } = await import('../src/lib/gedcom-store');
  clearStore();
  delete process.env.GEDCOM_PATH;
  await rm(dir, { recursive: true, force: true });
});

test('a cascading merge never leaves a duplicate id in a relation list', async () => {
  const { getParents, getChildren } = await import('../src/lib/gedcom-store');

  // I13 absorbed I14, whose second parent (I12) was itself later merged into
  // I11 — I13's parent list must end up as [I10, I11], not [I10, I11, I11].
  const parents = await getParents('I13');
  assert.deepEqual(parents.map(p => p.id).sort(), ['I10', 'I11']);

  const children = await getChildren('I10');
  assert.deepEqual(children.map(c => c.id).sort(), ['I13']);
});

test('family records follow merges so exports and graphs never point at a removed person', async () => {
  const { getStore } = await import('../src/lib/gedcom-store');
  const store = await getStore();
  for (const family of store.families.values()) {
    for (const id of [family.husbandId, family.wifeId, ...family.childrenIds]) {
      if (id) assert.ok(store.persons.has(id), `${family.id} references ${id}, which no longer exists`);
    }
    assert.equal(new Set(family.childrenIds).size, family.childrenIds.length);
  }
  const mother = store.families.get('F4')!;
  assert.equal(mother.wifeId, 'I11');
  assert.deepEqual(mother.childrenIds, ['I13']);
});

test('a parent link judged wrong can be detached without deleting the person', async () => {
  const { writeFile } = await import('node:fs/promises');
  const { getStore, clearStore } = await import('../src/lib/gedcom-store');
  await writeFile(path.join(dir, 'overrides.json'), JSON.stringify({
    persons: {}, newPersons: [], mergedPersons: {}, removedParentLinks: [{ child: 'I14', parent: 'I12' }],
  }));
  clearStore();
  const store = await getStore();
  assert.deepEqual(store.childToParents.get('I14'), ['I10']);
  assert.deepEqual(store.parentToChildren.get('I12') ?? [], []);
  assert.ok(store.persons.has('I12'), 'the detached parent keeps his record');
  assert.deepEqual(store.families.get('F4')!.childrenIds, []);
});

test('a chain of merges ends on the last keeper whatever the order of the entries', async () => {
  const { writeFile } = await import('node:fs/promises');
  const { getStore, clearStore } = await import('../src/lib/gedcom-store');
  // I13 goes to I8 first in the list, then I14 is declared merged into I13, which no longer exists as such.
  await writeFile(path.join(dir, 'overrides.json'), JSON.stringify({
    persons: {}, newPersons: [], mergedPersons: { I13: 'I8', I14: 'I13' }, deletedPersonIds: ['I13', 'I14'],
  }));
  clearStore();
  const store = await getStore();
  assert.ok(!store.persons.has('I13') && !store.persons.has('I14'), 'neither intermediate record survives');
  assert.deepEqual(store.childToParents.get('I8')?.sort(), ['I10', 'I11', 'I12'].sort());
  assert.ok(store.parentToChildren.get('I10')?.includes('I8'));
  assert.ok(!store.parentToChildren.get('I10')?.some(id => id === 'I13' || id === 'I14'));
  assert.equal(store.families.get('F4')!.childrenIds.join(), 'I8');
});
