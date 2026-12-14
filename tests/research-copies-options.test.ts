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
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-copies-options-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR = dir;
  await copyFile('data/overrides.json', path.join(dir, 'overrides.json'));
  clearStore();
});
after(async () => { await rm(dir, { recursive: true, force: true }); });

async function row(key: string) { return (await researchQueue()).items.find(p => p.key === key)!; }
async function accept(key: string) { await decide(key, 'accept', (await researchQueue()).revision, 'QA'); clearStore(); }

test('dismissing a correction leaves the tree alone, and it can be reopened', async () => {
  const before = JSON.stringify((await loadOverrides()).mergedPersons);
  await decide('copies-ramon', 'dismiss', (await researchQueue()).revision, 'QA');
  clearStore();
  assert.equal((await row('copies-ramon')).status, 'dismissed');
  assert.equal(JSON.stringify((await loadOverrides()).mergedPersons), before);
  assert.deepEqual([...(await getStore()).childToParents.get('69')!].sort(), ['152', '153', '66', '67']);
  await assert.rejects(decide('copies-ramon', 'accept', (await researchQueue()).revision, 'QA'), /incompatible|traitée/);
  await decide('copies-ramon', 'reopen', (await researchQueue()).revision, 'QA');
  assert.equal((await row('copies-ramon')).status, 'pending');
});

test('the second HAUSER option keeps Gilberte as the mother and excludes the first', async () => {
  for (const key of ['copies-metz', 'copies-haguenauer-1', 'copies-haguenauer-2', 'copies-haguenauer-3']) await accept(key);
  assert.equal((await row('copies-hauser-renee')).status, 'pending');
  assert.equal((await row('copies-hauser-gilberte')).status, 'pending');
  await accept('copies-hauser-gilberte');
  await accept('copies-giron');

  const g = await getStore();
  for (const id of ['115', '114', '340']) {
    const parents = g.childToParents.get(id)!;
    assert.equal(parents.length, 2, `n° ${id} : deux parents`);
    assert.ok(parents.includes('852') && !parents.includes('339'), `n° ${id} : Gilberte, pas Renée`);
  }
  assert.ok(g.persons.has('339') && g.persons.has('852'), 'les deux mères restent dans l’arbre');
  assert.ok(g.parentToChildren.get('339') === undefined || g.parentToChildren.get('339')!.length === 0, 'Renée n’a plus d’enfant');
  assert.ok(g.spouseRelations.get('339')?.length, 'Renée reste conjointe de Gilles');
  assert.equal([...g.persons.values()].filter(p => p.displayName === 'Mathieu HAUSER').length, 1);
  const crowded = [...g.childToParents].filter(([id, parents]) => g.persons.has(id) && new Set(parents).size > 2).map(([id]) => id);
  assert.deepEqual(crowded, ['69'], 'seule la fiche de Ramon, traitée à part, a encore plus de deux parents');

  const renee = await row('copies-hauser-renee');
  assert.equal(renee.status, 'blocked');
  assert.match(renee.reason, /déjà été fusionnées/);
  await assert.rejects(decide('copies-hauser-renee', 'accept', (await researchQueue()).revision, 'QA'), /incompatible|traitée/);
});

test('after approvals both spouses, the profile, sources and the GEDCOM agree',async()=>{
  const g=await getStore();
  for (const [a,b,date] of [['100','641','13 DEC 1906'],['101','871','22 APR 1897'],
      ['438','533','27 FEB 1765'],['1011','102','25 JUN 1914']]) {
    const left=g.spouseRelations.get(a)?.find(s=>s.spouseId===b);
    const right=g.spouseRelations.get(b)?.find(s=>s.spouseId===a);
    assert.equal(left?.marriageDateRaw,date);
    assert.equal(right?.marriageDateRaw,date);
    assert.equal(left?.marriagePlace,right?.marriagePlace);
    assert.equal(left?.familyId,right?.familyId);
    assert.ok(g.families.has(left!.familyId));
  }
  for(const [a,b] of [['99','173'],['97','98'],['63','399']]){
    const left=g.spouseRelations.get(a)?.find(s=>s.spouseId===b);
    const right=g.spouseRelations.get(b)?.find(s=>s.spouseId===a);
    assert.equal(left?.marriageDateRaw,undefined);
    assert.equal(left?.alternatives?.length,2);
    assert.deepEqual(left?.alternatives,right?.alternatives);
  }
  const state=await loadOverrides();
  const {GET}=await import('../src/app/api/export/gedcom/route');
  const ged=(await (await GET()).text()).replaceAll('\r','');
  const entries=ged.split(/^0 /m);
  const families=entries.filter(s=>/^@[^@]+@ FAM\n/.test(s));
  assert.equal(families.length,g.families.size);
  assert.equal(new Set(families.map(s=>s.slice(s.indexOf(' FAM')))).size,families.length);
  const coriat=families.filter(f=>f.includes('1 HUSB @641@') && f.includes('1 WIFE @100@'));
  assert.equal(coriat.length,1);
  assert.match(coriat[0],/2 DATE 13 DEC 1906/);
  assert.match(coriat[0],/1 CHIL @109@/);
  assert.match(coriat[0],/1 CHIL @110@/);
  for(const [id,extra] of [['97','Industriel'], ['531','Rabbin de Marmoutier, brocanteur']]){
    const p=g.persons.get(id)!;
    assert.ok(p.occupations.includes(extra));
    assert.equal(new Set(p.occupations).size,p.occupations.length);
    assert.ok(state.persons[id].sources?.some(s=>s.event==='Profession'&&s.reference.includes(extra)));
    const block=entries.find(s=>s.startsWith('@'+id+'@ INDI'))!;
    for(const job of p.occupations) assert.ok(block.includes('1 OCCU '+job+'\n'));
  }
});
