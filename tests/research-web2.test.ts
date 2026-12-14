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
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-web2-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR = dir;
  await copyFile('data/overrides.json', path.join(dir, 'overrides.json'));
  clearStore();
});
after(async () => { await rm(dir, { recursive: true, force: true }); });

test('online research before 2000: holds stay locked and accepted proposals land on the right records', async () => {
  const queue = await researchQueue();
  const batch = queue.items.filter(p => p.batch === 'web2');
  assert.equal(batch.length, 10);
  assert.equal(batch.filter(p => p.status === 'pending').length, 7);
  assert.equal(batch.filter(p => p.status === 'blocked').length, 3);
  assert.ok(batch.filter(p => p.status === 'blocked').every(p => p.hold));
  for (const p of batch.filter(p => p.hold)) await assert.rejects(decide(p.key, 'accept', queue.revision, 'QA'), p.key);

  for (const key of ['daniel-hauser-1999', 'lionel-hauser', 'jeanne-schwenk', 'edouard-schnapper', 'isaac-levy-rabbin', 'scheid-avocate']) {
    await decide(key, 'accept', (await researchQueue()).revision, 'QA');
  }
  const graph = await getStore();
  assert.equal(graph.persons.get('112')?.deathDateRaw, '15 SEP 1999');
  assert.equal(graph.persons.get('112')?.deathYear, '1999');
  assert.deepEqual([...(graph.childToParents.get('112') ?? [])].sort(), ['research-jeanne-schwenk', 'research-lionel-hauser']);
  assert.equal(graph.persons.get('research-lionel-hauser')?.displayName, 'Lionel HAUSER');
  assert.deepEqual(graph.childToParents.get('973'), ['research-edouard-schnapper']);
  assert.equal(graph.persons.get('973')?.birthDateRaw, '19 JAN 1895');

  const state = await loadOverrides();
  assert.ok(state.persons['556'].sources?.some(s => s.archive && s.url?.includes('jewishencyclopedia.com')));
  assert.ok(state.persons['746'].sources?.some(s => s.archive && s.url?.includes('wikipedia.org')));
  assert.ok(state.newPersons.find(n => n.id === 'research-jeanne-schwenk')?.sources?.every(s => s.confidence === 'unverified'));
});
