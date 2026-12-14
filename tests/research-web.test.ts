import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { decide, researchQueue } from '../src/lib/research-review';
import { getStore, clearStore } from '../src/lib/gedcom-store';
import { loadOverrides } from '../src/lib/overrides-store';

let dir: string;
before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-web-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR = dir;
  await copyFile('data/overrides.json', path.join(dir, 'overrides.json'));
  clearStore();
});
after(async () => { await rm(dir, { recursive: true, force: true }); });

test('online research: holds stay locked and accepted proposals land on the right records', async () => {
  const queue = await researchQueue();
  const web = queue.items.filter(p => p.batch === 'web');
  assert.equal(web.length, 15);
  assert.equal(web.filter(p => p.status === 'pending').length, 8);
  assert.equal(web.filter(p => p.status === 'blocked').length, 7);
  assert.ok(web.filter(p => p.status === 'blocked').every(p => p.hold));
  for (const p of web.filter(p => p.hold)) await assert.rejects(decide(p.key, 'accept', queue.revision, 'QA'), p.key);

  for (const key of ['henriette-1820', 'kinsbourg-1942', 'samuel-coriat', 'martens-orsay', 'trenel-metz']) {
    await decide(key, 'accept', (await researchQueue()).revision, 'QA');
  }
  const graph = await getStore();
  assert.equal(graph.persons.get('492')?.birthDateRaw, '8 NOV 1820');
  assert.equal(graph.persons.get('492')?.birthYear, '1820');
  assert.equal(graph.persons.get('864')?.deathDateRaw, '28 JUL 1942');
  assert.deepEqual(graph.childToParents.get('641'), ['research-samuel-coriat']);
  assert.equal(graph.persons.get('research-samuel-coriat')?.displayName, 'Samuel CORIAT');
  assert.equal(graph.persons.get('576')?.birthDateRaw, '25 FEB 1748');

  const state = await loadOverrides();
  assert.ok(state.persons['899'].sources?.some(s => s.archive && s.url?.includes('musee-orsay.fr')));
  assert.ok(state.persons['576'].sources?.length === 3 && state.persons['576'].sources.every(s => s.confidence === 'unverified'));
  assert.ok(state.newPersons.find(n => n.id === 'research-samuel-coriat')?.sources?.every(s => s.confidence === 'unverified'));
});
