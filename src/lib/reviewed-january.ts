import { createHash } from 'node:crypto';
import { buildStore, clearStore } from './gedcom-store';
import { changeOverrides, type Overrides, type SourceEvidence } from './overrides-store';
import { applyMerge, acceptReviewedSources, ReviewConflict } from './research-review';
import { mergeIssue, type CopyGroup } from './copies-merge';
import { catalog } from './research-catalog';

// Closed list reviewed on 1 January 2027, never a rule accepting future matches.
// Confidence applies to the specific fact or document, not every detail it mentions.
const reviewed = new Map<string,SourceEvidence['confidence']>();
for (const key of `
gabriel-prudence-1854 prudence-gabriel-1854 date-gabriel-prudence henry-fromage fernand-fromage-1870
fernand-fromage-1870-date marcel-fromage-1898 marcel-fromage-1898-date marcel-fromage-1898-lieu
marcel-fromage-1898-deces roger-fromage-1901 roger-fromage-1901-date roger-fromage-1901-lieu
roger-fromage-1901-deces jean-fromage-1905 jean-fromage-1905-date jean-fromage-1905-lieu
jean-fromage-1905-deces ochin-trois-naissances publications-fromage-ochin demosthenes-ochin ochin-oncle
marc-haguenau-gr16 madeleine-ledos-1899 madeleine-ledos-naissance madeleine-ledos-lieu
madeleine-ledos-deces celina-houdet-1875 celina-houdet-1875-date celina-houdet-1875-lieu
leontine-houdet-1876 leontine-houdet-1876-date leontine-houdet-1876-lieu leontine-houdet-1877
leontine-houdet-1877-date noemie-houdet-1887 noemie-houdet-1887-date noemie-houdet-1887-lieu
noemie-houdet-1888 noemie-houdet-1888-date bicard-lucien-rectification haguenauer-marbeuf
lucienne-houdet-1919 lucienne-houdet-1925 langlois-duchesne-1922 jack-houdet-1924 raymonde-langlois-1925
andre-langlois-1923 emelie-houdet-1908 therese-houdet-1911 lucien-houdet-1913 ramon-portrait-1953
simone-weil-photo-1921 andre-weil-photo delrieu-brevets francois-gros-parcours francois-gros-2022
maupome-radio maupome-2006 gabriel-fromage-naissance constant-fromage gabriel-fromage-deces
prudence-bonnegent-naissance marie-gabrielle-fromage raymond-langlois-naissance jeanne-duchesne-naissance
duchesne-crestey desire-duchesne-acte leontine-crestey-acte desire-duchesne-date leontine-crestey-date
florentin-duchesne adelaide-letellier jules-crestey felicite-pichon emilienne-douains emilienne-1889
houdet-ledos-1907 rouland-acte-naissance rouland-acte-deces houdet-acte-naissance houdet-acte-deces
gaillard-acte-naissance rouland-1868 rouland-bosrobert desire-rouland rose-durand rouland-marriage
ledos-launay ledos-father ledos-mother ledos-birth jean-houdet-1849 houdet-samson abel-houdet
houdet-gaillard-1875 joseph-houdet-1883 rose-gaillard-1857 gaillard-aubin pierre-michel-gaillard
virginie-hoc simone-naissance simone-deces simone-notice andre-notice marc-beauvallon daniel-hauser-1999
dudouyt-film dudouyt-archives bio-charles shop1933 buffet1937 grave2016 presse1940
`.trim().split(/\s+/)) reviewed.set(key, 'confirmed');

for (const key of `
rosine-recit genevieve-recit jacques-recit rabatel-leyze caridad-leyze morand-mention-1920 leonore-99
leonore-186 leonore-525 leonore-574 leonore-789 leonore-884 levy-magistrat-1864 anatole-kinsbourg
aline-weil roger-remiremont clotilde-inventaire jacques-trenel marianne-trenel berthe-trenel
louise-trenel marc-trenel rachel-trenel hinnele-trenel adolphe-reinherz hermine-sternberg selma-naissance
selma-deces bernard-naissance bernard-deces famille-weil-photo isaac-dictionnaire fratche-1850
henriette-1820 pimor-deces-1866 delrieu-aeropostale isaac-levy-rabbin caridad-siblings jeanne-atelier
insee-2001-94043-284-56 insee-1997-27681-176-57 insee-2002-75116-376-60 insee-1997-06088-2324-61
insee-2005-92012-18-62 insee-2018-99140-129-64 insee-1988-92073-475-103 insee-2005-92051-92-104
insee-1994-13204-2-R4-109 insee-1999-13208-1501-112 insee-2017-76498-101-120 insee-1980-27448-51-124
insee-2003-91570-104-128 insee-2015-06044-5-130 insee-2013-75113-2160-143 insee-1995-92051-782-180
insee-1977-75116-1283-233 insee-1984-75116-439-240 insee-1973-67067-60-603 insee-1980-92051-673-631
insee-1995-75112-1366-677 insee-1980-75115-3028-734 insee-1991-65129-9-746 insee-1988-75116-903-755
insee-1984-75107-550-778 insee-1998-99416-sans-numero-797 insee-2010-91201-426-808
insee-2000-34172-2357-825 insee-2011-29220-126-856 insee-1989-92051-522-865 insee-1981-75115-2131-873
insee-2010-83065-12-979 insee-1996-13209-147-R1-980 insee-1999-92051-491-1001
`.trim().split(/\s+/)) reviewed.set(key, 'approximate');

