import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { integrateReviewed } from '../src/lib/reviewed-january';
import { getStore, clearStore, lastOccupation, getTreeCentered, getDuplicateKinships } from '../src/lib/gedcom-store';
import { loadOverrides, changeOverrides, restoreLatest } from '../src/lib/overrides-store';
import { analyzeDuplicates } from '../src/lib/duplicate-analysis';
import { researchQueue } from '../src/lib/research-review';

test('Métier · date de fin, ordre de saisie, absence et correction manuelle',()=>{
  const record={occupations:['Forgeron','Garçon de ferme','Instituteur'],events:[
    {type:'Forgeron',dateRaw:'FROM 1880 TO 1903'}, {type:'Garçon de ferme',dateRaw:'1900'},
    {type:'Domicile',dateRaw:'1905'}]};
  assert.equal(lastOccupation(record),'Forgeron');
  assert.equal(lastOccupation({...record,events:[]}),'Instituteur');
  assert.equal(lastOccupation({...record,occupationEdited:true,occupation:'Maçon'}),'Maçon');
  assert.equal(lastOccupation({...record,occupationEdited:true,occupation:''}),undefined);
  assert.equal(lastOccupation({occupations:[],events:[]}),undefined);
});

test('Validation familiale · lot réversible, idempotent et soumis aux décisions existantes',async t=>{
  const dir=await mkdtemp(path.join(tmpdir(),'geo-validation-'));
  t.after(async()=>{clearStore();await rm(dir,{recursive:true,force:true})});
  delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL; delete process.env.VERCEL;
  process.env.GEO_DATA_DIR=dir;
  await copyFile('data/overrides.json',path.join(dir,'overrides.json'));
  clearStore();
  const original=await loadOverrides();
  const initial=await researchQueue();
  const before=await getStore();
  const report=await integrateReviewed(original);
  assert.deepEqual(report,{pairs:4,keys:212,occupations:29});
  const after=await getStore();
  const queue=await researchQueue();
  assert.equal(queue.items.filter(i=>i.status==='accepted').length,212);
  assert.equal(queue.surnames.rows.filter(r=>!r.result).length,0);
  assert.equal(after.persons.size,866);
  assert.equal([...after.persons.values()].filter(p=>lastOccupation(p)).length,219);
  assert.deepEqual(new Set(after.childToParents.get('898')),new Set(['118','896']));
  assert.equal(after.persons.get('78')?.occupation,before.persons.get('709')?.occupation);
  assert.equal(after.persons.get('896')?.birthDateRaw,before.persons.get('896')?.birthDateRaw);
  assert.deepEqual(after.persons.get('126')?.occupations,['Tanneur','CHARPENTIER']);
  assert.equal(lastOccupation(after.persons.get('126')!),'Tanneur');
  assert.equal(after.persons.get('research-marc-trenel')?.occupation,'Médecin');
  assert.equal(after.persons.get('research-hermine-sternberg')?.occupation,'Pianiste');
  assert.equal(after.persons.get('research-henry-fromage')?.occupation,'Ferblantier');
  assert.ok(after.childToParents.get('91')?.includes('research-demosthenes-ochin'));
  assert.ok(after.childToParents.get('research-jules-crestey')?.includes('research-prudence-villain'));
  assert.equal((await getTreeCentered('79')).nodes.find(n=>n.id==='79')?.occupation,'Tailleur d’habits');
  assert.equal(analyzeDuplicates([...after.persons.values()],await getDuplicateKinships()).pairs.filter(p=>p.confidence!=='possible').length,0);
  for(const row of initial.items.filter(i=>i.hold)) assert.ok(!queue.items.some(x=>x.key===row.key && x.status==='accepted'));
  assert.ok(queue.coverage.ambiguous.every(x=>initial.coverage.ambiguous.some(b=>b.id===x.id)));
  for (const [id,p] of after.persons) if (id.startsWith('research-')) {
    assert.ok(p.displayName);
    const visited = new Set(after.childToParents.get(id));
    for (const next of visited) for (const ancestor of after.childToParents.get(next)??[]) visited.add(ancestor);
    assert.ok(!visited.has(id));
  }
  const saved=await loadOverrides();
  assert.equal(saved.history?.length,1);
  assert.equal(await integrateReviewed(saved),undefined);
  assert.equal(await integrateReviewed(original),undefined);
  await restoreLatest(saved.history!.at(-1)!.id,'QA');
  const reverted=await loadOverrides();
  assert.equal(reverted.reviewedJanuary2027,'reverted');
  assert.equal(await integrateReviewed(reverted),undefined);
  assert.deepEqual((await researchQueue()).coverage,initial.coverage);
  assert.deepEqual(reverted.persons,original.persons);
  assert.deepEqual(reverted.mergedPersons,original.mergedPersons);
  await changeOverrides('QA','Conserver les décisions',[],s=>{
    delete s.reviewedJanuary2027;
    s.ignoredDoublons=['454:896'];
    s.researchDecisions={'jules-crestey':'dismissed'};
    s.persons['79']={occupation:'Métier familial'};
  });
  const held=await integrateReviewed(await loadOverrides());
  assert.equal(held?.pairs,2);
  assert.equal((await getStore()).persons.has('research-prudence-villain'),false);
  assert.equal((await getStore()).persons.has('497'),true);
  assert.equal((await getStore()).persons.get('79')?.occupation,'Métier familial');
  assert.equal((await loadOverrides()).researchDecisions?.['jules-crestey'],'dismissed');
});
