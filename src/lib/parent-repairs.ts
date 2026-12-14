import type { Proposal } from './research-catalog';
import type { getStore } from './gedcom-store';
import type { Overrides } from './overrides-store';
import { mergeSnapshots, restoreFields } from './ancestry-repairs';

type Graph = Awaited<ReturnType<typeof getStore>>;
type Correction = Extract<Proposal,{kind:'merge'}>;
const charlotte:Correction = {
  key:'parents-charlotte', batch:'copies', kind:'merge', target:'206', name:'Charlotte HAGUENAUER',
  title:'Charlotte Haguenauer · séparer les deux générations',
  detail:'Le GEDCOM familial distingue la fille de Salomon Jacob et Rosine (206, famille 1058) et la fille de Gérard et Michèle (223 et 794, familles 1064 et 1237). Deux fusions ont réuni ces générations sur la fiche 206.',
  caution:'Les deux copies récentes resteront ensemble sur la fiche 223. Les mentions de mai et de septembre 1985 divergent. Le jour de la fiche 223 reste à vérifier. La fiche historique retrouvera ses parents et ne recevra aucune date supposée.',
  groups:[], separate:[[['223','Charlotte HAGUENAUER'],['206','Charlotte HAGUENAUER']]], refs:[],
};
const second = {...charlotte,separate:[[['794','Charlotte HAGUENAUER'],['206','Charlotte HAGUENAUER']]]} satisfies Correction;
const parents:Correction[] = [
  charlotte,
  {key:'parents-lyon', batch:'copies', kind:'merge', target:'220', name:'Michele LYON',
    title:'Lyon · réunir les deux fiches de la mère de trois enfants',
    detail:'GEDCOM familial, familles 1064 et 1237. Les fiches 220 et 796 de Michèle Lyon indiquent la même date complète de naissance, le même époux et les trois mêmes enfants après séparation des deux Charlotte.',
    caution:'Le prénom est écrit Michele ou Michelle. La graphie de la fiche 220 sera conservée. Cette correction ne tranche pas la date de naissance de Charlotte.',
    groups:[{keep:['220','Michele LYON'],drop:[['796','Michelle LYON']]}], refs:[]},
  {key:'parents-haguenauer', batch:'copies', kind:'merge', target:'97', name:'Moïse HAGUENAUER',
    title:'Moïse Haguenauer et Clotilde Weill · réunir les deux copies du couple',
    detail:'GEDCOM familial, familles 1029 et 1173. Les deux copies de chaque conjoint ont les mêmes dates complètes de naissance et de décès. Quatre enfants sont rattachés aux deux copies du couple. Les fiches de Claude Berlioz sur Geneanet concordent sur ces dates et sur le couple.',
    caution:'Le mariage à Strasbourg figure au 14 et au 18 avril 1876. Les deux mentions seront conservées. Claude Berlioz indique le 14 avril et situe la naissance de Clotilde à Lauterbourg. La copie 581 indique Strasbourg. Vérifier les actes.',
    groups:[{keep:['97','Moïse HAGUENAUER'],drop:[['550','MoãSe HAGUENAUER']]},{keep:['98','Clotilde WEILL'],drop:[['581','Clotilde WEIL']]}],
    refs:[['Geneanet · Claude Berlioz, Moise Haguenauer','https://gw.geneanet.org/claudeberlioz?lang=fr&n=haguenauer&oc=0&p=moise'],
          ['Geneanet · Claude Berlioz, Clotilde Weill','https://gw.geneanet.org/claudeberlioz?lang=fr&n=weill&p=clotilde']]},
  {key:'parents-daniel', batch:'copies', kind:'merge', target:'112', name:'Daniel HAUSER',
    title:'Daniel Hauser · réunir les deux fiches du père de Gilles',
    detail:'GEDCOM familial, familles 1034 et 1200. Les deux Daniel Hauser (112 et 847) ont la même épouse, Lucienne Coriat, et le même fils, Gilles. La fiche 847 ne porte aucune date contraire.',
    caution:'La fiche 112 conserve les sources ajoutées depuis la saisie des deux familles. Cette correction ne détermine pas qui est la mère des enfants de Gilles.',
    groups:[{keep:['112','Daniel HAUSER'],drop:[['847','Daniel HAUSER']]}],refs:[]},
];
const bare=(id:string)=>id.replace(/@/g,'');
const merged=(s:Overrides,id:string,to:string)=>Object.entries(s.mergedPersons ?? {}).some(([a,b])=>bare(a)===id&&bare(b)===to);
export function parentRepairs(state:Overrides) {
  // The earlier family-wide proposals no longer fit a tree already partly merged.
  return (merged(state,'223','206') || state.researchDecisions?.[charlotte.key]) ? parents : [];
}
export function parentIssue(key:string,g:Graph,s:Overrides) {
  const has=(id:string,ids:string[])=>{
    const ps=new Set(g.childToParents.get(id));
    return ps.size===ids.length && ids.every(pid=>ps.has(pid));
  };
  const partnered=(id:string,other:string)=>g.spouseRelations.get(id)?.some(r=>r.spouseId===other);
  const dated=(ids:string[],birth:string,death?:string)=>ids.every(id=>{
    const p=g.persons.get(id);
    return p && p.birthDateRaw===birth && (!death || p.deathDateRaw===death);
  });
  const changed='Les liens ou les dates ont changé. Comparer les fiches avant toute correction.';
  if(key==='parents-charlotte'){
    if(!has('206',['190','191','175','220','796']) || !merged(s,'794','206') ||
       g.persons.has('794') || !mergeSnapshots(charlotte,s) || !mergeSnapshots(second,s) ||
       g.persons.get('206')?.birthYear!=='1985') return changed;
  }
  if(key==='parents-lyon'){
    if(s.researchDecisions?.[charlotte.key]!=='accepted') return 'Séparer les deux générations de Charlotte au préalable.';
    if(!dated(['220','796'],'25 MAR 1949') || !['220','796'].every(id=>partnered(id,'175')) ||
       !['221','222','223'].every(id=>has(id,['175','220','796']))) return changed;
  }
  if(key==='parents-haguenauer' && (!dated(['97','550'],'27 MAR 1849','1 JAN 1920') ||
    !dated(['98','581'],'2 NOV 1856','1 DEC 1939') || !partnered('97','98') || !partnered('550','581') ||
    !['99','100','102','183'].every(id=>has(id,['97','98','550','581'])))) return changed;
  if(key==='parents-daniel' && (!has('113',['112','109','847']) || !partnered('112','109') ||
    !partnered('847','109') || g.persons.get('847')?.birthDateRaw || g.persons.get('847')?.deathDateRaw ||
    (g.parentToChildren.get('847') ?? []).length!==1 || (g.spouseRelations.get('847') ?? []).length!==1)) return changed;
  return '';
}
export function applyParentEvidence(p:Correction,s:Overrides) {
  if(p.key===charlotte.key){
    // Undo the two edits newest first, then redirect only the modern alias.
    restoreFields(second,s,false);
    restoreFields(charlotte,s,false);
    for(const key of Object.keys(s.mergedPersons ?? {})) if(bare(key)==='794') s.mergedPersons![key]='223';
    for(const id of ['206','223']){
      const record=s.persons[id] ??= {};
      (record.sources ??= []).push({id:crypto.randomUUID(),event:'Filiation',confidence:'unverified',
        reference:id==='206'?'GEDCOM familial, famille 1058. La fiche 206 appartient à la génération des enfants de Salomon Jacob et Rosine. Les deux fiches homonymes de la branche récente sont distinctes de celle-ci.':
          'GEDCOM familial, familles 1064 et 1237. Même fratrie. Les deux fiches 223 et 794 indiquent respectivement mai et septembre 1985. Vérifier la date exacte auprès de la famille.'});
    }
    return;
  }
  for(const {keep:[id]} of p.groups){
    const record=s.persons[id] ??= {};
    const sources=record.sources ??= [];
    sources.push({id:crypto.randomUUID(),event:'Filiation',confidence:'unverified',reference:p.detail+' '+p.caution});
    for(const [label,url] of p.refs) sources.push({id:crypto.randomUUID(),event:'Mariage',confidence:'unverified',url,
      reference:label+' · Mariage à Strasbourg le 14 avril 1876 selon cet arbre. Autre mention familiale le 18 avril. Acte à contrôler.'});
  }
}
