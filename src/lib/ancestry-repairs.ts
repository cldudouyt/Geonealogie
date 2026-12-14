import type { Proposal } from './research-catalog';
import type { Overrides, PersonEdit } from './overrides-store';
import { MERGE_FIELDS } from './merge-fields';

type Separation = Extract<Proposal,{kind:'merge'}>;
type Repair = Separation & { middle: string };
const caution = 'Les liens du fichier familial seront rétablis. Les valeurs copiées par cette fusion seront retirées de la fiche conservée si elles sont restées inchangées. Les contributions ultérieures et les sources sont conservées.';

export const repairs: Repair[] = [
  {
    key:'cycle-weill', batch:'copies', kind:'merge', target:'197', name:'Abraham WEILL', middle:'204',
    title:'Abraham Weill · distinguer le père de Benjamin de son fils',
    detail:'Le GEDCOM familial donne Abraham Weill (448) et Françoise Levy comme parents de Benjamin (204). Benjamin et Sabine Ghina Gross sont les parents de l’autre Abraham (197), né en 1823. La fusion des deux Abraham a inversé une génération.',
    groups:[], separate:[[['448','Abraham WEILL'],['197','Abraham WEILL']]], refs:[], caution,
  },
  {
    key:'cycle-levy', batch:'copies', kind:'merge', target:'431', name:'Benoit (Baruch) LEVY', middle:'429',
    title:'Benoît Levy · distinguer le grand-père de son petit-fils né en 1828',
    detail:'Dans le GEDCOM familial, Benoît Baruch Levy (431) et Anna Dreyfuss ont pour fils Mathieu (429), né en 1795. Le 26 mars 1828 à Lauterbourg est la naissance de Benoît (435), fils de Mathieu et de Rosine Levy. Cette naissance ne concerne donc pas le père de Mathieu.',
    groups:[], separate:[[['435','Benoit LEVY'],['431','Benoit (Baruch) LEVY']]], refs:[], caution,
  },
  {
    key:'cycle-trenel', batch:'copies', kind:'merge', target:'569', name:'Akiba TRENEL', middle:'573',
    title:'Akiba Trenel · distinguer les décès de 1711 et de 1774',
    detail:'Dans le GEDCOM familial, Akiba Trenel (569), décédé en 1711, est le père d’Ely Akiba (573). Le fils de ce dernier, Akiba (572), décédé en 1774, a épousé Hanna Cahen Westhoffen en 1732. Sarah et Marc sont les enfants de ce couple.',
    groups:[], separate:[[['572','Akiba TRENEL'],['569','Akiba TRENEL']]], refs:[], caution,
  },
];

const bare = (id:string) => id.replace(/@/g, '');
export function mergeSnapshots(p: Separation, state: Overrides) {
  const absorbed = p.separate![0][0][0];
  const history = state.history ?? [];
  const index = history.findLastIndex(h => h.label==='Fusion de doublons' &&
    h.personIds.length===2 && bare(h.personIds[0])===p.target && bare(h.personIds[1])===absorbed);
  if (index < 0) return;
  const before = history[index].before;
  const after = history[index+1]?.before ?? state;
  if (before.mergedPersons?.[absorbed] || !Object.entries(after.mergedPersons ?? {}).some(
    ([from,to])=>bare(from)===absorbed && bare(to)===p.target)) return;
  return { before:before.persons[p.target] ?? {}, after:after.persons[p.target] ?? {} };
}

// Compare the snapshots bracketing the exact operation, not today's two profiles.
export function restoreFields(p: Separation, state: Overrides, addEvidence=true) {
  const snapshots = mergeSnapshots(p,state);
  if (!snapshots) throw new Error('Historique de la fusion incomplet.');
  const {before,after} = snapshots;
  const current = state.persons[p.target] ??= {};
  function restore<K extends keyof PersonEdit>(key: K) {
    if (JSON.stringify(before[key])===JSON.stringify(after[key]) ||
        JSON.stringify(current[key])!==JSON.stringify(after[key])) return;
    if (before[key]===undefined) delete current[key];
    else current[key]=structuredClone(before[key]);
  }
  for (const field of Object.keys(MERGE_FIELDS) as (keyof typeof MERGE_FIELDS)[]) restore(field);
  restore('events');
  const absorbed = p.separate![0][0][0];
  if (addEvidence) for (const id of [p.target,absorbed]) {
    const record = state.persons[id] ??= {};
    (record.sources ??= []).push({id:crypto.randomUUID(), event:'Filiation', confidence:'unverified',
      reference:p.detail+' Source interne, fiches du GEDCOM familial et historique de la fusion des fiches '+p.target+' et '+absorbed+'.'});
  }
  const pair=[absorbed,p.target].sort().join(':');
  if (!(state.ignoredDoublons ??= []).includes(pair)) state.ignoredDoublons.push(pair);
}
