import type { PersonRecord } from './gedcom-store';
import { MERGE_FIELDS, type MergeField } from './merge-fields';
import type { PersonEdit } from './overrides-store';

export type Face = [id: string, name: string];
export type CopyGroup = { keep: Face; drop: Face[] };
/** A link between two surviving records, judged wrong and detached once merges are settled. */
export type CopyUnlink = [child: Face, parent: Face];
/** An earlier merge that must be undone: the record that was absorbed, then the one that absorbed it. */
export type CopySeparate = [absorbed: Face, keeper: Face];
export interface CopyGraph {
  persons: Map<string, PersonRecord>;
  childToParents: Map<string, string[]>;
  spouseRelations: Map<string, { spouseId: string }[]>;
  parentToChildren: Map<string, string[]>;
}
/**
 * `conflict`: the copies disagree. `variant`: the same name spelled differently.
 * `fuller`: the copy gives more given names than the kept record, which keeps its own.
 */
export interface Conflict { field: MergeField; label: string; kept: string; other: string; from: string; kind: 'conflict' | 'variant' | 'fuller' }

const strip = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const words = (value: string) => strip(value).split(/[^a-z0-9]+/).filter(Boolean);
const same = (a: string, b: string) => words(a).join(' ') === words(b).join(' ');
const empty = (value: unknown) => value === undefined || value === null || value === '';
const NAMES = ['givenNames', 'surname'] as const satisfies readonly MergeField[];
const isName = (field: MergeField) => (NAMES as readonly string[]).includes(field);
// « ? » and « SANS NOM » stand for an unknown name: they never overwrite, nor are they worth copying.
const placeholder = (value: string) => /^\s*(\?+|sans nom|n\.?\s?n\.?|inconnue?|x+)\s*$/i.test(value);
const blank = (field: MergeField, value: unknown) => empty(value) || (field === 'sex' && value === 'U') || (isName(field) && typeof value === 'string' && placeholder(value));
const garbled = (value: unknown) => typeof value === 'string' && /[ãÃÑ�¶]/.test(value);
// The file shows « ï » as « ã » (Moãse, hébraãque); nothing else in it uses that letter.
const repaired = (value: unknown) => (typeof value === 'string' && /ã/.test(value) && !/[ÃÑ�¶]/.test(value) ? value.replace(/ã/g, 'ï') : value);
const DATES = ['birthDateRaw', 'deathDateRaw', 'burialDateRaw', 'chrDateRaw'] as const satisfies readonly MergeField[];
const PLACES = ['birthPlace', 'deathPlace', 'burialPlace', 'chrPlace', 'birthPlaceFull', 'deathPlaceFull'] as const satisfies readonly MergeField[];
const place = (value: string) => words(value).map(w => (w === 'st' ? 'saint' : w === 'ste' ? 'sainte' : w));
// 20 JUL 1946 refines JUL 1946 and 1946, never 1947. Qualified dates (ABT, BEF…) are left alone.
const QUALIFIED = /^(ABT|BEF|AFT|EST|CAL|INT|BET|FROM)\b/;
const refines = (precise: string, vague: string) => {
  const a = precise.trim().toUpperCase(), b = vague.trim().toUpperCase();
  return a !== b && a.endsWith(' ' + b) && !QUALIFIED.test(a) && !QUALIFIED.test(b);
};
const subset = (small: string, large: string) => {
  const big = new Set(words(large)), list = words(small);
  return list.length > 0 && list.every(w => big.has(w));
};
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}
const close = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 4 && distance(a, b) <= (Math.max(a.length, b.length) >= 7 ? 2 : 1));
const FULL_PLACES: readonly MergeField[] = ['birthPlaceFull', 'deathPlaceFull'];

