import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { decide, researchQueue } from '../src/lib/research-review';
import { clearStore, getStore } from '../src/lib/gedcom-store';
import { loadOverrides, savePersonEdit } from '../src/lib/overrides-store';

test('archives • parent links unlock the next generation, not a spouse or an unverified ancestor',async t=>{
  const dir=await mkdtemp(path.join(tmpdir(),'geo-registers-'));
  t.after(async()=>{clearStore();await rm(dir,{recursive:true,force:true})});
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR=dir;
  await copyFile('data/overrides.json',path.join(dir,'overrides.json'));
  clearStore();
  const accept=async(key:string,evidence?:string)=>decide(key,'accept',(await researchQueue()).revision,'QA',evidence);
  const initial=(await researchQueue()).items.filter(p=>p.batch==='registres');
  assert.equal(initial.filter(p=>p.kind==='parent').length,6);
  assert.equal(initial.filter(p=>p.status==='pending').length,7);
  assert.ok(initial.every(p=>p.locator && p.refs.length>=2));
  await assert.rejects(accept('alphonse-kinsbourg','note'));
  await accept('anatole-kinsbourg');
  await accept('aline-weil');
  await accept('anatole-1858');
  await accept('alphonse-kinsbourg');
  await accept('marie-amelie-bloch');
  await assert.rejects(accept('david-kinsbourg'));
  await assert.rejects(accept('catherine-grumbach'));
  const g=await getStore();
  const a='research-anatole-kinsbourg';
  assert.deepEqual(g.childToParents.get('864'),[a,'research-aline-weil']);
  assert.deepEqual(g.childToParents.get(a),['research-alphonse-kinsbourg','research-marie-amelie-bloch']);
  assert.equal(g.persons.get(a)?.birthDateRaw,'19 APR 1858');
  assert.equal(g.spouseRelations.get(a)?.length ?? 0,0);
  assert.equal(g.spouseRelations.get('864')?.length,1);
  const data=await loadOverrides();
  for (const id of [a,'research-alphonse-kinsbourg','research-marie-amelie-bloch']) {
    assert.ok(data.newPersons.find(p=>p.id===id)?.sources?.some(s=>s.reference.includes('4E390/21-61720') && s.confidence==='unverified'));
  }
  await savePersonEdit('864',{birthDateRaw:'1 JAN 1900'},'QA');
  clearStore();
  await assert.rejects(accept('roger-remiremont'));
});
