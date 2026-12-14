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
  if (!person && p.target.startsWith('research-')) return 'Filiation à valider au préalable · '+p.name+'.';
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
  if (p.kind==='sibling') {
    if (new Set(parents).size!==2 || p.parents[0][0]===p.parents[1][0] ||
        p.parents.some(([id,name])=>!parents.includes(id) || g.persons.get(id)?.displayName!==name)) {
      return 'Les deux parents doivent correspondre à la fiche. Vérifie et valide d’abord leurs filiations.';
    }
    const names = norm(p.given).split(' ');
    const surname = (s:string)=>norm(s).replace(/(.)\1+/g,'$1');
    for (const other of g.persons.values()) {
      if (other.id===p.target) continue;
      const related = parents.some(id=>g.parentToChildren.get(id)?.includes(other.id));
      // Marc Trennel (1748–1826) died before his namesake was born in 1866.
      const death = other.deathDateRaw && parseStrictFullDate(other.deathDateRaw);
      if (!related && death && death.iso.slice(0,4)<p.birth.slice(-4)) continue;
      const sameName = norm(other.givenNames).split(' ').some(n=>names.includes(n));
      const sameYear = other.birthDateRaw?.slice(-4)===p.birth.slice(-4);
      const first = norm(other.givenNames).split(' ')[0];
      if ((surname(other.surname)===surname(p.surname) && (first===names[0] || (sameYear && sameName))) ||
          (related && (sameName || sameYear))) {
        return 'Une fiche pourrait déjà correspondre à cette personne. Compare la fratrie avant tout ajout.';
      }
    }
  } else if (parents.length>=2 || parents.some(id=>g.persons.get(id)?.sex===p.sex)) return 'Une filiation est déjà renseignée. Compare les fiches.';
  const id = relativeId(p);
  const name = norm(p.given+' '+p.surname);
  if (p.kind==='parent' && p.existing) {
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
  const current = p.kind==='sibling' ? p.parents.map(([,name])=>name).join(' et ') : p.kind==='date' ? display(p.from) : p.kind==='parent' ?
    (g.childToParents.get(p.target) ?? []).filter(id=>id!==relativeId(p)).map(id=>g.persons.get(id)?.displayName).join(', ') || 'Aucun parent renseigné' : '';
  const title = p.kind==='date' ? (p.field==='birthDateRaw'?'Naissance':'Décès')+' · '+display(p.to) :
    p.kind==='sibling' ? (p.sex==='F'?'Sœur':'Frère')+' · '+p.given+' '+p.surname+' · '+display(p.birth)+(p.death?' – '+display(p.death):'') :
    p.kind==='parent' ? (p.sex==='F'?'Mère':'Père')+' · '+(p.given+' '+p.surname).trim() : p.title;
  return { ...p, current, title, status, reason, hasTarget:!!person, linkedId:(p.kind==='parent' || p.kind==='sibling') && g.persons.has(relativeId(p)) ? relativeId(p) : '' };
}
const relativeId = (p: Extract<Proposal,{kind:'parent'|'sibling'}>) => (p.kind==='parent' && p.existing) || 'research-'+p.key;
function familyCoverage(g: Graph) {
  const report = {total:g.persons.size, noParents:0, oneParent:0, twoParents:0,
    noSiblings:0, noBirth:0, noDeath:0, ambiguous:[] as {id:string; name:string; count:number}[]};
  for (const [id, person] of g.persons) {
    const parents = new Set((g.childToParents.get(id) ?? []).filter(pid=>g.persons.has(pid)));
    if (!parents.size) report.noParents++;
    else if (parents.size===1) report.oneParent++;
    else if (parents.size===2) report.twoParents++;
    else report.ambiguous.push({id,name:person.displayName,count:parents.size});
    if (![...parents].some(pid=>g.parentToChildren.get(pid)?.some(child=>child!==id && g.persons.has(child)))) report.noSiblings++;
    if (!person.birthDateRaw) report.noBirth++;
    if (!person.deathDateRaw) report.noDeath++;
  }
  return report;
}
export async function researchQueue() {
  const state = await loadOverrides();
  const g = await getStore();
  return { coverage:familyCoverage(g), revision:state.revision ?? 0, items:catalog.map(p=>preview(p,g,state)) };
}
export type Queue = Awaited<ReturnType<typeof researchQueue>>;
export type Decision = 'accept' | 'dismiss' | 'reopen';
export class ReviewConflict extends Error {}
export async function decide(key:string, action:Decision, revision:number, actor:string) {
  const p = catalog.find(q=>q.key===key);
  if (!p || !['accept','dismiss','reopen'].includes(action)) throw new ReviewConflict('Proposition invalide.');
  const g = await getStore();
  const ids = [p.target];
  if (action==='accept' && p.kind==='parent') ids.push(relativeId(p));
  if (action==='accept' && p.kind==='sibling') ids.push(relativeId(p),...p.parents.map(([id])=>id));
  const label = action==='accept' ? 'Ajout validé' : action==='dismiss' ? 'Proposition écartée' : 'Proposition rouverte';
  await changeOverrides(actor, label+' · '+p.name+' · '+key, ids, state=>{
    if ((state.revision ?? 0)!==revision) throw new ReviewConflict('L’arbre a changé. Recharge la page et compare à nouveau.');
    const row = preview(p,g,state);
    if (row.status !== (action==='reopen' ? 'dismissed' : 'pending')) throw new ReviewConflict('Proposition déjà traitée ou devenue incompatible.');
    state.researchDecisions ??= {};
    if (action==='reopen') { delete state.researchDecisions[key]; return; }
    if (action==='dismiss') { state.researchDecisions[key]='dismissed'; return; }
    if (p.kind==='parent') {
      const parent = relativeId(p);
      if (!p.existing) state.newPersons.push({ id:parent, givenNames:p.given, surname:p.surname, sex:p.sex });
      (state.parentLinks ??= []).push({child:p.target,parent});
    }
    if (p.kind==='sibling') {
      const child = relativeId(p);
      state.newPersons.push({ id:child, givenNames:p.given, surname:p.surname, sex:p.sex,
        birthDateRaw:p.birth, ...(p.death ? {deathDateRaw:p.death} : {}) });
      for (const [parent] of p.parents) (state.parentLinks ??= []).push({child,parent});
    }
    for (const id of ids) {
      const record = state.newPersons.find(n=>n.id===id) ?? (state.persons[id] ??= {});
      if (p.kind==='date') record[p.field]=p.to;
      const event = p.kind==='date' ? (p.field==='birthDateRaw'?'Naissance':'Décès') :
        (p.kind==='parent' || p.kind==='sibling') ? 'Filiation' : p.image ? 'Photographie' : 'Document';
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
