import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { getStore, clearStore, getDuplicateKinships } from '../src/lib/gedcom-store';
import { mergePerson, loadOverrides, savePersonEdit, restoreLatest } from '../src/lib/overrides-store';
import { repairs } from '../src/lib/ancestry-repairs';
import { auditLinks } from '../src/lib/link-audit';
import { researchQueue, decide } from '../src/lib/research-review';
import { wouldMergeAncestors } from '../src/lib/duplicate-analysis';

test('restore three generations, preserve newer evidence and guard against another merge',async t=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'geo-cycles-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR=dir;
  await copyFile('data/overrides.json', path.join(dir,'overrides.json'));
  clearStore();
  const kin=await getDuplicateKinships();
  const original=auditLinks(await getStore());
  assert.equal(wouldMergeAncestors(kin,[{keepId:'197',deleteId:'431'}]),false);
  for(const p of repairs){
    const keepId=p.target,deleteId=p.separate![0][0][0];
    assert.ok(wouldMergeAncestors(kin,[{keepId,deleteId}]));
    await mergePerson(keepId,deleteId,keepId==='431'?{birthDateRaw:'26 MAR 1828',birthPlace:'Lauterbourg'}:
      keepId==='569'?{occupation:'rabbin',birthPlace:'Metz'}:{},'QA');
  }
  await savePersonEdit('431',{deathDateRaw:'25 DEC 1825'},'QA',undefined,
    {id:'archive',event:'Décès',reference:'Lauterbourg',confidence:'unverified'});
  clearStore();
  assert.equal(auditLinks(await getStore()).groups.loops.length,original.groups.loops.length+3);
  for(const p of repairs){
    const q=await researchQueue();
    assert.equal(q.items.find(x=>x.key===p.key)?.status,'pending');
    await assert.rejects(decide(p.key,'accept',q.revision-1,'QA'));
    await decide(p.key,'accept',q.revision,'QA');
    const state=await loadOverrides();
    for(const id of [p.target,p.separate![0][0][0]]) {
      assert.ok(state.persons[id].sources?.some(s=>s.reference.includes('GEDCOM familial')));
    }
  }
  const g=await getStore();
  assert.deepEqual(auditLinks(g).groups.loops,original.groups.loops);
  assert.deepEqual(auditLinks(g).groups.chronology,original.groups.chronology);
  assert.ok(!g.persons.get('431')?.birthDateRaw);
  assert.equal(g.persons.get('431')?.deathDateRaw,'25 DEC 1825');
  assert.equal(g.persons.get('435')?.birthDateRaw,'26 MAR 1828');
  assert.ok(!g.persons.get('569')?.occupation);
  assert.equal(g.persons.get('572')?.occupation,'rabbin');
  assert.deepEqual(await getDuplicateKinships(),kin);
  const state=await loadOverrides();
  assert.ok(state.persons['431'].sources?.some(s=>s.id==='archive'));
  await restoreLatest(state.history!.at(-1)!.id,'QA');
  clearStore();
  assert.equal((await researchQueue()).items.find(p=>p.key==='cycle-trenel')?.status,'pending');
  assert.ok(!(await getStore()).persons.has('572'));
});

test('reject a cycle introduced only by a combined operation',()=>{
  const entry=(...parents:string[])=>({parents,spouses:[],children:[]});
  const kin={a:entry('b'),b:entry(),c:entry('d'),d:entry()};
  const one={keepId:'a',deleteId:'d'}, two={keepId:'c',deleteId:'b'};
  assert.ok(!wouldMergeAncestors(kin,[one]));
  assert.ok(!wouldMergeAncestors(kin,[two]));
  assert.ok(wouldMergeAncestors(kin,[one,two]));
});
