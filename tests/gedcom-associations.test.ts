import test from 'node:test';
import assert from 'node:assert/strict';
import { getStore, getSpouses } from '../src/lib/gedcom-store';
import { notesFor, resolveMentions } from '../src/lib/gedcom/associations';
import { auditLinks } from '../src/lib/link-audit';

test('GEDCOM associations give context in both directions without creating relatives',async()=>{
  const g=await getStore();
  assert.equal(g.mentions?.length,18);
  const a=auditLinks(g);
  assert.equal(a.groups.mentioned.length,11);
  assert.equal(a.groups.isolated.length,5);
  assert.deepEqual(notesFor(g,'394')[0].peers,['58','59']);
  assert.match(notesFor(g,'59').find(n=>n.peers.includes('394'))!.reference,/1015.*2 juillet 1907/);
  assert.match(notesFor(g,'493')[0].note,/Fratrie signalée/);
  assert.equal(g.childToParents.get('493')?.length??0,0);
  assert.equal(notesFor(g,'932').length,1);
  assert.match(notesFor(g,'932')[0].note,/15 février 2002/);
  assert.match(notesFor(g,'192')[0].reference,/1395/);
  const link=g.mentions!.find(m=>m.person==='192')!;
  assert.deepEqual(resolveMentions([link],id=>id==='192'?undefined:id),[]);
  assert.deepEqual(resolveMentions([link],id=>id==='192'?'97':id),[]);
  assert.deepEqual(resolveMentions([link],id=>id==='97'?'new':id)[0].subjects,['new']);
});
test('Nathan evidence keeps conflicting dates and distinguishes parenthood from marriage',async()=>{
  const spouses=await getSpouses('924');
  const helene=spouses.find(s=>s.person?.id==='888')!;
  assert.equal(helene.marriages?.length,2);
  assert.match(helene.reference!.note,/Renée Aaron/);
  assert.equal(spouses.find(s=>s.person?.id==='911')?.kind,'uncertain');
  assert.equal((await getSpouses('911'))[0].reference?.tentative,true);
});
