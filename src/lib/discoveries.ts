import type { getStore, PersonRecord } from './gedcom-store';

type Graph = Pick<Awaited<ReturnType<typeof getStore>>, 'persons' | 'childToParents' | 'parentToChildren'>;
export type Lead = {
  key: string;
  title: string;
  detail: string;
  links: { label: string; href: string }[];
  caution?: string;
  source?: Provider;
  parents?: string[];
  previous?: boolean;
};
export type Review = 'kept' | 'dismissed' | 'later';
export const providers = ['Wikidata', 'Open Archives', 'BnF'] as const;
export type Provider = (typeof providers)[number];
export type Scan = {
  checked: string;
  leads: Lead[];
  partial: boolean;
  sources?: { name: Provider; count:number; failed:boolean }[];
};
export type WebResult = {
  text: string;
  links: { label:string; href:string }[];
  suggestions:string;
};
export type Notebook = { scans: Record<string, Scan>; reviews: Record<string, Review> };

function parentIds(graph: Graph, id: string) {
  return [...new Set(graph.childToParents.get(id))].filter(pid => pid !== id && graph.persons.has(pid));
}

// Unknown life status always excludes a profile, even if a relative is very old.
export function eligible(p: PersonRecord, year = new Date().getFullYear()) {
  const death = Number(p.deathYear);
  return /^\d{4}$/.test(p.deathYear ?? '') && death > 0 && death <= year &&
    (!p.birthYear || +p.birthYear <= death) && /\p{L}/u.test(p.givenNames) && /\p{L}/u.test(p.surname);
}

export function target(graph: Graph, id: string) {
  const p = graph.persons.get(id);
  if (!p || !eligible(p)) return;
  const parents = parentIds(graph, id);
  if (parents.length >= 2) return;
  return { id, name:p.displayName, given:p.givenNames.split(',')[0].trim(), surname:p.surname,
    birth:p.birthYear, death:p.deathYear!, place:p.birthPlace || p.deathPlace, missing:2-parents.length };
}
export type Target = NonNullable<ReturnType<typeof target>>;

export function audit(graph: Graph, root: string, wholeTree = false) {
  const ids = new Set(wholeTree ? graph.persons.keys() : [root]);
  if (!wholeTree) {
    for (const id of ids) for (const pid of parentIds(graph,id)) ids.add(pid);
    ids.delete(root);
  }
  let none = 0, one = 0;
  const rows: Target[] = [];
  for (const id of ids) {
    const count = parentIds(graph,id).length;
    if (!count) none++;
    if (count === 1) one++;
    const row = target(graph,id);
    if (row) rows.push(row);
  }
  rows.sort((a,b) => +b.death - +a.death || a.name.localeCompare(b.name,'fr'));
  return { total:ids.size, none, one, rows };
}

// The link is a clue, never an assertion of parentage.
export function familyLeads(graph: Graph, id: string): Lead[] {
  const [known, second] = parentIds(graph,id);
  if (!known || second) return [];
  const counts = new Map<string,number>();
  for (const sibling of new Set(graph.parentToChildren.get(known))) {
    if (sibling === id || !graph.persons.has(sibling)) continue;
    for (const other of parentIds(graph,sibling)) {
      if (other !== known && other !== id) counts.set(other,(counts.get(other) ?? 0)+1);
    }
  }
  return [...counts].map(([pid,n]) => ({
    key:'tree-' + pid, title:graph.persons.get(pid)!.displayName + ' · fiche existante',
    detail:'Avec ' + graph.persons.get(known)!.displayName + ', cette personne est parent de ' + n +
      (n > 1 ? ' autres enfants.' : ' autre enfant.'),
    caution:'Une autre union reste possible. Vérifier la filiation dans un acte.',
    links:[{ label:'Comparer les fiches', href:'/person/'+encodeURIComponent(pid) }]
  }));
}

export function researchLinks(p: Target) {
  const first = encodeURIComponent(p.given), last = encodeURIComponent(p.surname);
  return [
    { label:'Geneanet', href:'https://www.geneanet.org/fonds/individus/?size=10&nom='+last+'&prenom='+first+'&go=1' },
    { label:'FamilySearch', href:'https://www.familysearch.org/fr/search/record/results?q.givenName='+first+'&q.surname='+last },
    { label:'Filae', href:'https://www.filae.com/v4/genealogie/search.html?firstname='+first+'&lastname='+last },
  ];
}
