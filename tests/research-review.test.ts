import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { decide, researchQueue } from '../src/lib/research-review';
import { spousesOutsideLine } from '../src/components/tree/ancestor-spouses';
import { buildAncestorLayout } from '../src/components/tree/useAncestorLayout';
import { getStore, clearStore, getTreeCentered } from '../src/lib/gedcom-store';
import { loadOverrides, restoreLatest, savePersonEdit } from '../src/lib/overrides-store';
import { readEditSource } from '../src/lib/edit-source';

let dir:string;
before(async()=>{
  dir=await mkdtemp(path.join(os.tmpdir(),'geo-review-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR=dir;
  await copyFile('data/overrides.json',path.join(dir,'overrides.json'));
  clearStore();
});
after(async()=>{ await rm(dir,{recursive:true,force:true}); });

test('Rita appears as Narciso’s spouse without inventing a filiation for Pablo', async () => {
  for (const [focus, depth] of [['67', 1], ['69', 2]] as const) {
    const tree = await getTreeCentered(focus, depth);
    const lineage = new Set(buildAncestorLayout(tree, depth).map(p=>p.id));
    assert.ok(lineage.has('403'));
    assert.ok(!lineage.has('404'));
    assert.deepEqual(spousesOutsideLine(tree, lineage).get('403')?.map(p=>p.id), ['404']);
    assert.ok(!tree.links.some(l=>l.source==='404' && l.target==='67' && l.type==='parent'));
  }
  const pilar = await getTreeCentered('156', 1);
  assert.ok(!spousesOutsideLine(pilar, new Set(['156','403','404'])).has('403'));
});

test('reviewing records does not apply any changes, and acceptance can be rolled back',async()=>{
  const start=await loadOverrides();
  const q=await researchQueue();
  assert.equal(q.items.length,new Set(q.items.map(p=>p.key)).size);
  assert.ok(q.items.filter(p=>p.kind!=='merge').every(p=>p.refs.length && p.refs.every(([,url])=>new URL(url).protocol==='https:')));
  assert.deepEqual(await loadOverrides(),start);
  await assert.rejects(decide('egle','accept',q.revision,'QA'));
  await assert.rejects(decide('unknown','accept',q.revision,'QA'));
  await decide('rita','accept',q.revision,'QA');
  const g=await getStore();
  assert.ok(g.childToParents.get('67')?.includes('404'));
  const tree = await getTreeCentered('67', 1);
  const lineage = new Set(buildAncestorLayout(tree, 1).map(p=>p.id));
  assert.ok(lineage.has('404'));
  assert.ok(!spousesOutsideLine(tree, lineage).has('403'));
  assert.ok(g.parentToChildren.get('404')?.includes('67'));
  assert.ok([...g.families.values()].some(f=>f.childrenIds.includes('67') && f.wifeId==='404'));
  const now=await loadOverrides();
  for(const id of ['67','404']) assert.ok(now.persons[id].sources?.some(s=>s.url?.includes('familysearch.org') && s.confidence==='unverified'));
  await assert.rejects(decide('rita','accept',now.revision!,'QA'));
  await restoreLatest(now.history!.at(-1)!.id,'QA');
  assert.equal((await getStore()).childToParents.get('67')?.includes('404'),false);
  assert.equal((await researchQueue()).items.find(p=>p.key==='rita')?.status,'pending');
});

test('dependencies, concurrent approvals, dismissals and graph rebuilding',async()=>{
  const q=await researchQueue();
  const actions=await Promise.allSettled([1,2].map(()=>decide('malka','accept',q.revision,'QA')));
  assert.equal(actions.filter(r=>r.status==='fulfilled').length,1);
  const updated=await researchQueue();
  assert.equal(updated.items.find(p=>p.key==='egle')?.status,'pending');
  await decide('egle','accept',updated.revision,'QA');
  const g=await getStore();
  assert.ok(g.childToParents.get('research-malka')?.includes('research-egle'));
  await assert.rejects(decide('moise','accept',q.revision,'QA'));
  await decide('moise','dismiss',(await researchQueue()).revision,'QA');
  assert.equal((await getStore()).persons.has('research-moise'),false);
  await decide('moise','reopen',(await researchQueue()).revision,'QA');
  await decide('moise','accept',(await researchQueue()).revision,'QA');
  assert.equal((await getStore()).childToParents.get('195')?.length,2);
});

test('manual evidence appends, date conflicts are blocked, linked images only appear after approval',async()=>{
  const form=new FormData();
  form.set('sourceReference','Témoignage familial');
  form.set('sourceUrl','javascript:void(0)');
  assert.ok(readEditSource(form).error);
  form.delete('sourceUrl');
  const source=readEditSource(form).evidence!;
  await decide('eugenie-date','accept',(await researchQueue()).revision,'QA');
  await savePersonEdit('216',{nickname:'QA'},'QA',undefined,source);
  const sources=(await loadOverrides()).persons['216'].sources!;
  assert.ok(sources.some(s=>s.id===source.id));
  assert.ok(sources.some(s=>s.url?.includes('maisons-de-strasbourg')));
  assert.equal((await getStore()).persons.get('216')?.birthDateRaw,'15 JUL 1860');
  await savePersonEdit('205',{birthDateRaw:'1797'},'QA');
  await assert.rejects(decide('sabine-date','accept',(await researchQueue()).revision,'QA'));
  await decide('shop1933','accept',(await researchQueue()).revision,'QA');
  assert.ok((await loadOverrides()).persons['58'].sources?.some(s=>s.archive?.image?.startsWith('https://upload.wikimedia.org/')));
});

test('conflicting birth date stays on hold and an archive with three citations is shown only once',async()=>{
  const q = await researchQueue();
  await assert.rejects(decide('pablo-date','accept',q.revision,'QA'));
  await decide('dudouyt-film','accept',q.revision,'QA');
  const film = (await loadOverrides()).persons['58'].sources!.filter(s=>s.reference.includes('Paris filmé par Charles'));
  assert.equal(film.length,3);
  assert.equal(film.filter(s=>s.archive).length,1);
  for (const key of ['ledos-father','ledos-mother']) await decide(key,'accept',(await researchQueue()).revision,'QA');
  const graph=await getStore();
  assert.equal(graph.childToParents.get('135')?.length,2);
  assert.equal(graph.persons.get('135')?.birthPlace,'Serquigny');
});

test('Alsace records preserve disputed facts and unlock the Riedseltz date only after filiation',async()=>{
  const q=await researchQueue();
  const batch=q.items.filter(p=>p.batch==='alsace');
  assert.equal(batch.length,17);
  assert.equal(batch.filter(p=>p.status==='pending').length,10);
  for(const p of batch.filter(p=>p.status==='blocked')) {
    await assert.rejects(decide(p.key,'accept',q.revision,'QA'));
  }
  for(const key of ['borig-levy','vogel-meyer','salomon-ried','salomon-1816','rosele-ried','lauterbourg-1786','wallich-tables']) {
    await decide(key,'accept',(await researchQueue()).revision,'QA');
  }
  const graph=await getStore();
  assert.equal(graph.persons.get('433')?.deathDateRaw,'1823');
  assert.equal(graph.childToParents.get('433')?.length,2);
  assert.equal(graph.persons.get('research-salomon-ried')?.deathDateRaw,'20 JAN 1816');
  assert.equal(graph.persons.get('research-rosele-ried')?.displayName,'Rosine');
  const state=await loadOverrides();
  const parent=state.newPersons.find(n=>n.id==='research-borig-levy');
  assert.equal(parent?.sources?.length,2);
  assert.ok(parent?.sources?.every(s=>s.confidence==='unverified'));
  assert.ok(state.persons['432'].sources?.some(s=>s.archive && s.url?.includes('1993601')));
  assert.ok(state.persons['579'].sources?.some(s=>s.archive && s.url?.includes('ub.uni-frankfurt.de')));
});

test('Metz evidence preserves conflicts and unlocks each ancestral branch separately',async()=>{
  const q=await researchQueue();
  const series=q.items.filter(p=>p.batch==='metz');
  assert.equal(series.length,27);
  assert.equal(series.filter(p=>p.status==='pending').length,11);
  assert.equal(series.filter(p=>p.hold).length,7);
  for(const key of ['rosine-date','samuel-1666','grotwohl-isaac','edel-1654','sibylle-1775']) {
    await assert.rejects(decide(key,'accept',q.revision,'QA'));
  }
  await decide('salomon-grotwohl','accept',q.revision,'QA');
  const next=await researchQueue();
  assert.equal(next.items.find(p=>p.key==='grotwohl-isaac')?.status,'pending');
  assert.equal(next.items.find(p=>p.key==='edel-1654')?.status,'blocked');
  for(const key of ['edel-oppenheim','isaac-olry','michelette','fratche-1850','marc-beauvallon','david-nazareth','isaac-dictionnaire']) {
    await decide(key,'accept',(await researchQueue()).revision,'QA');
  }
  const expanded=await researchQueue();
  for(const p of series.filter(p=>p.status==='blocked'&&!p.hold)) {
    assert.equal(expanded.items.find(item=>item.key===p.key)?.status,'pending',p.key);
    await decide(p.key,'accept',(await researchQueue()).revision,'QA');
  }
  const graph=await getStore();
  assert.equal(graph.persons.get('570')?.deathDateRaw,'11 JUL 1666');
  assert.equal(graph.persons.get('research-salomon-grotwohl')?.deathDateRaw,'21 MAY 1607');
  assert.equal(graph.childToParents.get('research-edel-oppenheim')?.length,2);
  assert.equal(graph.childToParents.get('research-isaac-olry')?.length,2);
  assert.equal(graph.childToParents.get('research-michelette')?.length,1);
  assert.equal(graph.persons.get('516')?.deathDateRaw,'11 JAN 1850');
  const {persons}=await loadOverrides();
  assert.ok(persons['525'].sources?.some(s=>s.archive?.image?.startsWith('https://upload.wikimedia.org/')));
  assert.ok(persons['774'].sources?.some(s=>s.archive && !s.archive.image && s.url?.includes('museedelaresistanceenligne')));
  assert.ok(persons['574'].sources?.some(s=>s.archive && s.url?.includes('gallica.bnf.fr')));
});

test('siblings require both parents, record evidence on the whole family and roll back together',async()=>{
  const start = await researchQueue();
  const c = start.coverage;
  assert.equal(c.total,c.oneParent+c.twoParents+c.noParents+c.ambiguous.length);
  const batch = start.items.filter(p=>p.batch==='fratries');
  assert.equal(batch.length,41);
  assert.equal(batch.filter(p=>p.kind==='sibling').length,14);
  assert.equal(batch.find(p=>p.key==='jacques-trenel')?.status,'pending');
  assert.equal(batch.filter(p=>p.status==='pending').length,31);
  const accept = async(key:string)=>decide(key,'accept',(await researchQueue()).revision,'QA');
  await assert.rejects(accept('noemie-trenel'));
  await assert.rejects(accept('julie-reinherz'));
  await accept('adolphe-reinherz');
  await assert.rejects(accept('julie-reinherz'));
  await accept('hermine-sternberg');
  await assert.rejects(accept('judith-katz'));
  await accept('julie-reinherz');
  const g = await getStore();
  const child = 'research-julie-reinherz';
  const parents = ['research-adolphe-reinherz','research-hermine-sternberg'];
  assert.equal(g.persons.get(child)?.birthDateRaw,'18 JUL 1873');
  assert.deepEqual(g.childToParents.get(child),parents);
  assert.deepEqual(g.childToParents.get('312'),parents);
  for (const id of parents) assert.ok(g.parentToChildren.get(id)?.includes(child));
  assert.ok([...g.families.values()].some(f=>f.childrenIds.includes(child) && f.husbandId===parents[0] && f.wifeId===parents[1]));
  const state = await loadOverrides();
  const refs = batch.find(p=>p.key==='julie-reinherz')!.refs;
  for (const id of ['312',child,...parents]) {
    const row = state.newPersons.find(n=>n.id===id) ?? state.persons[id];
    for (const [,url] of refs) assert.ok(row.sources?.some(s=>s.url===url && s.confidence==='unverified'));
  }
  await assert.rejects(accept('julie-reinherz'));
  await restoreLatest(state.history!.at(-1)!.id,'QA');
  assert.ok(!(await getStore()).persons.has(child));
  assert.equal((await researchQueue()).items.find(p=>p.key==='julie-reinherz')?.status,'pending');
  await savePersonEdit('research-hermine-sternberg',{surname:'QA'},'QA');
  await assert.rejects(accept('julie-reinherz'));
});
