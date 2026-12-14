import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PersonRecord } from '../src/lib/gedcom-store';
import { frenchDate, lifeLine, mergeIssue, mergeRecords, type CopyGraph } from '../src/lib/copies-merge';
import { mergedInto } from '../src/lib/overrides-store';

const person = (id: string, over: Partial<PersonRecord> = {}): PersonRecord => ({
  id, givenNames: 'Jean', surname: 'DUPONT', displayName: 'Jean DUPONT', sex: 'M', isAdopted: false,
  occupations: [], adoptiveParentIds: [], adoptedChildIds: [], events: [], marriedSurnames: [], ...over,
});

test('copies fill blanks, give the fuller date and the undamaged spelling, and leave the kept name alone', () => {
  const keep = person('1', { givenNames: 'Moïse', birthDateRaw: '1849', deathDateRaw: 'APR 1969', birthPlace: 'Paris 17' });
  const copy = person('2', { givenNames: 'Moïse', birthDateRaw: '27 MAR 1849', deathDateRaw: '8 APR 1969', birthPlace: 'Paris', occupation: 'Libraire', deathPlace: 'Neuilly' });
  const { edit, conflicts } = mergeRecords(keep, [copy]);
  assert.equal(edit.birthDateRaw, '27 MAR 1849');
  assert.equal(edit.deathDateRaw, '8 APR 1969');
  assert.equal(edit.occupation, 'Libraire');
  assert.equal(edit.deathPlace, 'Neuilly');
  assert.equal(edit.birthPlace, undefined, 'place spelling variants are not conflicts and do not replace the kept value');
  assert.deepEqual(conflicts, []);

  const damaged = mergeRecords(person('3', { givenNames: 'MoãSe' }), [person('4', { givenNames: 'Moïse' })]);
  assert.equal(damaged.edit.givenNames, 'Moïse');

  const fuller = mergeRecords(person('5', { givenNames: 'Geneviève' }), [person('6', { givenNames: 'Geneviève, Jeanne, Clotilde' })]);
  assert.equal(fuller.edit.givenNames, undefined, 'a record keeps its own name, others may be quoting it');
  assert.deepEqual(fuller.conflicts.map(c => [c.field, c.kind, c.other]), [['givenNames', 'fuller', 'Geneviève, Jeanne, Clotilde']]);
  const reordered = mergeRecords(person('7', { givenNames: 'Nanette Juliette' }), [person('8', { givenNames: 'Juliette-Nanette' })]);
  assert.equal(reordered.edit.givenNames, undefined);
  assert.deepEqual(reordered.conflicts, []);
});

test('real disagreements are reported and never overwritten', () => {
  const keep = person('1', { birthDateRaw: '1770', deathDateRaw: '13 JAN 2005', birthPlace: 'Strasbourg', surname: 'LEVY' });
  const copy = person('2', { birthDateRaw: '15 MAY 1766', deathDateRaw: '16 JAN 2005', birthPlace: 'Lauterbourg', surname: 'LAJEUNESSE' });
  const { edit, conflicts } = mergeRecords(keep, [copy]);
  assert.deepEqual(conflicts.map(c => c.field).sort(), ['birthDateRaw', 'birthPlace', 'deathDateRaw', 'surname']);
  assert.equal(edit.birthDateRaw, undefined);
  assert.equal(edit.surname, undefined);
  assert.ok(conflicts.every(c => c.from === '2'));
});

test('spelling variants are told apart from real disagreements and never replace the kept spelling', () => {
  const { edit, conflicts } = mergeRecords(
    person('1', { givenNames: 'Elise', surname: 'WEILL', birthPlaceFull: 'Lauterbourg,67630,Bas-Rhin', birthPlace: 'Lauterbourg' }),
    [person('2', { givenNames: 'Elisa', surname: 'WEIL', birthPlaceFull: 'Strasbourg,67000', birthPlace: 'Strasbourg' })]);
  assert.deepEqual(conflicts.map(c => [c.field, c.kind]).sort(), [['birthPlace', 'conflict'], ['givenNames', 'variant'], ['surname', 'variant']]);
  assert.equal(edit.givenNames, undefined);
  assert.equal(edit.surname, undefined);
  assert.ok(!conflicts.some(c => c.field === 'birthPlaceFull'), 'the full place only repeats the place');
});

test('unknown names are placeholders: they never overwrite and are never copied', () => {
  const kept = mergeRecords(person('1', { givenNames: 'Aline', surname: '?' }), [person('2', { givenNames: 'Aline', surname: 'SANS NOM' })]);
  assert.deepEqual(kept.edit, {});
  assert.deepEqual(kept.conflicts, []);
  const filled = mergeRecords(person('3', { surname: '?' }), [person('4', { surname: 'Weill' })]);
  assert.equal(filled.edit.surname, 'Weill');
});

test('a garbled letter is repaired when text is copied from a damaged record', () => {
  const { edit } = mergeRecords(person('1'), [person('2', { occupation: 'Instituteur hébraãque' })]);
  assert.equal(edit.occupation, 'Instituteur hébraïque');
});