type Verdict = 'kept' | 'other' | 'variant' | 'fuller' | 'conflict';
function prefer(field: MergeField, kept: unknown, other: unknown): Verdict {
  if (typeof kept !== 'string' || typeof other !== 'string') return 'kept';
  if (garbled(kept) && !garbled(other)) return 'other';
  if (garbled(other) && !garbled(kept)) return 'kept';
  if (field === 'sex') return 'conflict';
  if (isName(field)) {
    if (same(kept, other) || subset(other, kept)) return 'kept';
    if (subset(kept, other)) return 'fuller';
    const a = words(kept), b = words(other);
    return a.length === b.length && a.every((w, i) => close(w, b[i])) ? 'variant' : 'conflict';
  }
  if ((DATES as readonly string[]).includes(field)) {
    if (kept.trim().toUpperCase() === other.trim().toUpperCase()) return 'kept';
    if (refines(other, kept)) return 'other';
    return refines(kept, other) ? 'kept' : 'conflict';
  }
  if ((PLACES as readonly string[]).includes(field)) {
    const a = place(kept).join(' '), b = place(other).join(' ');
    return !a || !b || a.startsWith(b) || b.startsWith(a) || a.split(' ')[0] === b.split(' ')[0] ? 'kept' : 'conflict';
  }
  return 'kept';
}

/**
 * Folds copies of the same person into one record. The kept record keeps its
 * own name and values; blanks are filled from the copies, a more precise date
 * or an undamaged spelling replaces a vaguer or damaged one. Differences that
 * look real are returned, never silently discarded.
 */
export function mergeRecords(keep: PersonRecord, drops: PersonRecord[]): { edit: PersonEdit; conflicts: Conflict[] } {
  const edit: Record<string, unknown> = {};
  const conflicts: Conflict[] = [];
  for (const field of Object.keys(MERGE_FIELDS) as MergeField[]) {
    if (field === 'notes') continue;
    let value: unknown = keep[field];
    for (const other of drops) {
      const candidate: unknown = other[field];
      if (blank(field, candidate) || candidate === value) continue;
      if (blank(field, value)) { value = repaired(candidate); continue; }
      if (field === 'isAdopted') { value = Boolean(value) || Boolean(candidate); continue; }
      const verdict = prefer(field, value, candidate);
      if (verdict === 'other') value = repaired(candidate);
      else if (verdict !== 'kept' && !(verdict === 'conflict' && FULL_PLACES.includes(field))) {
        conflicts.push({ field, label: MERGE_FIELDS[field], kept: String(value), other: String(candidate), from: other.id, kind: verdict });
      }
    }
    if (value !== keep[field] && !empty(value) && !(isName(field) && blank(field, value))) edit[field] = value;
  }
  const notes: string[] = [];
  for (const note of [keep.notes, ...drops.map(d => d.notes)]) {
    if (!note?.trim()) continue;
    const at = notes.findIndex(n => n.includes(note) || note.includes(n));
    if (at === -1) notes.push(note);
    else if (note.length > notes[at].length) notes[at] = note;
  }
  if (notes.length && notes.join('\n\n') !== (keep.notes ?? '')) edit.notes = notes.join('\n\n');
  const known = new Set(keep.events.map(e => JSON.stringify(e)));
  const added = drops.flatMap(d => d.events).filter(e => (e.dateRaw || e.place || e.note) && !known.has(JSON.stringify(e)));
  if (added.length) edit.events = Array.from(new Map([...keep.events, ...added].map(e => [JSON.stringify(e), e])).values());
  return { edit: edit as PersonEdit, conflicts };
}

export interface MergeContext { groups: CopyGroup[]; unlink?: CopyUnlink[] }

