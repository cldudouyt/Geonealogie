import { notesFor } from './gedcom/associations';
import type { getStore } from './gedcom-store';
import { normalizeDate } from './gedcom/date-normalizer';
import { isRemarriage, unionDetails, unionKind, unionLabels } from './unions';
import { unionReference } from './union-references';

type Graph = Awaited<ReturnType<typeof getStore>>;
type Finding = { ids: string[]; message: string };
export const categories = {
  broken: 'Liens incomplets ou non réciproques',
  loops: 'Boucles d’ascendance',
  roles: 'Rôles familiaux à vérifier',
  chronology: 'Dates incompatibles',
  parents: 'Plus de deux parents enregistrés',
  couples: 'Unions à vérifier',
  mentioned: 'Fiches citées dans le fichier familial, sans filiation ni couple',
  isolated: 'Fiches sans lien ni mention',
};

// A partial date only establishes an order if the common precision is sufficient.
function date(raw?: string) {
  if (!raw || /^(ABT|BEF|AFT|EST|CAL|INT|BET|FROM) /i.test(raw.trim())) return undefined;
  return normalizeDate(raw);
}
function before(a?: string, b?: string) {
  const x = date(a), y = date(b);
  if (!x || !y) return false;
  const length = Math.min(x.length, y.length);
  return x.slice(0, length) < y.slice(0, length);
}

