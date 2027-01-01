import baseline from '../../data/overrides.json';
import { buildStore, isPresumedAlive, lastOccupation } from './gedcom-store';
import { planReview, reviewConfidence } from './reviewed-january';
import { describeQueue } from './research-review';
import type { Overrides } from './overrides-store';
import { unionKind, unionLabels } from './unions';
import { unionReference } from './union-references';
import { frenchDate } from './copies-merge';

// The copy is never used by getStore, a mutation, or an export of live data.
// Only the protected admin view calls this. Keep internal edits and notes server-side.
export async function referenceTree() {
  const { proposed, result } = await planReview(baseline as Overrides);
  const graph = await buildStore(proposed);
  const { items } = describeQueue(proposed, graph);
  const known = (ids: string[] = []) => [...new Set(ids)].filter(id => graph.persons.has(id));
  const people = Array.from(graph.persons.values(), p => {
    const id = p.id;
    const living = isPresumedAlive(p);
    const record = proposed.newPersons.find(n => n.id === id) ?? proposed.persons[id];
    const jobSource = record?.sources?.find(s => s.event === 'Profession' && s.url);
    return {
      id, name: p.displayName || 'Fiche ' + id, job: lastOccupation(p),
      jobSource: jobSource && { label: jobSource.reference, url: jobSource.url, probable: jobSource.confidence === 'approximate' },
      born: living ? p.birthYear : [frenchDate(p.birthDateRaw), p.birthPlace].filter(Boolean).join(' · '),
      died: living ? undefined : [frenchDate(p.deathDateRaw), p.deathPlace].filter(Boolean).join(' · '),
      years: [p.birthYear, p.deathYear].filter(Boolean).join(' – '),
      parents: known(graph.childToParents.get(id)), children: known(graph.parentToChildren.get(id)),
      adoptive: known(p.adoptiveParentIds), adopted: known(p.adoptedChildIds),
      partners: (graph.spouseRelations.get(id) ?? []).filter(r => graph.persons.has(r.spouseId)).map(r => ({
        id: r.spouseId,
        label: unionLabels[unionKind(r, unionReference(r.familyId, id, r.spouseId)?.tentative)],
      })),
    };
  });
  const entries = items.filter(p => p.status === 'accepted' && result.keys.includes(p.key)).map(p => ({
    target: p.target, linked: p.linkedId, title: p.title, detail: p.detail, caution: p.caution,
    locator: p.locator, refs: p.refs, probable: reviewConfidence(p.key) === 'approximate',
  }));
  return { people, entries, pairs: result.pairs, addedJobs: result.occupations };
}

export type ReviewTree = Awaited<ReturnType<typeof referenceTree>>;