// Second-generation records require the first links to exist and be rechecked.
const nextGeneration = new Map<string,SourceEvidence['confidence']>();
for (const key of `
constant-fromage-naissance crestey-pichon jules-crestey-acte felicite-pichon-acte jules-crestey-date
felicite-pichon-naissance felicite-pichon-deces prudence-villain louis-francois-pichon hoc-acte-naissance
durand-acte-naissance durand-1838 jacques-pomponne-durand arsene-acte-naissance arsene-1836
arsene-joseph-roulland rouland-durand-1861 charles-michel-gaillard marie-anne-petit virginie-hoc-1827 jeremie-hoc
`.trim().split(/\s+/)) nextGeneration.set(key,'confirmed');
for (const key of ['pierre-gaillard-1818','alphonse-kinsbourg','marie-amelie-bloch','anatole-1858'])
  nextGeneration.set(key,'approximate');

type Graph = Awaited<ReturnType<typeof buildStore>>;
type Pair = [string,string,string];
// Two copies from a parent and child must be resolved together. Do not publish
// their personal details or accept other same-year homonyms by analogy.
const units: Pair[][] = [
  [['78','709','a9425020484ca1ea11d9c7c4cb57faac']],
  [['173','814','64651920cedb297bad8cc3e7b70484bf']],
  [['896','454','5471ba86ce1ca6f24888f46728e8a0f4'],['898','497','e884b2b81fc5fbd1b099043a3514fbe8']],
];
function reviewedPair(g:Graph, s:Overrides, [keep,drop,expected]:Pair) {
  if (s.ignoredDoublons?.includes([keep,drop].sort().join(':'))) return false;
  const facts=[keep,drop].map(id=>{
    const p=g.persons.get(id);
    if (!p) return null;
    return [id,p.displayName,p.sex,p.birthDateRaw,p.deathDateRaw,p.birthPlaceFull,p.deathPlaceFull,
      p.occupation,p.isAdopted,[...(g.childToParents.get(id)??[])].sort(),[...(g.parentToChildren.get(id)??[])].sort(),
      (g.spouseRelations.get(id)??[]).map(r=>r.spouseId).sort()];
  });
  return createHash('sha256').update(JSON.stringify(facts)).digest('hex').slice(0,32)===expected;
}

const jobs: [key:string, id:string, label:string, at:string, ref:number][] = [
  ['gabriel-prudence-1854','79','Tailleur d’habits','1854',0],
  ['henry-fromage','research-henry-fromage','Ferblantier','1854',2],
  ['henry-fromage','86','Maçon','1828',0],
  ['ochin-trois-naissances','91','Couturière','1901',1],
  ['demosthenes-ochin','research-demosthenes-ochin','Employé de commerce','1898',0],
  ['florentin-duchesne','research-florentin-duchesne','Journalier','1874',0],
  ['adelaide-letellier','research-adelaide-letellier','Journalière','1874',0],
  ['jules-crestey','research-jules-crestey','Chaufournier','1872',0],
  ['ledos-father','research-ledos-father','Ouvrier de filature','1859',0],
  ['ledos-mother','research-ledos-mother','Ouvrière de filature','1859',0],
  ['abel-houdet','research-abel-houdet','Journalier','1849',0],
  ['desire-rouland','research-desire-rouland','Tisserand','1868',0],
  ['jacques-pomponne-durand','research-jacques-pomponne-durand','Ouvrier de fabrique','1838',0],
  ['louis-francois-pichon','research-louis-francois-pichon','Maçon','1869',1],
  ['arsene-joseph-roulland','research-arsene-joseph-roulland','Ouvrier tisserand','1836',0],
  ['charles-michel-gaillard','research-charles-michel-gaillard','Maçon','1850',0],
  ['pierre-gaillard-1818','research-pierre-michel-gaillard','Ouvrier carrier','1850',0],
  ['jeremie-hoc','research-jeremie-hoc','Chauffeur de verre','1827',0],
  ['alphonse-kinsbourg','research-alphonse-kinsbourg','Médecin','1858',0],
  ['anatole-1858','research-anatole-kinsbourg','Médecin','',1],
  ['noemie-houdet-1887','127','Ménagère','1887',0],
  ['madeleine-ledos-1899','134','Ménagère','1899',0],
  ['houdet-acte-deces','126','Tanneur','1888',0],
  ['hermine-sternberg','research-hermine-sternberg','Pianiste','',2],
  ['marc-trenel','research-marc-trenel','Médecin','',1],
  ['bernard-deces','218','Médecin','',1],
  ['daniel-hauser-1999','112','Ingénieur','',0],
  ['andre-notice','318','Mathématicien','',0],
  ['simone-notice','317','Philosophe','',0],
];