test('notes are combined once, and an unknown sex takes the other value', () => {
  const merged = mergeRecords(person('1', { notes: 'A', sex: 'U' }), [person('2', { notes: 'B', sex: 'F' }), person('3', { notes: 'A' })]);
  assert.equal(merged.edit.notes, 'A\n\nB');
  assert.equal(merged.edit.sex, 'F');
  assert.equal(mergeRecords(person('1', { notes: 'Long note' }), [person('2', { notes: 'Long' })]).edit.notes, undefined);
});

function graph(rows: { id: string; sex?: 'M' | 'F'; parents?: string[]; spouses?: string[] }[]): CopyGraph {
  const persons = new Map(rows.map(r => [r.id, person(r.id, { sex: r.sex ?? 'M', displayName: 'P' + r.id })]));
  const childToParents = new Map(rows.filter(r => r.parents?.length).map(r => [r.id, r.parents!]));
  const parentToChildren = new Map<string, string[]>();
  for (const [child, parents] of childToParents) for (const parent of parents) parentToChildren.set(parent, [...(parentToChildren.get(parent) ?? []), child]);
  const spouseRelations = new Map(rows.filter(r => r.spouses?.length).map(r => [r.id, r.spouses!.map(spouseId => ({ spouseId }))]));
  return { persons, childToParents, parentToChildren, spouseRelations };
}
const copy = (keep: string, ...drop: string[]) => ({ keep: [keep, 'P' + keep] as [string, string], drop: drop.map(id => [id, 'P' + id] as [string, string]) });

test('a unit that would give a child four parents is refused until the parents are merged', () => {
  const g = graph([
    { id: 'f1' }, { id: 'm1', sex: 'F' }, { id: 'f2' }, { id: 'm2', sex: 'F' },
    { id: 'c1', parents: ['f1', 'm1'] }, { id: 'c2', parents: ['f2', 'm2'] },
  ]);
  assert.match(mergeIssue({ groups: [copy('c1', 'c2')] }, g), /4 parents/);
  assert.equal(mergeIssue({ groups: [copy('f1', 'f2'), copy('m1', 'm2'), copy('c1', 'c2')] }, g), '');
  assert.equal(mergeIssue({ groups: [copy('f1', 'f2'), copy('m1', 'm2')] }, g), '', 'parents first is always allowed');
});

test('detaching a wrong parent makes a three-parent merge acceptable', () => {
  const g = graph([
    { id: 'old' }, { id: 'a' }, { id: 'b', sex: 'F' },
    { id: 'x', parents: ['old'] }, { id: 'y', parents: ['a', 'b'] },
  ]);
  assert.match(mergeIssue({ groups: [copy('y', 'x')] }, g), /3 parents/);
  assert.equal(mergeIssue({ groups: [copy('y', 'x')], unlink: [[['x', 'Px'], ['old', 'Pold']]] }, g), '');
});

test('relatives, opposite sexes and ancestors are never treated as copies', () => {
  const g = graph([
    { id: 'p' }, { id: 'k', parents: ['p'] }, { id: 'w', sex: 'F' }, { id: 'h', spouses: ['s'] }, { id: 's', sex: 'F', spouses: ['h'] },
  ]);
  assert.match(mergeIssue({ groups: [copy('k', 'p')] }, g), /reliés entre eux/);
  assert.match(mergeIssue({ groups: [copy('p', 'w')] }, g), /même sexe/);
  assert.match(mergeIssue({ groups: [copy('h', 's')] }, g), /même sexe|reliés/);
  const loop = graph([{ id: 'a' }, { id: 'b', parents: ['a'] }, { id: 'c', parents: ['b'] }, { id: 'd', parents: ['c'] }]);
  assert.match(mergeIssue({ groups: [copy('a', 'c')] }, loop), /ancêtre|reliés/);
  assert.match(mergeIssue({ groups: [copy('a', 'd')] }, loop), /ancêtre/);
});

test('dates read well in French and hide details of people presumed alive', () => {
  assert.equal(frenchDate('1 JAN 1900'), '1ᵉʳ janv. 1900');
  assert.equal(frenchDate('JUN 1949'), 'juin 1949');
  assert.equal(frenchDate('1946'), '1946');
  assert.equal(frenchDate('ABT 1900'), 'ABT 1900');
  const p = person('1', { birthDateRaw: '20 JUL 1946', birthPlace: 'Paris,75000,France', deathDateRaw: '3 FEB 2000' });
  assert.equal(lifeLine(p, false), 'n. 20 juil. 1946, Paris · d. 3 févr. 2000');
  assert.equal(lifeLine(p, true), 'n. 1946 · d. 2000');
});

test('an old record number leads to the record it was merged into, however long the chain', () => {
  const merged = { '810': '550', '550': '97', '@684@': '@61@' };
  assert.equal(mergedInto(merged, '810'), '97');
  assert.equal(mergedInto(merged, '684'), '61');
  assert.equal(mergedInto(merged, '@550@'), '97');
  assert.equal(mergedInto(merged, '97'), undefined);
  assert.equal(mergedInto(undefined, '97'), undefined);
  assert.ok(mergedInto({ a: 'b', b: 'a' }, 'a'), 'a loop in the data does not hang');
});