/** Returns why the whole unit cannot be applied to this graph, or an empty string. */
export function mergeIssue(unit: MergeContext, graph: CopyGraph): string {
  const redirect = new Map<string, string>();
  const survivors = new Set<string>();
  for (const { keep, drop } of unit.groups) {
    survivors.add(keep[0]);
    for (const [id] of drop) redirect.set(id, keep[0]);
  }
  for (const id of redirect.keys()) if (survivors.has(id)) return 'Une même fiche est à la fois conservée et fusionnée.';
  for (const { keep, drop } of unit.groups) {
    const kept = graph.persons.get(keep[0]);
    for (const [id, name] of drop) {
      const other = graph.persons.get(id);
      if (!kept || !other) return 'Une fiche est introuvable.';
      if (kept.sex !== 'U' && other.sex !== 'U' && kept.sex !== other.sex) return `${kept.displayName} et ${name} n’ont pas le même sexe.`;
      if ((graph.childToParents.get(keep[0]) ?? []).includes(id) || (graph.childToParents.get(id) ?? []).includes(keep[0]) ||
          (graph.spouseRelations.get(keep[0]) ?? []).some(s => s.spouseId === id)) return `${kept.displayName} et ${name} sont reliés entre eux : ce ne sont pas des copies.`;
    }
  }
  const resolve = (id: string) => redirect.get(id) ?? id;
  for (const [[child], [parent]] of unit.unlink ?? []) if (!graph.persons.has(resolve(child)) || !graph.persons.has(resolve(parent))) return 'Une fiche est introuvable.';
  const cut = new Set((unit.unlink ?? []).map(([[child], [parent]]) => resolve(child) + '>' + resolve(parent)));
  const merged = new Map<string, string[]>();
  for (const [from, to] of redirect) merged.set(to, [...(merged.get(to) ?? [to]), from]);
  const parentsAfter = (id: string) => {
    const parents = new Set<string>();
    for (const member of merged.get(id) ?? [id]) for (const parent of graph.childToParents.get(member) ?? []) parents.add(resolve(parent));
    parents.delete(id);
    for (const parent of [...parents]) if (cut.has(id + '>' + parent)) parents.delete(parent);
    return parents;
  };
  const touched = new Set<string>(survivors);
  for (const id of [...redirect.keys(), ...survivors]) for (const child of graph.parentToChildren.get(id) ?? []) touched.add(resolve(child));
  for (const [[child]] of unit.unlink ?? []) touched.add(resolve(child));
  for (const id of touched) {
    if (!graph.persons.has(id)) continue;
    const parents = parentsAfter(id);
    if (parents.size > 2) {
      const names = [...parents].map(p => graph.persons.get(p)?.displayName ?? p).join(', ');
      return `${graph.persons.get(id)?.displayName ?? id} aurait ${parents.size} parents après la fusion (${names}).`;
    }
  }
  for (const id of touched) {
    const seen = new Set<string>();
    const stack = [...parentsAfter(id)];
    while (stack.length) {
      const next = stack.pop()!;
      if (next === id) return `${graph.persons.get(id)?.displayName ?? id} deviendrait son propre ancêtre.`;
      if (seen.has(next)) continue;
      seen.add(next);
      stack.push(...parentsAfter(resolve(next)));
    }
  }
  return '';
}

const MONTHS: Record<string, string> = { JAN: 'janv.', FEB: 'févr.', MAR: 'mars', APR: 'avr.', MAY: 'mai', JUN: 'juin', JUL: 'juil.', AUG: 'août', SEP: 'sept.', OCT: 'oct.', NOV: 'nov.', DEC: 'déc.' };
export function frenchDate(raw?: string): string {
  if (!raw) return '';
  const m = raw.trim().toUpperCase().match(/^(?:(\d{1,2})\s+)?(?:([A-Z]{3})\s+)?(\d{4})$/);
  if (!m || (m[2] && !MONTHS[m[2]])) return raw;
  return [m[1] === '1' ? '1ᵉʳ' : m[1], m[2] && MONTHS[m[2]], m[3]].filter(Boolean).join(' ');
}

/** One line of context for a person. Presumed-living people only show years. */
export function lifeLine(person: PersonRecord | undefined, living: boolean): string {
  if (!person) return 'fiche introuvable';
  const when = (raw?: string) => (living ? raw?.match(/\d{4}/)?.[0] ?? '' : frenchDate(raw));
  const birth = when(person.birthDateRaw), death = when(person.deathDateRaw);
  const where = living ? '' : person.birthPlace?.split(',')[0] ?? '';
  return [birth && `n. ${birth}${where ? ', ' + where : ''}`, death && `d. ${death}`].filter(Boolean).join(' · ');
}
