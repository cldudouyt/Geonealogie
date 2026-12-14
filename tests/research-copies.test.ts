import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { catalog } from '../src/lib/research-catalog';
import { decide, researchQueue } from '../src/lib/research-review';
import { getStore, clearStore } from '../src/lib/gedcom-store';
import { loadOverrides, restoreLatest, savePersonEdit } from '../src/lib/overrides-store';

let dir: string;
before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'geo-copies-'));
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  process.env.GEO_DATA_DIR = dir;
  await copyFile('data/overrides.json', path.join(dir, 'overrides.json'));
  clearStore();
});
after(async () => { await rm(dir, { recursive: true, force: true }); });

type Merge = Extract<(typeof catalog)[number], { kind: 'merge' }>;
const units = catalog.filter((p): p is Merge => p.kind === 'merge');
const extra = (unit: Merge) => unit.groups.reduce((n, group) => n + group.drop.length, 0);

// Problems are keyed by record number so a step can be compared with the one before it.
async function inspect() {
  const g = await getStore();
  const issues: string[] = [];
  for (const [child, list] of g.childToParents) {
    if (!g.persons.has(child)) continue;
    const parents = new Set(list);
    if (parents.size !== list.length) issues.push('parents en double ' + child);
    if (parents.size > 2) issues.push('plus de deux parents ' + child);
    for (const parent of parents) if (!g.persons.has(parent) || !g.parentToChildren.get(parent)?.includes(child)) issues.push('lien parent incohérent ' + child);
  }
  for (const [parent, list] of g.parentToChildren) {
    if (!g.persons.has(parent)) { if (list.length) issues.push('parent supprimé encore relié ' + parent); continue; }
    if (new Set(list).size !== list.length) issues.push('enfants en double ' + parent);
    for (const child of list) if (!g.persons.has(child) || !g.childToParents.get(child)?.includes(parent)) issues.push('lien enfant incohérent ' + parent);
  }
  for (const [id, list] of g.spouseRelations) {
    if (!g.persons.has(id)) continue;
    if (new Set(list.map(s => s.spouseId)).size !== list.length) issues.push('conjoints en double ' + id);
    for (const { spouseId } of list) if (!g.persons.has(spouseId) || !g.spouseRelations.get(spouseId)?.some(s => s.spouseId === id)) issues.push('conjoint incohérent ' + id);
  }
  const state = new Map<string, 1 | 2>();
  const cyclic = (id: string): boolean => {
    state.set(id, 1);
    for (const parent of g.childToParents.get(id) ?? []) if (state.get(parent) === 1 || (!state.has(parent) && cyclic(parent))) return true;
    state.set(id, 2);
    return false;
  };
  for (const id of g.persons.keys()) if (!state.has(id) && cyclic(id)) { issues.push('cycle d’ascendance ' + id); break; }
  for (const family of g.families.values()) for (const id of [family.husbandId, family.wifeId, ...family.childrenIds]) if (id && !g.persons.has(id)) issues.push(`famille ${family.id} vers ${id}`);
  return { g, issues };
}
async function statuses() { return new Map((await researchQueue()).items.map(p => [p.key, p.status])); }

test('every unit points at existing, correctly named records and never reuses one', async () => {
  const { g, issues } = await inspect();
  assert.equal(units.length, 9);
  for (const unit of units) {
    const ids = unit.groups.flatMap(({ keep, drop }) => [keep, ...drop]);
    assert.equal(new Set(ids.map(([id]) => id)).size, ids.length, unit.key + ' reuses a record');
    for (const [id, name] of [...ids, ...(unit.unlink ?? []).flat(), ...(unit.separate ?? []).map(([, keeper]) => keeper)]) assert.equal(g.persons.get(id)?.displayName, name, `${unit.key} · n° ${id}`);
    for (const { drop } of unit.groups) assert.ok(drop.length >= 1);
    for (const [[id]] of unit.separate ?? []) assert.ok(!g.persons.has(id), `${unit.key}: n° ${id} should be an absorbed record`);
    assert.ok(unit.detail.length > 20 && unit.caution.length > 20 && unit.title.length > 10);
    assert.ok(unit.groups.length || unit.unlink?.length || unit.separate?.length, unit.key + ' does nothing');
    if (unit.after) assert.ok(units.some(u => u.key === unit.after), unit.key + ' waits for an unknown unit');
  }
  assert.ok(issues.length >= 15, 'the tree currently has the problems these units are meant to fix: ' + issues.length);
  const status = await statuses();
  for (const unit of units) assert.equal(status.get(unit.key), unit.key === 'copies-haguenauer-2' ? 'blocked' : 'pending', unit.key);
  const queue = await researchQueue();
  assert.match(queue.items.find(p => p.key === 'copies-haguenauer-2')!.reason, /Valide d’abord « Enfants de Salomon/);
  await assert.rejects(decide('copies-haguenauer-2', 'accept', queue.revision, 'QA'), /incompatible|traitée/);
});

