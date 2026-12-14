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
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-web3-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR = dir;
  await copyFile('data/overrides.json', path.join(dir, 'overrides.json'));
  clearStore();
});
after(async () => { await rm(dir, { recursive: true, force: true }); });

const year = (value?: string) => { const found = value?.match(/\d{4}/); return found ? Number(found[0]) : undefined; };

test('documentation found online only concerns people who died before 2000 and always names its source', async () => {
  const queue = await researchQueue();
  const batch = queue.items.filter(p => p.batch === 'web3');
  assert.equal(batch.length, 53);
  const graph = await getStore();
  for (const item of batch) {
    assert.equal(item.kind, 'archive', item.key);
    const person = graph.persons.get(item.target)!;
    const death = year(person.deathDateRaw), birth = year(person.birthDateRaw);
    assert.ok((death !== undefined && death <= 1999) || (death === undefined && birth !== undefined && birth <= 1900), `${item.key}: ${item.name} n’est pas établie comme décédée avant 2000`);
    assert.ok(item.refs.length >= 1 && item.refs.length <= 4, item.key);
    assert.equal(new Set(item.refs.map(([, url]) => url)).size, item.refs.length, `${item.key}: lien en double`);
    assert.ok(item.refs.every(([label, url]) => label.length > 5 && url.startsWith('https://')), item.key);
    assert.match(item.caution, /vérifier|confirmer|probable|possible|non |sans |extrait|arbres?|homonyme|écart|écrit/i, `${item.key}: la prudence ne dit rien d’utile`);
  }
  assert.equal(batch.filter(p => p.status === 'pending').length, 53);
});

test('accepting a document adds an unverified, archived source to the right record only', async () => {
  for (const key of ['doc-605', 'doc-215']) await decide(key, 'accept', (await researchQueue()).revision, 'QA');
  const state = await loadOverrides();
  const bicard = state.persons['605'].sources ?? [];
  assert.equal(bicard.length, 1);
  assert.ok(bicard[0].archive && bicard[0].url?.startsWith('https://www.legifrance.gouv.fr/'));
  assert.equal(bicard[0].confidence, 'unverified');
  assert.match(bicard[0].reference, /Mort en déportation/);
  const weill = state.persons['215'].sources ?? [];
  assert.ok(weill.length >= 1 && weill.every(s => s.confidence === 'unverified' && s.url?.includes('geneanet.org')));
  assert.equal(state.persons['98']?.sources, undefined, 'aucune autre fiche n’est touchée');
  const queue = await researchQueue();
  assert.equal(queue.items.find(p => p.key === 'doc-605')!.status, 'accepted');
  await assert.rejects(decide('doc-605', 'accept', queue.revision, 'QA'), /incompatible|traitée/);
  assert.equal(queue.items.filter(p => p.batch === 'web3' && p.status === 'pending').length, 51);
});