async function applyReviewed(g:Graph, s:Overrides, touched:Set<string>) {
  if (s.reviewedJanuary2027) throw new ReviewConflict('Lot déjà traité.');
  const pairs:string[][]=[], occupations:string[]=[];
  for (const unit of units) {
    if (!unit.every(pair=>reviewedPair(g,s,pair))) continue;
    const groups:CopyGroup[]=unit.map(([a,b])=>({keep:[a,g.persons.get(a)!.displayName],drop:[[b,g.persons.get(b)!.displayName]]}));
    if (mergeIssue({groups},g)) continue;
    const [target,name]=groups[0].keep;
    applyMerge({groups,kind:'merge',key:'janvier-'+target,target,name,title:'Doublons probables',detail:'',caution:'',refs:[]},g,s);
    for (const [a,b] of unit) {
      pairs.push([a,b]);
      touched.add(a); touched.add(b);
      const edit = (s.persons[a] ??= {});
      (edit.sources ??= []).push({id:crypto.randomUUID(),event:'Fusion',confidence:'approximate',
        reference:'Fichier familial Heredis · fiches '+a+' et '+b+' · concordance des noms, de la naissance et '+(a==='78'?'de la commune.':'des liens familiaux.')});
    }
  }
  const keys=acceptReviewedSources(g,s,reviewed,touched);
  const updated=await buildStore(s);
  keys.push(...acceptReviewedSources(updated,s,nextGeneration,touched));
  for (const [key,id,label,at,index] of jobs) {
    if (!keys.includes(key)) continue;
    const p=catalog.find(row=>row.key===key)!;
    const record = s.newPersons.find(n=>n.id===id) ?? s.persons[id];
    if (!record || record.occupation !== undefined) continue;
    const person = g.persons.get(id);
    // A child's act also identifies the parent. Verify that parent's own record.
    if (id === '127' && person?.displayName !== 'Rose Constance Albertine GAILLARD') continue;
    if (id === '134' && person?.displayName !== 'Eugénie Emilie ROULAND') continue;
    // The death certificate is the last dated mention. Preserve the earlier,
    // undated label in the list of GEDCOM occupations and all manual edits.
    const datedAtDeath = key === 'houdet-acte-deces' && person?.deathDateRaw === '2 MAR 1888'
      && person.occupations.length === 1 && person.occupations[0] === 'CHARPENTIER'
      && !person.events.some(e => e.type === 'CHARPENTIER' && e.dateRaw);
    if (person?.occupations.length && !datedAtDeath) continue;
    const [source,url]=p.refs[index];
    record.occupation=label;
    (record.sources ??= []).push({id:crypto.randomUUID(),event:'Profession',confidence:key === 'daniel-hauser-1999' ? 'approximate' : reviewConfidence(key)!,url,
      reference:[label,at,source].filter(Boolean).join(' · ')});
    occupations.push(id);
    touched.add(id);
  }
  s.reviewedJanuary2027={pairs,keys,occupations};
  return s.reviewedJanuary2027;
}

// A projection only. Its input, the shared tree cache and persistent state stay untouched.
export async function planReview(snapshot: Overrides) {
  const proposed: Overrides = structuredClone({ ...snapshot, history: undefined });
  const touched = new Set<string>();
  const result = await applyReviewed(await buildStore(proposed), proposed, touched);
  return { proposed, touched, result };
}

export function reviewConfidence(key: string) {
  return reviewed.get(key) ?? nextGeneration.get(key);
}

// Always recompute on the live revision. Never use a reference copy for writes.
export async function integrateReviewed(snapshot:Overrides) {
  if (snapshot.reviewedJanuary2027) return;
  const { proposed, touched, result: { pairs, keys, occupations } } = await planReview(snapshot);
  const label='Validation du 1er janvier 2027 · '+pairs.length+' doublons · '+keys.length+' propositions · '+occupations.length+' métiers';
  try {
    await changeOverrides('Validation familiale',label,[...touched],state=>{
      if (state.reviewedJanuary2027 || (state.revision??0)!==(snapshot.revision??0)) throw new ReviewConflict();
      Object.assign(state, proposed, {history:state.history});
    });
    clearStore();
    return {pairs:pairs.length,keys:keys.length,occupations:occupations.length};
  } catch (error) {
    if (!(error instanceof ReviewConflict)) throw error;
  }
}
