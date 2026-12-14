import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { getSpouses, getStore, clearStore } from '../src/lib/gedcom-store';
import { GET } from '../src/app/api/export/gedcom/route';

let dir: string;
before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-unions-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR = dir;
  await copyFile('data/overrides.json', path.join(dir,'overrides.json'));
  clearStore();
});
after(async () => { await rm(dir, {recursive:true, force:true}); });

import { loadOverrides, restoreLatest } from '../src/lib/overrides-store';
import { auditLinks } from '../src/lib/link-audit';
import { reviewRobinMarriage, robinReview } from '../src/lib/marriage-review';
import { researchQueue, decide } from '../src/lib/research-review';

test('six families retain multiple marriage dates, places, religious type and remarriage', async () => {
  const g=await getStore();
  const ged=(await (await GET()).text()).replaceAll('\r','');
  for(const id of ['1304','1302','1229','1272','1287','1221']){
    const family=g.families.get(id)!;
    const [one,two] = family.marriages!;
    const block=ged.split('0 @'+id+'@ FAM\n')[1].split(/^0 /m)[0];
    assert.equal(block.match(/^1 MARR$/gm)?.length,2);
    assert.ok(block.includes('2 DATE '+one.dateRaw) && block.includes('2 DATE '+two.dateRaw));
    const a=(await getSpouses(family.husbandId!)).find(s=>s.person?.id===family.wifeId)!;
    const b=(await getSpouses(family.wifeId!)).find(s=>s.person?.id===family.husbandId)!;
    assert.equal(a.kind,b.kind);
    assert.deepEqual(a.marriages,b.marriages);
    if(id==='1229'||id==='1272')assert.equal(a.kind,'remarried');
    if(id==='1287')assert.match(block,/2 TYPE Religious marriage/);
    if(id==='1304'){
      assert.equal(a.marriageDateRaw,undefined);
      assert.equal(a.kind,'disputed');
      assert.equal(two.place,'Great and Little Tew');
    }
  }
});

test('one excluded event affects both partners, with evidence, stale checks and undo',async()=>{
  const revision=(await loadOverrides()).revision ?? 0;
  await assert.rejects(reviewRobinMarriage(revision+1,'QA'));
  await reviewRobinMarriage(revision,'QA');
  assert.equal(robinReview(await getStore()),undefined);
  await assert.rejects(reviewRobinMarriage(revision,'QA'));
  const state=await loadOverrides();
  for(const id of ['76','637']){
    assert.ok(state.persons[id].sources?.some(s=>s.event==='Mariage'&&s.reference.includes('1962')));
    assert.equal((await getSpouses(id)).find(s=>s.familyId==='1304')?.marriageDateRaw,'1 SEP 1990');
  }
  assert.equal((await getStore()).families.get('1020')?.marriageDateRaw,'9 NOV 1962');
  await restoreLatest(state.history!.at(-1)!.id,'QA');
  clearStore();
  assert.ok(robinReview(await getStore()));
});

test('five independent decisions resolve chronology and ancestry errors on a copy',async()=>{
  await reviewRobinMarriage((await loadOverrides()).revision ?? 0,'QA');
  for(const key of ['copies-gros','copies-ramon','jeanne-1977','henriette-1820']){
    await decide(key,'accept',(await researchQueue()).revision,'QA');
  }
  const audit=auditLinks(await getStore());
  assert.deepEqual(audit.groups.chronology,[]);
  assert.deepEqual(audit.groups.loops,[]);
  assert.deepEqual(audit.groups.roles,[]);
  assert.deepEqual(audit.groups.broken,[]);
  assert.equal(audit.groups.parents.length,19);
  assert.equal((await loadOverrides()).persons['59'].sources?.filter(s=>s.event==='Décès' && s.url?.includes('geneanet.org')).length,2);
});