test('applying the units one after another never introduces a new problem', async () => {
  const start = await inspect();
  let known = new Set(start.issues);
  let persons = start.g.persons.size;
  const accepted: string[] = [];
  for (let round = 0; round < 20; round++) {
    const queue = await researchQueue();
    const next = queue.items.find(p => p.batch === 'copies' && p.status === 'pending');
    if (!next) break;
    const unit = units.find(u => u.key === next.key)!;
    await decide(next.key, 'accept', queue.revision, 'QA');
    clearStore();
    accepted.push(next.key);
    persons -= extra(unit) - (unit.separate?.length ?? 0);
    const { g, issues } = await inspect();
    assert.deepEqual(issues.filter(i => !known.has(i)), [], `après ${next.key}`);
    assert.ok(issues.length <= known.size, `après ${next.key} : le nombre de problèmes ne doit pas augmenter`);
    assert.equal(g.persons.size, persons, `après ${next.key}`);
    known = new Set(issues);
  }
  assert.deepEqual(accepted, ['copies-metz', 'copies-haguenauer-1', 'copies-haguenauer-2', 'copies-haguenauer-3', 'copies-hauser-renee', 'copies-giron', 'copies-ramon', 'copies-gros']);
  const status = await statuses();
  assert.equal(status.get('copies-hauser-gilberte'), 'blocked', 'the other HAUSER option is excluded once one is chosen');
  const reason = (await researchQueue()).items.find(p => p.key === 'copies-hauser-gilberte')!.reason;
  assert.match(reason, /déjà été fusionnées/);
  const { g, issues } = await inspect();
  assert.deepEqual(issues, [], 'plus aucun problème de parenté');
  assert.equal(g.persons.size, 836 - 44 + 1);
});

test('the corrected tree has one record per person and keeps every relative', async () => {
  const { g } = await inspect();
  const seen = new Map<string, string>();
  for (const p of g.persons.values()) {
    const date = p.birthDateRaw && /^\d{1,2} [A-Z]{3} \d{4}$/.test(p.birthDateRaw) ? p.birthDateRaw : '';
    if (!date) continue;
    const key = [p.sex, date, p.givenNames.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^a-z]+/)[0]].join('|');
    assert.ok(!seen.has(key), `${p.displayName} [${p.id}] et ${seen.get(key)} restent des copies`);
    seen.set(key, `${p.displayName} [${p.id}]`);
  }
  assert.deepEqual([...g.childToParents.get('190')!].sort(), ['531', '534'], 'Salomon n’a plus que ses deux parents');
  assert.deepEqual([...g.childToParents.get('576')!].sort(), ['507', '572'], 'Marc TRENNEL : ses parents seulement');
  assert.deepEqual(g.parentToChildren.get('211') ?? [], [], 'Abraham DRENNEL n’a plus de lien mais reste dans l’arbre');
  assert.ok(g.persons.has('211'));
  assert.equal((g.parentToChildren.get('97') ?? []).length, new Set(g.parentToChildren.get('97')).size);
  const mathieu = g.childToParents.get('115')!;
  assert.equal(mathieu.length, 2, 'Mathieu HAUSER : deux parents');
  assert.ok(mathieu.includes('339') && !mathieu.includes('852'), 'Renée est la mère retenue');
  assert.deepEqual([...g.childToParents.get('69')!].sort(), ['66', '67'], 'Ramon : ses parents, plus ses grands-parents');
  assert.ok(g.persons.has('152') && g.persons.has('153'), 'les grands-parents restent dans l’arbre');
  assert.ok(g.persons.has('725'), 'le grand-père GROS est de retour');
  assert.deepEqual([...g.childToParents.get('726')!].sort(), ['727', '728']);
  assert.ok(g.spouseRelations.get('725')?.some(s => s.spouseId === '734'));

  const state = await loadOverrides();
  const fusion = Object.values(state.persons).flatMap(p => p.sources ?? []).filter(s => s.event === 'Fusion');
  assert.ok(fusion.length > 0, 'chaque désaccord entre copies est consigné');
  assert.ok(fusion.every(s => s.confidence === 'unverified' && /Valeurs différentes non retenues|Formes plus complètes/.test(s.reference)));
  assert.equal(state.history!.filter(h => h.label.startsWith('Fusion validée')).length, 8, 'une entrée d’historique par unité appliquée');
  assert.ok(Object.entries(state.mergedPersons ?? {}).every(([, to]) => !(to.replace(/@/g, '') in (state.mergedPersons ?? {}))), 'aucune fusion en chaîne n’est laissée');
});

test('the last correction can be undone from the history', async () => {
  const state = await loadOverrides();
  const last = state.history!.at(-1)!;
  assert.match(last.label, /^Fusion validée/);
  await restoreLatest(last.id, 'QA');
  clearStore();
  const { g, issues } = await inspect();
  assert.deepEqual(issues, ['cycle d’ascendance 726'], 'the earlier wrong merge is back');
  assert.ok(!g.persons.has('725'));
  assert.equal((await statuses()).get('copies-gros'), 'pending');
});

test('a renamed record blocks its unit instead of changing the wrong person', async () => {
  await savePersonEdit('726', { givenNames: 'Autre' }, 'QA');
  clearStore();
  const row = (await researchQueue()).items.find(p => p.key === 'copies-gros')!;
  assert.equal(row.status, 'blocked');
  assert.match(row.reason, /renommée, supprimée ou fusionnée/);
});
