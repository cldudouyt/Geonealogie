import { getStore, clearStore } from './gedcom-store';
import { changeOverrides, loadOverrides, type Overrides, type SourceEvidence } from './overrides-store';
import { catalog, type Proposal } from './research-catalog';
import { parseStrictFullDate } from './gedcom/date-normalizer';

type Graph = Awaited<ReturnType<typeof getStore>>;
const norm = (name:string) => name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const display = (raw:string) => {
  const d = parseStrictFullDate(raw);
  return d ? new Date(d.iso).toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'UTC'}) : raw || 'Non renseignée';
};
function blocked(p: Proposal, g: Graph, state: Overrides): string {
  if (p.hold) return p.hold;
  const person = g.persons.get(p.target);
  if (!person && p.target.startsWith('research-')) return 'Valide d’abord la filiation de '+p.name+'.';
  if (!person || person.displayName !== p.name) return 'La fiche a été renommée, supprimée ou fusionnée. Comparaison nécessaire.';
  if (p.kind === 'date') {
    const current = person[p.field] || '';
    if (current === p.to) return 'Date déjà présente.';
    if (current !== p.from) return 'La date de la fiche a changé.';
    return '';
  }
  if (p.kind === 'archive') {
    const record = state.newPersons.find(n=>n.id===p.target) ?? state.persons[p.target];
    return record?.sources?.some(s=>s.url===p.refs[0][1] && s.archive) ? 'Pièce déjà présente.' : '';
  }
  const parents = g.childToParents.get(p.target) ?? [];
  if (parents.length>=2 || parents.some(id=>g.persons.get(id)?.sex===p.sex)) return 'Une filiation est déjà renseignée. Compare les fiches.';
  const id = p.existing || 'research-'+p.key;
  const name = norm(p.given+' '+p.surname);
  if (p.existing) {
    const parent = g.persons.get(id);
    if (!parent || norm(parent.displayName)!==name || parent.sex!==p.sex) return 'La fiche du parent a changé.';
    const visited = new Set([id]);
    for (const ancestor of visited) {
      if (ancestor === p.target) return 'Lien circulaire impossible.';
      for (const next of g.childToParents.get(ancestor) ?? []) visited.add(next);
    }
  } else if (g.persons.has(id) || state.deletedPersonIds?.includes(id) || state.mergedPersons?.[id] ||
    [...g.persons.values()].some(other=>norm(other.displayName)===name || (p.surname &&
      norm(other.surname)===norm(p.surname) && norm(other.givenNames).split(' ')[0]===norm(p.given).split(' ')[0]))) {
    return 'Une fiche similaire existe ou a été retirée. Vérifie les doublons.';
  }
  return '';
}

function preview(p:Proposal, g:Graph, state:Overrides) {
  const person = g.persons.get(p.target);
  const decision = state.researchDecisions?.[p.key];
  const reason = blocked(p,g,state);
  const status = decision || (reason ? 'blocked' : 'pending');
  const current = p.kind==='date' ? display(p.from) : p.kind==='parent' ?
    (g.childToParents.get(p.target) ?? []).filter(id=>id!==parentId(p)).map(id=>g.persons.get(id)?.displayName).join(', ') || 'Aucun parent renseigné' : '';
  const title = p.kind==='date' ? (p.field==='birthDateRaw'?'Naissance':'Décès')+' · '+display(p.to) :
    p.kind==='parent' ? (p.sex==='F'?'Mère':'Père')+' · '+(p.given+' '+p.surname).trim() : p.title;
  return { ...p, current, title, status, reason, hasTarget:!!person, linkedId:p.kind==='parent' && g.persons.has(parentId(p)) ? parentId(p) : '' };
}
const parentId = (p: Extract<Proposal,{kind:'parent'}>) => p.existing || 'research-'+p.key;
export async function researchQueue() {
  const state = await loadOverrides();
  const g = await getStore();
  return { revision:state.revision ?? 0, items:catalog.map(p=>preview(p,g,state)) };
}
export type Queue = Awaited<ReturnType<typeof researchQueue>>;
export type Decision = 'accept' | 'dismiss' | 'reopen';
export class ReviewConflict extends Error {}
export async function decide(key:string, action:Decision, revision:number, actor:string) {
  const p = catalog.find(q=>q.key===key);
  if (!p || !['accept','dismiss','reopen'].includes(action)) throw new ReviewConflict('Proposition invalide.');
  const g = await getStore();
  const ids = [p.target];
  if (action==='accept' && p.kind==='parent') ids.push(parentId(p));
  const label = action==='accept' ? 'Ajout validé' : action==='dismiss' ? 'Proposition écartée' : 'Proposition rouverte';
  await changeOverrides(actor, label+' · '+p.name+' · '+key, ids, state=>{
    if ((state.revision ?? 0)!==revision) throw new ReviewConflict('L’arbre a changé. Recharge la page et compare à nouveau.');
    const row = preview(p,g,state);
    if (row.status !== (action==='reopen' ? 'dismissed' : 'pending')) throw new ReviewConflict('Proposition déjà traitée ou devenue incompatible.');
    state.researchDecisions ??= {};
    if (action==='reopen') { delete state.researchDecisions[key]; return; }
    if (action==='dismiss') { state.researchDecisions[key]='dismissed'; return; }
    if (p.kind==='parent') {
      const parent = parentId(p);
      if (!p.existing) state.newPersons.push({ id:parent, givenNames:p.given, surname:p.surname, sex:p.sex });
      (state.parentLinks ??= []).push({child:p.target,parent});
    }
    for (const id of ids) {
      const record = state.newPersons.find(n=>n.id===id) ?? (state.persons[id] ??= {});
      if (p.kind==='date') record[p.field]=p.to;
      const event = p.kind==='date' ? (p.field==='birthDateRaw'?'Naissance':'Décès') :
        p.kind==='parent' ? 'Filiation' : p.image ? 'Photographie' : 'Document';
      for (const [index,[label,url]] of p.refs.entries()) {
        const source: SourceEvidence = {
          id:crypto.randomUUID(), event, url, confidence:'unverified',
          reference:[label, p.name+' · '+row.title, p.detail, p.caution, p.kind==='archive' && p.license].filter(Boolean).join(' — '),
          ...(p.kind==='archive' && index===0 ? { archive:{ title:p.title, image:p.image, license:p.license } } : {})
        };
        (record.sources ??= []).push(source);
      }
    }
    state.researchDecisions[key]='accepted';
  });
  clearStore();
}
