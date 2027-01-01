import { surnameReport } from './research-surnames';
import { parentRepairs, parentIssue, applyParentEvidence } from './parent-repairs';
import { repairs, mergeSnapshots, restoreFields } from './ancestry-repairs';
import { getStore, clearStore, isPresumedAlive, type PersonRecord } from './gedcom-store';
import { changeOverrides, loadOverrides, type Overrides, type SourceEvidence } from './overrides-store';
import { deathIndex } from './research-insee';
import { catalog, type Proposal } from './research-catalog';
import { parseStrictFullDate } from './gedcom/date-normalizer';
import { frenchDate, lifeLine, mergeIssue, mergeRecords } from './copies-merge';

type Graph = Awaited<ReturnType<typeof getStore>>;
const norm = (name:string) => name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const display = (raw:string) => {
  if (/^NOV [0-9]{4}$/.test(raw)) return 'novembre '+raw.slice(4);
  const d = parseStrictFullDate(raw);
  return d ? new Date(d.iso).toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'UTC'}) : raw || 'Non renseignée';
};
type MergeProposal = Extract<Proposal, { kind: 'merge' }>;
const bare = (id: string) => id.replace(/@/g, '');
function blockedMerge(p: MergeProposal, g: Graph, state: Overrides): string {
  const expected = [...p.groups.flatMap(({ keep, drop }) => [keep, ...drop]), ...(p.unlink ?? []).flat(), ...(p.separate ?? []).map(([, keeper]) => keeper)];
  const gone = expected.filter(([id, name]) => g.persons.get(id)?.displayName !== name);
  if (gone.length) {
    return p.groups.some(({ drop }) => drop.some(([id]) => state.mergedPersons?.[id])) ?
      'Ces fiches ont déjà été fusionnées, par une autre proposition ou depuis la page Doublons.' :
      'Une fiche a été renommée, supprimée ou fusionnée ('+gone.slice(0,3).map(([id,name])=>name+' n° '+id).join(', ')+'). Comparaison nécessaire.';
  }
  for (const [[id], [keeper]] of p.separate ?? []) {
    const entry = Object.entries(state.mergedPersons ?? {}).find(([from]) => bare(from) === id);
    if (!entry || g.persons.has(id) || bare(entry[1]) !== keeper) return 'Cette fiche n’est plus fusionnée comme prévu : rien à séparer.';
  }
  if (!p.groups.length && !p.separate?.length && (p.unlink ?? []).every(([[child], [parent]]) => !(g.childToParents.get(child) ?? []).includes(parent))) return 'Ces liens n’existent plus : rien à retirer.';
  // Only detach grandparents when the four expected links still exist.
  const parents = (id: string) => g.childToParents.get(id) ?? [];
  const repair = repairs.find(r=>r.key===p.key);
  if (repair && (!parents(p.target).includes(repair.middle) || !parents(repair.middle).includes(p.target) ||
      !mergeSnapshots(repair,state))) return 'La boucle ou son historique a changé. Vérifie les fiches.';
  if (p.key === 'copies-ramon' && (parents('69').length !== 4 ||
      !['66','67','152','153'].every(id=>parents('69').includes(id)) ||
      !['152','153'].every(id=>parents('66').includes(id)))) {
    return 'Les liens entre Ramón, ses parents et ses grands-parents ont changé. Vérifie les fiches.';
  }
  if (p.key === 'copies-gros' && !(parents('726').includes('727') &&
      parents('727').includes('733') && parents('733').includes('726'))) {
    return 'La boucle d’ascendance attendue n’est plus présente. Vérifie les deux fiches Alexandre Gros.';
  }
  const issue = parentIssue(p.key,g,state) || mergeIssue(p, g);
  if (!issue) return '';
  const before = p.after ? catalog.find((q): q is MergeProposal => q.key===p.after && q.kind==='merge') : undefined;
  return before && state.researchDecisions?.[before.key] !== 'accepted' ? 'Valide d’abord « '+before.title+' ».' : issue;
}
function blocked(p: Proposal, g: Graph, state: Overrides): string {

  if (p.kind === 'merge') return blockedMerge(p, g, state);
  const person = g.persons.get(p.target);
  if (!person && p.target.startsWith('research-')) return 'Filiation à valider au préalable · '+p.name+'.';
  if (p.target==='research-desire-rouland' && person?.displayName==='Désiré Ovide ROULAND')
    return 'Cette fiche porte encore le prénom Désiré. Compare l’acte n° 15 de Calleville et le mariage à Brionne avant de rectifier le prénom en Arsène sur la fiche.';
  if (!person || person.displayName !== p.name) return 'La fiche a été renommée, supprimée ou fusionnée. Comparaison nécessaire.';
  if (p.batch==='noms') {
    const births:Record<string,string[]> = {
      '79':['9 FEB 1825'],'80':['6 APR 1832'],
      '90':['1878','28 SEP 1870'],'91':[''],'92':['1899','3 DEC 1898'],'93':['','29 JUL 1901'],'94':['','20 SEP 1905'],
      '60':['16 APR 1909'],'61':['23 AUG 1911'],'677':['15 MAR 1913'],'66':['28 MAR 1892'],
      '473':[''],'744':['21 FEB 1908'],'774':['23 NOV 1904'],'755':['24 OCT 1894'],'546':['31 OCT 1855'],'131':['16 DEC 1926'],
    };
    const deaths:Record<string,string[]> = {
      '92':['','18 MAY 1978'],'93':['','24 FEB 1977'],'94':['','19 MAY 1976'],'744':['','6 DEC 1985'],
      '473':['1944'],'755':['17 JUL 1988'],'546':['25 FEB 1884'],
    };
    if (!births[p.target]?.includes(person.birthDateRaw || '') ||
        (deaths[p.target] && !deaths[p.target].includes(person.deathDateRaw || '')))
      return 'Les dates de référence ont changé. Compare à nouveau la fiche et le document.';
    const has=(child:string,a:string,b:string)=>{
      const parents=g.childToParents.get(child) ?? [];
      return parents.length===2 && parents.includes(a) && parents.includes(b);
    };
    const couple=(a:string,b:string)=>g.spouseRelations.get(a)?.some(r=>r.spouseId===b);
    if ((['79','80'].includes(p.target) &&
          (!couple('79','80') || !has('79','86','87') || !has('80','81','82') ||
          g.persons.get('79')?.displayName!=='Gabriel FROMAGE' || g.persons.get('80')?.displayName!=='Prudence Rose Emilie BONNEGENT' ||
          g.persons.get('79')?.birthDateRaw!=='9 FEB 1825' || g.persons.get('80')?.birthDateRaw!=='6 APR 1832')) ||
        (['90','91','92','93','94'].includes(p.target) &&
          (!couple('90','91') || !['92','93','94'].every(id=>has(id,'90','91')))) ||
        (p.target==='90' && !has('90','79','80')) ||
        (['60','61','677'].includes(p.target) && !has(p.target,'58','59')) ||
        (['66','473'].includes(p.target) && !couple('66','473')) ||
        (p.target==='744' && !couple('744','746')) ||
        (['755','774'].includes(p.target) && !has(p.target,'525','577')) ||
        (p.target==='546' && !has('546','190','191')) ||
        (p.target==='131' && !has('131','122','123')))
      return 'Les liens familiaux ont changé. Vérifie la correspondance avant de continuer.';
  }
  if (p.batch==='familles' && !(p.kind==='archive' && p.indexEntry)) {
    const births:Record<string,string[]> = {
      '150':['1900','1 MAY 1899'],'151':[''],'7149':['1875','2 SEP 1875'],
      '7161':['1876','27 NOV 1876'],'7199':['1887','17 MAY 1887'],
      '99':['7 JUN 1880'],'186':['21 SEP 1877'],'330':['1810'],'444':['1857'],'525':['16 FEB 1854'],
      '574':['26 DEC 1822'],'789':['15 APR 1887'],'884':['1864','24 OCT 1864'],
      '605':['20 JUN 1897'],'602':['19 JUL 1867'],'872':['9 SEP 1907'],
    };
    const deaths:Record<string,string[]> = {
      '150':['','6 APR 1986'],'7161':['1877','6 APR 1877'],'7199':['1888','13 OCT 1888'],
      '605':['1 APR 1942'],'602':['5 AUG 1943'],'872':['27 SEP 1943'],
    };
    if (!births[p.target]?.includes(person.birthDateRaw || '') ||
        (deaths[p.target] && !deaths[p.target].includes(person.deathDateRaw || '')))
      return 'Les dates ont changé. Vérifie la correspondance avec le document.';
    const parents = g.childToParents.get(p.target) ?? [];
    if ((['7149','7161','7199'].includes(p.target) && !['126','127'].every(id=>parents.includes(id))) ||
        (p.target==='150' && !['134','135'].every(id=>parents.includes(id))) ||
        (['150','151'].includes(p.target) && !g.spouseRelations.get('150')?.some(r=>r.spouseId==='151')) ||
        (p.target==='884' && !['556','522'].every(id=>parents.includes(id))))
      return 'La famille a changé. Vérifie les liens avant d’ajouter cette source.';
  }
  if (p.batch==='patrimoine') {
    const born:Record<string,string[]> = {
      '69':['7 FEB 1913'],'120':['25 AUG 1924'],'121':['2 APR 1925'],'124':['13 FEB 1897'],
      '128':['13 DEC 1908'],'129':['27 OCT 1919'],'130':['11 MAR 1911'],'131':['16 DEC 1926'],
      '132':['30 MAY 1913'],'133':['25 FEB 1929'],'142':['4 MAY 1923'],'148':['1891','11 FEB 1892'],
      '317':['1909','3 FEB 1909'],'318':['6 JUN 1900','6 MAY 1906'],'425':['14 MAR 1889'],'733':['24 APR 1925'],
      '825':['22 JAN 1916'],'910':['','2 NOV 1920'],
    };
    if (!born[p.target]?.includes(person.birthDateRaw || '')) return 'La naissance a changé. Vérifie l’identité avant de continuer.';
    const died:Record<string,string[]> = {
      '129':['7 OCT 1925'],'148':['8 DEC 1969'],'733':['','18 FEB 2022'],'910':['MAR 2006','31 MAR 2006'],
    };
    if (died[p.target] && !died[p.target].includes(person.deathDateRaw || '')) return 'La date de décès a changé. Compare les sources.';
    const linked=(child:string,...parents:string[])=>parents.every(id=>g.childToParents.get(child)?.includes(id));
    if ((['120','128','129','130','131','132','133'].includes(p.target) && !linked(p.target,'122','123')) ||
        (['121','142'].includes(p.target) && !linked(p.target,'124','125')) ||
        (p.target==='148' && !linked('148','134','135')) ||
        (['317','318'].includes(p.target) && !linked(p.target,'218','312')) ||
        (p.target==='124' && (!linked('124','138','139') || !linked('125','140','141') ||
          !g.spouseRelations.get('124')?.some(r=>r.spouseId==='125'))))
      return 'Les liens familiaux ont changé. Vérifie la correspondance avec le document.';
  }
  if (p.batch==='branches' && !(p.kind==='archive' && p.indexEntry)) {
    const groups: [string,string[],string[]][] = [
      ['79',['86','87'],['79','research-constant-fromage']], ['73',['79','80'],['73','80']],
      ['124',['138','139'],['124']], ['125',['140','141'],['125','140','141','research-jules-crestey','research-felicite-pichon']],
    ];
    const linked=(child:string,parents:string[])=>parents.every(id=>g.childToParents.get(child)?.includes(id));
    for (const [child,parents,targets] of groups) {
      if (targets.includes(p.target) && !linked(child,parents)) return 'La filiation a changé. Comparer les fiches avec les actes.';
    }
    if (p.target.startsWith('research-') && (p.target==='research-constant-fromage'
      ? !linked(p.target,['86','87']) : !linked('141',[p.target]))) return 'Vérifier le lien avec la famille avant de continuer.';
    const born:Record<string,string[]> = {
      '73':['30 AUG 1855'],'79':['9 FEB 1825'],'80':['6 APR 1832'],'124':['13 FEB 1897'],'125':['2 MAY 1902'],
      '140':['','9 FEB 1874'],'141':['','16 DEC 1872'],'research-constant-fromage':['9 FEB 1825'],
      'research-jules-crestey':['','4 JUL 1841'],'research-felicite-pichon':['','14 JUN 1833'],
    };
    if (born[p.target] && !born[p.target].includes(person.birthDateRaw || '')) return 'La naissance a changé. Vérifier l’identité.';
    if ((p.target==='79' && person.deathDateRaw!=='9 JAN 1884') ||
        (p.target==='research-felicite-pichon' && person.deathDateRaw && person.deathDateRaw!=='5 MAR 1897'))
      return 'La date de décès a changé. Comparer les actes.';
  }
  if (p.batch==='eure') {
    const dates: Record<string,string[]> = {
      '122':['4 NOV 1883'], '123':['6 MAY 1889','14 MAY 1889'], '126':['1849','20 DEC 1849'], '127':['1857','16 FEB 1857'],
      '134':['1870','5 APR 1868'], '135':['7 NOV 1859'],
    };
    if (dates[p.target] && !dates[p.target].includes(person.birthDateRaw || ''))
      return 'La date de naissance a changé. Vérifie la fiche avec le registre.';
    const child = ['research-desire-rouland','research-rose-durand'].includes(p.target) ? '134' : '127';
    if (p.target.startsWith('research-') && !g.childToParents.get(child)?.includes(p.target))
      return 'Vérifie le lien avec '+(child==='134'?'Eugénie Rouland':'Rose Gaillard')+' avant de remonter cette branche.';
    if (p.target==='123' && (!['134','135'].every(id=>g.childToParents.get('123')?.includes(id)) ||
        !g.spouseRelations.get('123')?.some(r=>r.spouseId==='122' && r.marriageDateRaw==='7 SEP 1907')))
      return 'Vérifie les parents et le mariage d’Émilienne avant de continuer.';
    if (p.kind==='archive' && p.civilEvent==='Décès' && person.deathDateRaw!==(p.target==='126'?'2 MAR 1888':'21 JAN 1902'))
      return 'La date de décès a changé. Vérifie la fiche avec le registre.';
    if (['122','126','127'].includes(p.target) && !['126','127'].every(id=>g.childToParents.get('122')?.includes(id)))
      return 'Les parents de Joseph Houdet ont changé. Vérifie cette famille.';
  }
  if (p.kind==='place') {
    if (person.birthPlace===p.to) return 'Lieu déjà présent.';
    if ((person.birthPlace || '')!==p.from || (person.birthPlaceFull || '')!==p.fromFull)
      return 'Le lieu de naissance a changé. Compare la fiche à l’acte.';
    return '';
  }
  if (p.target==='864' && (person.birthDateRaw!=='22 AUG 1890' || person.birthPlace!=='Remiremont' ||
      !g.spouseRelations.get('864')?.some(r=>r.spouseId==='865' && r.marriageDateRaw==='24 JUN 1920') ||
      !g.childToParents.get('863')?.includes('864'))) return 'Vérifie la naissance, le mariage et la fille de Roger avant de continuer.';
  if (p.batch==='registres' && p.target.startsWith('research-')) {
    const child = p.target==='research-anatole-kinsbourg' ? '864' : 'research-anatole-kinsbourg';
    if (!g.childToParents.get(child)?.includes(p.target) ||
        (p.target==='research-alphonse-kinsbourg' && !g.childToParents.get('864')?.includes(child)))
      return 'Le lien avec Roger a changé. Vérifie la branche Kinsbourg.';
  }
  if (p.key==='isaac-wolfisheim' && !['204','205'].every(id=>g.childToParents.get('447')?.includes(id)))
    return 'Les parents d’Isaac ont changé. Vérifie sa filiation.';
  if (p.kind === 'date') {
    if (p.key==='pimor-deces-1866' && (person.birthYear!=='1785' ||
        !g.spouseRelations.get('488')?.some(r=>r.spouseId==='489') ||
        !g.childToParents.get('492')?.includes('488'))) return 'Vérifie la famille de Philippe François Pimor.';
    if (p.key==='henriette-1820' && !['488','489'].every(pid=>g.childToParents.get('492')?.includes(pid))) return 'Les parents d’Henriette ont changé.';
    if (p.key==='jeanne-1977' && (person.burialDateRaw!=='14 APR 1977' || person.birthDateRaw!=='8 FEB 1884')) return 'Les dates de référence ont changé. Vérifie la fiche.';
    if (p.field==='marriageDateRaw') {
      const f=g.families.get(p.familyId);
      const rel=g.spouseRelations.get(p.target)?.find(r=>r.spouseId===p.spouse);
      if (!f?.hasMarriage || f.marriages || rel?.alternatives || rel?.familyId!==p.familyId ||
          f.husbandId!==p.target || f.wifeId!==p.spouse || f.marriagePlace!==p.place ||
          f.marriageDateRaw!==p.from || rel.marriageDateRaw!==p.from || !parseStrictFullDate(p.to))
        return 'L’union ou sa date a changé. Comparer les époux, le lieu et la date.';
      return '';
    }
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

// Use the same identity checks on the profile as at approval. Only the admin sees pending links.
export function pendingCivilActs(id:string, g:Graph, state:Overrides) {
  return catalog.flatMap(p=>{
    if (p.target!==id || p.kind!=='archive' || !p.civilEvent || p.hold ||
        state.researchDecisions?.[p.key] || blocked(p,g,state)) return [];
    return [{key:p.key,batch:p.batch,title:p.title,locator:p.locator,refs:p.refs,caution:p.caution}];
  });
}

function otherOccupations(keep: PersonRecord, others: PersonRecord[]) {
  const known = new Set(keep.occupations);
  return others.flatMap(person => person.occupations.flatMap(value => {
    if (!value.trim() || known.has(value)) return [];
    known.add(value);
    return [{ from: person.id, value }];
  }));
}

function mergeView(p: MergeProposal, g: Graph) {
  const living = (person?: PersonRecord) => isPresumedAlive(person);
  const face = ([id, name]: [string, string]) => ({ id, name, facts: lifeLine(g.persons.get(id), living(g.persons.get(id))) });
  const sections = new Map<string, { title: string; groups: { keep: ReturnType<typeof face>; drops: ReturnType<typeof face>[]; conflicts: { text: string; variant: boolean }[] }[] }>();
  for (const group of p.groups) {
    const keep = g.persons.get(group.keep[0]);
    const others = group.drop.map(([id]) => g.persons.get(id)).filter((x): x is PersonRecord => !!x);
    const hidden = living(keep) || others.some(o => living(o));
    const conflicts = keep ? mergeRecords(keep, others).conflicts.map(c => {
      if (c.kind==='variant') return { variant: true, text: `Orthographe : ${c.kept} (gardé) · ${c.other} (n° ${c.from})` };
      if (c.kind==='fuller') return { variant: true, text: `${c.label} sur la copie n° ${c.from} : ${c.other} (forme plus complète, consignée dans les sources)` };
      if (!c.field.endsWith('DateRaw')) return { variant: false, text: `${c.label} : ${c.kept} (gardé) · ${c.other} (n° ${c.from})` };
      return { variant: false, text: hidden ? `${c.label} : dates précises différentes entre les exemplaires` : `${c.label} : ${frenchDate(c.kept)} (gardé) · ${frenchDate(c.other)} (n° ${c.from})` };
    }) : [];
    if (keep && !hidden) for (const {from,value} of otherOccupations(keep,others)) {
      conflicts.push({variant:true, text:'Profession conservée depuis la fiche n° '+from+' · '+value});
    }
    const parents = [keep, ...others].map(r => (r ? g.childToParents.get(r.id) ?? [] : [])).find(list => list.length) ?? [];
    const title = parents.length ? 'Enfants de ' + parents.map(id => g.persons.get(id)?.displayName ?? id).join(' et ') : 'Conjoints et personnes sans parents renseignés';
    const section = sections.get(title) ?? { title, groups: [] };
    section.groups.push({ keep: face(group.keep), drops: group.drop.map(face), conflicts });
    sections.set(title, section);
  }
  return {
    sections: [...sections.values()],
    unlinks: (p.unlink ?? []).map(([child, parent]) => ({ child: face(child), parent: face(parent) })),
    separations: (p.separate ?? []).map(([absorbed, keeper]) => ({ absorbed: { id: absorbed[0], name: absorbed[1] }, keeper: face(keeper) })),
    extra: p.groups.reduce((n, group) => n + group.drop.length, 0),
  };
}

function preview(p:Proposal, g:Graph, state:Overrides) {
  const person = g.persons.get(p.target);
  const decision = state.researchDecisions?.[p.key];
  const conflict = blocked(p,g,state);
  const reason = conflict || p.hold || '';
  const canDocument = !!p.hold && !conflict && p.kind!=='merge' && !decision;
  const status = decision || (reason ? 'blocked' : 'pending');
  const current = p.kind==='place' ? p.from || 'Non renseigné' : p.kind==='merge' ? '' : p.kind==='sibling' ? p.parents.map(([,name])=>name).join(' et ') : p.kind==='date' ? display(p.from) : p.kind==='parent' ?
    (g.childToParents.get(p.target) ?? []).filter(id=>id!==relativeId(p)).map(id=>g.persons.get(id)?.displayName).join(', ') || 'Aucun parent renseigné' : '';
  const title = p.kind==='place' ? 'Lieu de naissance · '+p.to : p.kind==='date' ? (p.field==='birthDateRaw'?'Naissance':p.field==='marriageDateRaw'?'Mariage':'Décès')+' · '+display(p.to) :
    p.kind==='sibling' ? (p.sex==='F'?'Sœur':'Frère')+' · '+p.given+' '+p.surname+' · '+display(p.birth)+(p.death?' – '+display(p.death):'') :
    p.kind==='parent' ? (p.sex==='F'?'Mère':'Père')+' · '+(p.given+' '+p.surname).trim() : p.title;
  return { ...p, current, title, status, reason, canDocument, hasTarget:!!person, linkedId:(p.kind==='parent' || p.kind==='sibling') && g.persons.has(relativeId(p)) ? relativeId(p) : '',
    merge: p.kind==='merge' ? mergeView(p, g) : undefined };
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
function indexProposals(g:Graph) {
  return Array.from(g.persons.values()).flatMap(deathIndex);
}
export async function researchQueue() {
  return describeQueue(await loadOverrides(), await getStore());
}

export function describeQueue(state: Overrides, g: Graph) {
  const active = repairs.filter(p=>state.researchDecisions?.[p.key] || Object.entries(state.mergedPersons ?? {})
    .some(([id,to])=>bare(id)===p.separate![0][0][0] && bare(to)===p.target));
  const items = [...active,...parentRepairs(state),...catalog,...indexProposals(g)].map(p=>preview(p,g,state));
  // Point de départ pour les fiches sans résultat. Les liens ne constituent pas une preuve.
  const nextRelative = (id:string) => {
    const groups:[string,string[]][] = [
      ['Mariage', (g.spouseRelations.get(id) ?? []).map(r=>r.spouseId)],
      ['Naissance d’un enfant',g.parentToChildren.get(id) ?? []],
      ['Actes d’un parent',g.childToParents.get(id) ?? []],
    ];
    for (const [label,ids] of groups) {
      const relatives=ids.filter(k=>k!==id).map(k=>g.persons.get(k)).filter((p):p is PersonRecord=>!!p);
      const person=relatives.find(p=>p.birthDateRaw || p.birthPlace || p.deathDateRaw) ?? relatives[0];
      if (person) return {label,id:person.id,name:person.displayName};
    }
  };
  const people = Array.from(g.persons.values(),p=>({
    id:p.id, name:p.displayName, birth:p.birthDateRaw?display(p.birthDateRaw):'', death:p.deathDateRaw?display(p.deathDateRaw):'',
    born:p.birthPlace, died:p.deathPlace, relative:nextRelative(p.id),
  }));
  const imported=state.reviewedJanuary2027;
  const integration=imported && imported!=='reverted' ? {
    pairs:imported.pairs.length, occupations:imported.occupations.length, count:imported.keys.length,
  } : null;
  return { integration, surnames:surnameReport(g.persons.values()), coverage:familyCoverage(g), revision:state.revision ?? 0, items, people };
}
export type Queue = Awaited<ReturnType<typeof researchQueue>>;
export type Decision = 'accept' | 'dismiss' | 'reopen';
export class ReviewConflict extends Error {}
export function applyMerge(p: MergeProposal, g: Graph, state: Overrides) {
  const recordOf = (id: string) => state.newPersons.find(n => n.id === id) ?? state.persons[id];
  state.mergedPersons ??= {}; state.deletedPersonIds ??= [];
  for (const { keep, drop } of p.groups) {
    const kept = g.persons.get(keep[0]);
    const others = drop.map(([id]) => g.persons.get(id));
    if (!kept || others.some(other => !other)) throw new ReviewConflict('Une fiche a changé. Recharge la page et compare à nouveau.');
    const { edit, conflicts: all } = mergeRecords(kept, others as PersonRecord[]);
    const differing = all.filter(c => c.kind === 'conflict'), fuller = all.filter(c => c.kind === 'fuller');
    const sources = [...(recordOf(keep[0])?.sources ?? []), ...drop.flatMap(([id]) => recordOf(id)?.sources ?? [])];
    const additions = otherOccupations(kept, others as PersonRecord[]);
    if (additions.length) {
      const hidden = [kept, ...others as PersonRecord[]].some(person => isPresumedAlive(person));
      for (const {from,value} of additions) sources.push({
        id: crypto.randomUUID(), event: 'Profession', confidence: 'unverified',
        reference: 'Profession conservée depuis la fiche n° '+from+(hidden ? '.' : ' · '+value),
      });
    }
    if (differing.length || fuller.length) {
      const hidden = [kept, ...others as PersonRecord[]].some(person => isPresumedAlive(person));
      sources.push({ id: crypto.randomUUID(), event: 'Fusion', confidence: 'unverified',
        reference: `Fusion de ${drop.length>1 ? 'copies' : 'la copie'} n° ${drop.map(([id])=>id).join(', ')} avec la fiche n° ${keep[0]}.` +
          (differing.length ? ' Valeurs différentes non retenues : ' + differing.map(c => `${c.label} ${hidden ? 'différent' : c.other} (n° ${c.from})`).join(' ; ') + '.' : '') +
          (fuller.length ? ' Formes plus complètes du nom : ' + fuller.map(c => `${c.label} ${c.other} (n° ${c.from})`).join(' ; ') + '.' : '') });
    }
    if (sources.length) edit.sources = sources;
    const custom = state.newPersons.find(n => n.id === keep[0]);
    if (custom) Object.assign(custom, edit); else state.persons[keep[0]] = { ...state.persons[keep[0]], ...edit };
    for (const [id] of drop) {
      for (const [from, to] of Object.entries(state.mergedPersons)) if (bare(to) === id) state.mergedPersons[from] = keep[0];
      state.mergedPersons[id] = keep[0];
      if (!state.deletedPersonIds.includes(id)) state.deletedPersonIds.push(id);
    }
  }
  for (const [[child], [parent]] of p.unlink ?? []) {
    const links = (state.removedParentLinks ??= []);
    if (!links.some(link => link.child === child && link.parent === parent)) links.push({ child, parent });
  }
  const repair = repairs.find(r=>r.key===p.key);
  if (repair) restoreFields(repair,state);
  if (parentRepairs(state).some(r=>r.key===p.key)) applyParentEvidence(p,state);
  for (const [[id]] of p.separate ?? []) {
    for (const from of Object.keys(state.mergedPersons)) if (bare(from) === id) delete state.mergedPersons[from];
    state.deletedPersonIds = state.deletedPersonIds.filter(deleted => bare(deleted) !== id);
  }
}

export async function decide(key:string, action:Decision, revision:number, actor:string, evidence?:string) {
  const g = await getStore();
  const p = [...repairs,...parentRepairs(await loadOverrides()),...catalog,...indexProposals(g)].find(q=>q.key===key);
  if (!p || !['accept','dismiss','reopen'].includes(action)) throw new ReviewConflict('Proposition invalide.');
  const ids = p.kind==='merge' && action==='accept' ?
    [...new Set([...(key==='parents-charlotte'?['794']:[]),...p.groups.flatMap(({keep,drop})=>[keep[0],...drop.map(([id])=>id)]), ...(p.unlink ?? []).flatMap(([[child],[parent]])=>[child,parent]), ...(p.separate ?? []).flatMap(([[id],[keeper]])=>[id,keeper])])] :
    [p.target];
  if (action==='accept' && p.kind==='date' && p.field==='marriageDateRaw') ids.push(p.spouse);
  if (action==='accept' && p.kind==='parent') ids.push(relativeId(p));
  if (action==='accept' && p.kind==='sibling') ids.push(relativeId(p),...p.parents.map(([id])=>id));
  const label = action==='accept' ? (p.kind==='merge' ? (repairs.some(r=>r.key===key) || key==='parents-charlotte' ? 'Séparation validée' : 'Fusion validée') : 'Ajout validé') : action==='dismiss' ? 'Proposition écartée' : 'Proposition rouverte';
  await changeOverrides(actor, label+' · '+(p.kind==='merge' ? p.title : p.name)+' · '+key, ids, state=>{
    if ((state.revision ?? 0)!==revision) throw new ReviewConflict('L’arbre a changé. Recharge la page et compare à nouveau.');
    const row = preview(p,g,state);
    const note = typeof evidence==='string' ? evidence.trim() : '';
    const documented = action==='accept' && row.canDocument && row.status==='blocked';
    if (documented && (!note || note.length>1500)) {
      throw new ReviewConflict('Indique la source et le fait vérifié en 1 500 caractères maximum.');
    }
    const setAside = action==='dismiss' && row.status==='blocked';
    if (!documented && !setAside && row.status !== (action==='reopen' ? 'dismissed' : 'pending')) throw new ReviewConflict('Proposition déjà traitée ou devenue incompatible.');
    state.researchDecisions ??= {};
    if (action==='reopen') { delete state.researchDecisions[key]; return; }
    if (action==='dismiss') { state.researchDecisions[key]='dismissed'; return; }
    if (p.kind==='merge') { applyMerge(p, g, state); state.researchDecisions[key]='accepted'; return; }
    applyAddition(p, state, row.title, ids, 'unverified', documented ? note : undefined);
  });
  clearStore();
}

type Addition = Exclude<Proposal, {kind:'merge'}>;
function applyAddition(p: Addition, state: Overrides, title: string, ids: string[], confidence: SourceEvidence['confidence'], note?: string) {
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
  if (p.kind==='date' && p.field==='marriageDateRaw') {
    (state.marriageCorrections ??= []).push({familyId:p.familyId,husband:p.target,wife:p.spouse,
      place:p.place,from:p.from,to:p.to});
  }
  for (const id of ids) {
    const record = state.newPersons.find(n=>n.id===id) ?? (state.persons[id] ??= {});
    if (p.kind==='date' && p.field!=='marriageDateRaw') record[p.field]=p.to;
    if (p.kind==='place') {
      record.birthPlace=p.to;
      record.birthPlaceFull=p.toFull;
      record.birthLat=null;
      record.birthLon=null;
    }
    const event = p.kind==='place' ? 'Naissance' : p.kind==='date' ? (p.field==='birthDateRaw'?'Naissance':p.field==='marriageDateRaw'?'Mariage':'Décès') :
      (p.kind==='parent' || p.kind==='sibling') ? 'Filiation' : p.image ? 'Photographie' : 'Document';
    if (note) (record.sources ??= []).push({
      id:crypto.randomUUID(),event,confidence:'unverified',
      reference:'Vérification familiale · '+title+' — '+note,
    });
    for (const [index,[label,url]] of p.refs.entries()) {
      const source: SourceEvidence = {
        id:crypto.randomUUID(), event:p.kind==='archive' && p.civilEvent && index===0 ? p.civilEvent : event,
        url, confidence,
        reference:[label, p.name+' · '+title, p.locator, p.detail, p.caution, p.kind==='archive' && p.license].filter(Boolean).join(' — '),
        ...(p.kind==='archive' && index===0 ? { archive:{ title:p.title, image:p.image, license:p.license } } : {})
      };
      (record.sources ??= []).push(source);
    }
  }
  (state.researchDecisions ??= {})[p.key]='accepted';
}

export function acceptReviewedSources(g:Graph, state:Overrides, reviewed:Map<string,SourceEvidence['confidence']>, touched:Set<string>) {
  const keys:string[]=[];
  for (const p of [...catalog, ...indexProposals(g)]) {
    const confidence=reviewed.get(p.key);
    if (!confidence || p.kind==='merge' || p.hold) continue;
    const row=preview(p,g,state);
    if (row.status!=='pending') continue;
    const ids=[p.target];
    if (p.kind==='date' && p.field==='marriageDateRaw') ids.push(p.spouse);
    if (p.kind==='parent' || p.kind==='sibling') ids.push(relativeId(p));
    if (p.kind==='sibling') ids.push(...p.parents.map(([id])=>id));
    applyAddition(p,state,row.title,ids,confidence);
    ids.forEach(id=>touched.add(id));
    keys.push(p.key);
  }
  return keys;
}
