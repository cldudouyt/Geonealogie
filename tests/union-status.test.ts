import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { getSpouses, getStore, getTreeCentered, clearStore } from '../src/lib/gedcom-store';
import { unionKind } from '../src/lib/unions';
import { reconcileFamilies } from '../src/lib/gedcom/family-reconciliation';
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

test('Caridad has four sourced relationships, one marriage, and a tentative partner', async () => {
  const partners = await getSpouses('66');
  const tree = await getTreeCentered('66');
  assert.equal(partners.length, 4);
  for (const [id,kind] of [['67','separatedMarriage'],['473','cohabitation'],['425','cohabitation'],['6580','uncertain']]) {
    const rel = partners.find(s => s.person?.id === id)!;
    assert.equal(rel.kind,kind);
    assert.ok(rel.reference && new URL(rel.reference.url).protocol === 'https:');
    const reverse = (await getSpouses(id)).find(s=>s.person?.id === '66')!;
    assert.equal(reverse.kind,kind);
    assert.deepEqual(reverse.reference,rel.reference);
    assert.ok(tree.links.some(l=>l.type==='spouse' && l.union===kind && [l.source,l.target].includes('66') && [l.source,l.target].includes(id)));
  }
  assert.deepEqual(partners.filter(s=>s.marriageDateRaw).map(s=>s.marriageDateRaw),['7 JAN 1911']);
  assert.equal(partners.find(s=>s.person?.id==='6580')?.reference?.tentative,true);
  const ged = (await (await GET()).text()).replaceAll('\r','');
  for (const [id,year] of [['6588','1919'],['6590','1922']]) {
    const block=ged.split('0 @'+id+'@ FAM\n')[1].split(/^0 /m)[0];
    assert.match(block,/1 _UST COHABITATION/);
    assert.ok(block.includes('2 TYPE Autre union officielle\n2 DATE '+year));
    assert.doesNotMatch(block,/1 MARR/);
  }
  const pablo = ged.split('0 @1018@ FAM\n')[1].split(/^0 /m)[0];
  for (const tag of ['1 HUSB @67@','1 WIFE @66@','1 _UST SEPARATED','1 MARR','2 DATE 7 JAN 1911']) {
    assert.ok(pablo.split('\n').includes(tag), tag);
  }
});

test('missing status is neutral, conflicts and divorces are not silently changed to marriages', async () => {
  assert.equal(unionKind({}),'unknown');
  assert.equal(unionKind({hasMarriage:true}),'married');
  assert.equal(unionKind({unionStatus:'COMMON_LAW'}),'commonLaw');
  assert.equal(unionKind({unionStatus:'SEPARATED'}),'separated');
  assert.equal(unionKind({unionStatus:'DIVORCED',hasMarriage:true}),'divorced');
  const f = {husbandId:'a',wifeId:'b',childrenIds:[]};
  const families = new Map([['1',{...f,id:'1',unionStatus:'MARRIED'}],['2',{...f,id:'2',unionStatus:'COHABITATION'}]]);
  reconcileFamilies(families);
  assert.equal(families.size,2);
  const g = await getStore();
  for (const [id, rows] of g.spouseRelations) {
    for (const row of rows) {
      const reverse = g.spouseRelations.get(row.spouseId)?.find(other=>other.spouseId===id);
      assert.ok(reverse);
      assert.equal(unionKind(row),unionKind(reverse));
      assert.equal(row.unionStatus,reverse.unionStatus);
    }
  }
});