export function auditLinks(g: Graph) {
  const groups: Record<keyof typeof categories, Finding[]> = {
    broken: [], loops: [], roles: [], chronology: [], parents: [], couples: [], mentioned: [], isolated: [],
  };
  const parents = (id: string) => g.childToParents.get(id) ?? [];
  const children = (id: string) => g.parentToChildren.get(id) ?? [];
  const spouses = (id: string) => g.spouseRelations.get(id) ?? [];
  const name = (id: string) => g.persons.get(id)?.displayName ?? 'Fiche n° ' + id;
  const pairs = new Set<string>(), siblings = new Set<string>();
  const pair = (a: string,b: string) => JSON.stringify([a,b].sort());
  let filiations = 0, adoptions = 0;
  const loops = new Set<string>();

  for (const [id,p] of g.persons) {
    const ps = new Set(parents(id));
    filiations += ps.size;
    adoptions += p.adoptiveParentIds.length;
    const relatives = [...ps,...children(id),...spouses(id).map(r=>r.spouseId),...p.adoptiveParentIds,...p.adoptedChildIds];
    if (!relatives.length) {
      const mentions=notesFor(g,id);
      if (mentions.length) groups.mentioned.push({ids:[id,...new Set(mentions.flatMap(m=>m.peers))],message:mentions.map(m=>m.note).join(' ')});
      else groups.isolated.push({ids:[id],message:'Aucun lien ni rôle retrouvé. Il peut s’agir d’une fiche conservée pour mémoire.'});
    }
    for (const other of new Set(relatives)) {
      if (!g.persons.has(other) || id===other) groups.broken.push({ids:[id],message:'Lien vers une fiche absente ou vers soi-même · '+other});
    }
    const ancestors = new Set(ps);
    for (const ancestor of ancestors) for (const next of parents(ancestor)) ancestors.add(next);
    if (ancestors.has(id)) loops.add(id);
    if (ps.size>2) groups.parents.push({ids:[id,...ps],message:ps.size+' parents hors adoption. Comparer les fiches et les sources avant toute fusion.'});
    if (before(p.burialDateRaw,p.deathDateRaw)) groups.chronology.push({ids:[id],message:'Inhumation ('+p.burialDateRaw+') antérieure au décès ('+p.deathDateRaw+').'});
    const overlap = new Set<string>();
    for (const parent of ps) {
      if (!children(parent).includes(id)) groups.broken.push({ids:[id,parent],message:'Le parent ne référence pas cet enfant.'});
      const a = g.persons.get(parent);
      if (!a) continue;
      if (before(p.birthDateRaw,a.birthDateRaw)) groups.chronology.push({ids:[id,parent],message:'Naissance ('+p.birthDateRaw+') antérieure à celle du parent ('+a.birthDateRaw+').'});
      const death = date(a.deathDateRaw), birth = date(p.birthDateRaw);
      if (birth && death && (a.sex==='F' ? before(a.deathDateRaw,p.birthDateRaw) : Number(birth.slice(0,4))>Number(death.slice(0,4))+1)) {
        groups.chronology.push({ids:[id,parent],message:'Naissance ('+p.birthDateRaw+') incompatible avec le décès du parent ('+a.deathDateRaw+').'});
      }
      for (const other of children(parent)) {
        if (other===id) continue;
        siblings.add(pair(id,other));
        if (ps.has(other)) overlap.add(other);
      }
    }
    for (const other of overlap) groups.roles.push({ids:[id,other],message:name(other)+' apparaît à la fois comme parent et dans la fratrie.'});
    for (const child of children(id)) if (!parents(child).includes(id)) groups.broken.push({ids:[id,child],message:'L’enfant ne référence pas ce parent.'});
    for (const a of p.adoptiveParentIds) if (!g.persons.get(a)?.adoptedChildIds.includes(id)) groups.broken.push({ids:[id,a],message:'Lien adoptif non réciproque.'});
    for (const child of p.adoptedChildIds) if (!g.persons.get(child)?.adoptiveParentIds.includes(id)) groups.broken.push({ids:[id,child],message:'Lien adoptif non réciproque.'});
    for (const r of spouses(id)) {
      const other = r.spouseId, key = pair(id,other);
      if (pairs.has(key)) continue;
      pairs.add(key);
      const ids=[id,other], reverse = spouses(other).find(s=>s.spouseId===id);
      if (!reverse || reverse.familyId!==r.familyId || reverse.unionStatus!==r.unionStatus ||
          unionDetails(reverse)!==unionDetails(r) || JSON.stringify(reverse.alternatives)!==JSON.stringify(r.alternatives)) {
        groups.broken.push({ids,message:'Les deux fiches donnent des informations différentes pour cette union.'});
      }
      if (r.alternatives) groups.couples.push({ids,message:'Mentions à comparer · '+r.alternatives.map(f=>[unionLabels[unionKind(f)],unionDetails(f)].filter(Boolean).join(' ')).join(' / ')});
      if (!r.alternatives && unionKind(r)==='disputed') groups.couples.push({ids,message:'Plusieurs dates dans le fichier familial · '+unionDetails(r)});
      const ref = unionReference(r.familyId,id,other);
      if (ref?.tentative) groups.couples.push({ids,message:ref.note});
      for (const f of r.alternatives ?? [r]) {
        const remarried = f.marriages && isRemarriage(f.marriages,f.divorceDateRaw);
        for (const d of f.marriages?.map(m=>m.dateRaw) ?? [f.marriageDateRaw]) {
          if (!d) continue;
          const reason = ids.flatMap(i=>{
            const person = g.persons.get(i);
            if (!person) return [];
            if (before(d,person.birthDateRaw)) return ['avant la naissance ('+name(i)+')'];
            if (before(person.deathDateRaw,d)) return ['après le décès ('+name(i)+')'];
            return [];
          });
          if (!remarried && before(f.divorceDateRaw,d)) reason.push('après le divorce indiqué');
          if (reason.length) groups.chronology.push({ids,message:'Mariage du '+d+' enregistré '+reason.join(' et ')+'.'});
        }
      }
    }
  }
  // Group the members of each cycle, without counting descendants as affected ancestors.
  while (loops.size) {
    const id = loops.values().next().value!;
    const up = new Set([id]), down = new Set([id]);
    for (const x of up) for (const y of parents(x)) up.add(y);
    for (const x of down) for (const y of children(x)) down.add(y);
    const ids = [...loops].filter(x=>up.has(x) && down.has(x));
    for (const x of ids) loops.delete(x);
    groups.loops.push({ids,message:'Chacune de ces personnes apparaît dans sa propre ascendance.'});
  }
  return {groups, people:g.persons.size, filiations, adoptions, couples:pairs.size, siblings:siblings.size};
}
