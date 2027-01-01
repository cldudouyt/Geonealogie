import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { catalog } from '../src/lib/research-catalog';
import { parseStrictFullDate } from '../src/lib/gedcom/date-normalizer';
import { planReview } from '../src/lib/reviewed-january';
import { loadOverrides } from '../src/lib/overrides-store';
import { researchQueue } from '../src/lib/research-review';
import { getStore, clearStore } from '../src/lib/gedcom-store';

let dir: string;
before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-catalog-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR = dir;
  await copyFile('data/overrides.json', path.join(dir, 'overrides.json'));
  clearStore();
});
after(async () => { await rm(dir, { recursive: true, force: true }); });

const year = (value?: string) => (/^\d{4}$/.test(value ?? '') ? Number(value) : undefined);

type Graph = Awaited<ReturnType<typeof getStore>>;
// Missing GEDCOM dates can now be supplied by a reviewed, dated birth record.
// Only count an accepted birth with the corresponding departmental archive.
async function documentedBirths() {
  const {proposed,result} = await planReview(await loadOverrides());
  const births = new Map<string,number>();
  for (const p of catalog) {
    if (p.kind !== 'archive' || p.civilEvent !== 'Naissance' || !result.keys.includes(p.key)) continue;
    const source = proposed.persons[p.target]?.sources?.find(s => s.archive && s.event === 'Naissance' &&
      s.confidence === 'confirmed' && s.url === p.refs[0][1] && s.url.startsWith('https://archives.eure.fr/ark:/'));
    const date = parseStrictFullDate(proposed.persons[p.target]?.birthDateRaw ?? '');
    if (source && date) births.set(p.target,date.year);
  }
  // Claude Maupomé, 2 novembre 1920, Paris 17e. Relevé Insee, Lannemezan, acte 53.
  // https://www.acte-deces.fr/recherche-deces-famille-maupome
  const notice = catalog.find(p => p.key === 'maupome-2006');
  if (notice?.kind === 'date' && notice.name === 'Claude MAUPOMÉ' && notice.to === '31 MAR 2006' &&
      notice.refs.some(([label]) => label.includes('65258, acte n° 53'))) births.set(notice.target,1920);
  return {births,accepted:new Set(result.keys)};
}
function historical(graph: Graph, id: string) {
  const person = graph.persons.get(id)!;
  const birth = year(person.birthYear), death = year(person.deathYear);
  if ((birth !== undefined && birth <= 1925) || (death !== undefined && death <= 1999)) return true;
  const born = (other: string) => year(graph.persons.get(other)?.birthYear) ?? 9999;
  const spouses = (graph.spouseRelations.get(id) ?? []).map(s => s.spouseId);
  return (graph.childToParents.get(id) ?? []).some(other => born(other) <= 1850) ||
    [...(graph.parentToChildren.get(id) ?? []), ...spouses].some(other => born(other) <= 1900);
}

test('every proposal concerns a historical person, names its evidence and states a caution', async () => {
  const graph = await getStore();
  const { births, accepted } = await documentedBirths();
  assert.equal(births.get('93'),1901);
  assert.equal(births.get('94'),1905);
  assert.equal(new Set(catalog.map(p => p.key)).size, catalog.length, 'clés uniques');
  for (const p of catalog) {
    assert.ok(p.detail.trim().length >= 20, `${p.key}: détail trop court`);
    assert.ok(p.caution.trim().length >= 10, `${p.key}: avertissement manquant`);
    // Copies of records are tidy-ups of the tree itself, checked by research-copies.test.ts, and cite no outside source.
    if (p.kind === 'merge') continue;
    assert.ok(p.refs.length > 0 && p.refs.every(([title, url]) => title.trim() && new URL(url).protocol === 'https:'), `${p.key}: références`);
    if (p.target.startsWith('research-')) {
      assert.ok(catalog.some(q => ((q.kind === 'parent' && !q.existing) || q.kind === 'sibling') && 'research-' + q.key === p.target), `${p.key}: la fiche ${p.target} n’est créée par aucune proposition`);
      continue;
    }
    const person = graph.persons.get(p.target);
    assert.ok(person, `${p.key}: fiche ${p.target} introuvable`);
    assert.equal(person.displayName, p.name, `${p.key}: nom différent de la fiche`);
    // Jeanine (1929–2019) was already in the catalogue. Both the historic
    // entry and its blocked index must stay out of automatic decisions.
    if (p.target === '133' && ['jeanine-houdet','jeanine-houdet-table'].includes(p.key)) {
      assert.equal(person.deathYear,'2019');
      if (p.key === 'jeanine-houdet-table') assert.ok(p.hold);
      assert.ok(!accepted.has(p.key));
      continue;
    }
    const documented = !person.birthYear && (births.get(p.target) ?? Infinity) <= 1925;
    assert.ok(documented || historical(graph, p.target), `${p.key}: ${p.name} n’est pas établie comme personne historique (naissance au plus en 1925, décès connu au plus en 1999, parent né au plus en 1850, conjoint ou enfant né au plus en 1900)`);
    if (p.kind === 'parent' && p.existing) {
      const parent = graph.persons.get(p.existing);
      assert.ok(parent, `${p.key}: fiche parente ${p.existing} introuvable`);
      assert.ok(historical(graph, p.existing), `${p.key}: le parent proposé n’est pas établi comme personne historique`);
    }
  }
});

test('no proposal is blocked by accident: only a declared hold or a missing ancestor blocks it', async () => {
  const queue = await researchQueue();
  for (const item of queue.items) {
    if (item.hold || item.kind === 'sibling' || item.kind === 'merge' || item.target.startsWith('research-')) continue;
    assert.equal(item.status, 'pending', `${item.key}: ${item.reason}`);
  }
});
