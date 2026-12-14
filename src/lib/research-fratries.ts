import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];
type Couple = Extract<Proposal,{kind:'sibling'}>['parents'];
const regine = {target:'577', name:'Régine TRENEL'};
const isaac = {target:'574', name:'Isaac TRENEL'};
const trenel:Couple = [['574','Isaac TRENEL'],['517','Suzanne Cécile DENNERY']];
const metz:Couple = [['575','Jacob TRENEL'],['516','Fratché DENNERY']];
const regineTree:Ref = ['S. Gavand · Régine Milka TRÉNEL', 'https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=regine+milka'];
const isaacTree:Ref = ['S. Gavand · Isaac Léon TRENEL', 'https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=isaac+leon'];
const trenelWarning = 'Les arbres divergent sur le décès du père, 1880 ou 1890. Vérifier la filiation sur l’acte de naissance.';
const selma = {target:'312',name:'Selma REINHERZ'};
const bernard = {target:'218',name:'Bernard WEILL'};
const simone = {target:'317',name:'Simone WEILL'};
const andre = {target:'318',name:'Andre WEILL'};
const reinherz:Couple = [['research-adolphe-reinherz','Adolphe REINHERZ'],['research-hermine-sternberg','Hermine Salomonovna STERNBERG']];
const university:Ref = ['Université de St Andrews · André Weil', 'https://mathshistory.st-andrews.ac.uk//Biographies/Weil/'];
const family:Ref = ['Université de St Andrews · Famille Weil', 'https://mathshistory.st-andrews.ac.uk/HistTopics/Weil_family/'];
const selmaRefs:Ref[] = [['Pierfit · Selma REINHERZ', 'https://gw.geneanet.org/pierfit?lang=fr&n=reinherz&p=selma'],['S. Gavand · Selma Saloméa REINHERZ', 'https://gw.geneanet.org/sylviegavand?lang=en&n=reinherz&p=selma+salomea'],university];
const adolpheRefs:Ref[] = [['S. Gavand · Adolphe Abel Gregorivitch REINHERZ', 'https://gw.geneanet.org/sylviegavand?lang=en&n=reinherz&p=adolphe+abel+gregorivitch'],['Pierfit · Adolphe REINHERZ', 'https://gw.geneanet.org/pierfit?lang=fr&n=reinherz&p=adolphe']];
const hermineRefs:Ref[] = [['S. Gavand · Hermine Salomonovna STERNBERG', 'https://gw.geneanet.org/sylviegavand?lang=en&n=sternberg&p=hermine+salomonovna'],['Pierfit · Hermine Salomonovna STERNBERG', 'https://gw.geneanet.org/pierfit?lang=fr&n=sternberg&p=hermine+salomonovna']];
const bernardRefs:Ref[] = [['S. Gavand · Bernard WEIL', 'https://gw.geneanet.org/sylviegavand?lang=en&n=weil&p=bernard'],['Pierfit · Bernard, médecin WEIL', 'https://gw.geneanet.org/pierfit?lang=fr&n=weil&p=bernard+medecin'],university];
const andreRefs:Ref[] = [['BnF · André Weil','https://catalogue.bnf.fr/ark:/12148/cb122797219'],university,['S. Gavand · André Abraham WEIL', 'https://gw.geneanet.org/sylviegavand?lang=en&n=weil&p=andre+abraham']];
const simoneRefs:Ref[] = [['BnF · Simone Weil','https://catalogue.bnf.fr/ark:/12148/cb119290024'],university,['Pierfit · Simone WEIL', 'https://gw.geneanet.org/pierfit?lang=fr&n=weil&p=simone']];
const spelling = 'St Andrews documente le passage de Weill à Weil dans cette famille. L’orthographe de la fiche reste inchangée.';
const kinigunde = {target:'527',name:'Kinigunde WEILL'};
const kinRefs:Ref[] = [['arielc1 · Kinigunda WEILL', 'https://gw.geneanet.org/arielc1?lang=es&n=weill&p=kinigunda'],['arielc1 · Jacques HAGUENAU', 'https://gw.geneanet.org/arielc1?lang=es&n=haguenau&p=jacques'],['arielc1 · David HAGUENAU', 'https://gw.geneanet.org/arielc1?lang=es&n=haguenau&p=david']];
const kinMatch = 'Kinigunda est née le 3 février 1821 à Schirrhoffen. Son mariage avec Jacques Haguenau le 10 juin 1851 à Paris et leur fils David concordent.';
const kinWarning = 'Un seul arbre. Vérifier les noms des parents sur l’acte de naissance à Schirrhoffen.';
const benjamin = {target:'562',name:'Benjamin NATHAN'};
const nathan:Couple = [['research-emmanuel-nathan','Emmanuel NATHAN'],['research-madeleine-proops','Madeleine PROOPS']];
const nathanRefs:Ref[] = [['arielc1 · Benjamin NATHAN', 'https://gw.geneanet.org/arielc1?lang=en&n=nathan&p=benjamin'],['arielc1 · Emmanuel (Ménachem Ariel) NATHAN', 'https://gw.geneanet.org/arielc1?lang=en&n=nathan&p=emmanuel+menachem+ariel'],['arielc1 · Madeleine PROOPS', 'https://gw.geneanet.org/arielc1?lang=en&n=proops&p=madeleine']];
const nathanMatch = 'Mariage avec Caroline Charlotte Haguenauer le 14 juin 1866 à Strasbourg et décès le 15 décembre 1921. Les deux événements concordent.';
const nathanWarning = 'Un seul arbre. La naissance de Benjamin y est datée du 5 juillet 1838 contre le 6 sur sa fiche. Vérifier le mariage de 1866.';
const marthe = {target:'231',name:'Marthe LAJEUNESSE'};
const jeunesse:Couple = [['research-joseph-lajeunesse','Joseph LAJEUNESSE'],['research-henriette-levy','Henriette LEVY']];
const martheTree:Ref = ['S. Gavand · Marthe LAJEUNESSE', 'https://gw.geneanet.org/sylviegavand?lang=en&n=lajeunesse&p=marthe'];
const martheRefs:Ref[] = [martheTree,['S. Gavand · Joseph LAJEUNESSE', 'https://gw.geneanet.org/sylviegavand?lang=en&n=lajeunesse&p=joseph'],['S. Gavand · Henriette LEVY', 'https://gw.geneanet.org/sylviegavand?lang=en&n=levy&oc=4&p=henriette']];
const martheMatch = 'Naissance à Reims le 28 mars 1862 et mariage avec Isidore Weill le 25 avril 1887 à Reims. Le couple est retrouvé avec son fils Robert.';
const martheWarning = 'Un seul arbre. Le décès de Marthe y figure au 20 décembre 1956 contre le 26 sur sa fiche. Vérifier le mariage à Reims.';
const houdet:Ref = ['Index des décès · Houdet','https://www.acte-deces.fr/recherche-deces-famille-houdet'];

export const fratriesResearch:Proposal[] = [
  {...regine,key:'jacques-trenel',kind:'sibling',parents:trenel,sex:'M',given:'Jacques Jacob',surname:'TRENEL',birth:'26 JAN 1858',death:'16 DEC 1932',
    detail:'Les deux arbres rattachent Jacques aux parents de Régine et s’accordent sur sa naissance à Metz et son décès à Paris.',
    caution:trenelWarning,refs:[['S. Gavand · Jacques Jacob TRENEL', 'https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=jacques+jacob'],['R. Schoemann · Jacques TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&p=jacques'],regineTree]},
  {...regine,key:'marianne-trenel',kind:'sibling',parents:trenel,sex:'F',given:'Marianne',surname:'TRENEL',birth:'1860',death:'10 JAN 1949',
    detail:'Marianne, épouse de Simon Debré et mère de Robert Debré, est rattachée au même couple que Régine.',
    caution:'Naissance à Paris le 4 ou le 5 septembre selon les arbres. Seule l’année est proposée.',
    refs:[['S. Gavand · Marianne TRENEL', 'https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=marianne'],['R. Schoemann · Marianne TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&p=marianne'],['Connexions · Marianne Trenel', 'https://gw.geneanet.org/connexions?lang=en&n=trenel&p=marianne'],regineTree]},
  {...regine,key:'berthe-trenel',kind:'sibling',parents:trenel,sex:'F',given:'Pauline Berthe Bella',surname:'TRENEL',birth:'22 OCT 1864',death:'28 DEC 1938',
    detail:'Les fiches Pauline Berthe Bella et Berthe donnent les mêmes parents et les mêmes dates de naissance et de décès à Paris.',
    caution:trenelWarning,refs:[['S. Gavand · Pauline Berthe Bella TRENEL', 'https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=pauline+berthe+bella'],['R. Schoemann · Berthe TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&p=berthe'],regineTree]},
  {...regine,key:'louise-trenel',kind:'sibling',parents:trenel,sex:'F',given:'Louise Anna',surname:'TRENEL',birth:'1868',death:'6 JUL 1960',
    detail:'Les trois arbres relient Louise à Isaac et Suzanne et à son époux Jacques Hadamard. Deux arbres et une biographie donnent le 6 juillet 1960. La Fondation Hadamard confirme l’année.',
    caution:'Naissance donnée en septembre ou décembre 1868, voire 1869. Connexions indique un décès en 1963. Contrôler les actes parisiens.',
    refs:[['S. Gavand · Louise Anna TRÉNEL', 'https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=louise+anna'],['R. Schoemann · Louise Anna TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&p=louise+anna'],['Connexions · Louise Trénel', 'https://gw.geneanet.org/connexions?lang=en&n=trenel&p=louise'],['Fondation Hadamard · Chronologie','https://www.fondation-hadamard.fr/media/filer_public/f2/86/f2862609-4edb-4b56-a72f-24008d8c6809/pansu_hadamard_beamer.pdf#page=2'],['Biographie de Jacques Hadamard · p. 126','https://www.neo-classical-physics.info/uploads/3/4/3/6/34363841/hadamard_-_ii.pdf#page=126'],regineTree]},
  {...regine,key:'marc-trenel',kind:'sibling',parents:trenel,sex:'M',given:'Marc',surname:'TRENEL',birth:'1866',death:'9 AUG 1932',
    detail:'Les deux arbres rattachent Marc à Isaac et Suzanne. Connexions mentionne sa sœur Régine et le métier de médecin de Marc.',
    caution:'Naissance à Paris 11ᵉ le 16 février ou le 16 avril. Seule l’année est proposée. Les deux arbres concordent sur le décès.',
    refs:[['R. Schoemann · Marc TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&p=marc'],['Connexions · Marc Trénel', 'https://gw.geneanet.org/connexions?lang=en&n=trenel&oc=1&p=marc'],['Connexions · Régine Trénel', 'https://gw.geneanet.org/connexions?lang=en&n=trenel&p=regine']]},
  {...regine,key:'noemie-trenel',kind:'sibling',parents:trenel,sex:'F',given:'Noémie',surname:'TRENEL',birth:'28 JUL 1859',
    detail:'Connexions présente Noémie comme fille d’Isaac et Suzanne, entre Jacob et Marianne, et mentionne explicitement Régine.',
    caution:'La naissance à Metz reste à vérifier.',hold:'Un seul arbre repéré. Rechercher la naissance de Noémie à Metz le 28 juillet 1859 avant de la rattacher.',
    refs:[['Connexions · Noémie Trénel', 'https://gw.geneanet.org/connexions?lang=en&n=trenel&p=noemie'],['Connexions · Régine Trénel', 'https://gw.geneanet.org/connexions?lang=en&n=trenel&p=regine'],isaacTree]},
  {...isaac,key:'rachel-trenel',kind:'sibling',parents:metz,sex:'F',given:'Rachel',surname:'TRENEL',birth:'1804',death:'1894',
    detail:'Rachel et Isaac figurent dans les deux reconstitutions de la famille Trénel à Metz. Le prénom de la mère varie entre Fanny et Fratché.',
    caution:'Naissance le 1ᵉʳ ou le 18 juin et décès le 14 mars ou le 14 mai. Seules les années concordent.',
    refs:[['S. Gavand · Rachel TRENEL', 'https://gw.geneanet.org/sylviegavand?lang=fr&n=trenel&p=rachel'],['R. Schoemann · Rachel TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&oc=3&p=rachel'],isaacTree]},
  {...isaac,key:'hinnele-trenel',kind:'sibling',parents:metz,sex:'F',given:'Hinnelé',surname:'TRENEL',birth:'18 AUG 1799',death:'26 OCT 1870',
    detail:'La fiche de Hinnelé à Metz cite Isaac parmi ses frères et donne Fratche Ennery pour mère.',
    caution:'Vérifier sur les registres de Metz les variantes Ennery et Dennery et les prénoms de Jacob.',
    refs:[['R. Schoemann · Hinnelé TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&p=hinnele'],['R. Schoemann · Fratche ENNERY', 'https://gw.geneanet.org/rschoemann?lang=en&n=ennery&p=fratche'],['R. Schoemann · Isaac Léon TRENEL', 'https://gw.geneanet.org/rschoemann?lang=en&n=trenel&p=isaac+leon']]},
  {target:'197',name:'Abraham WEILL',key:'francoise-weil',kind:'sibling',parents:[['204','Benjamin WEILL'],['205','Sabine Ghina GROSS']],
    sex:'F',given:'Françoise Fradel',surname:'WEIL',birth:'22 JAN 1826',death:'26 MAR 1871',
    detail:'Françoise, couturière née à Wolfisheim, épouse Simon Kraemer en 1847. Son frère Abraham est rattaché à Benjamin Weil et Sabine Gross.',
    caution:'Un seul arbre. Vérifier l’acte de naissance de Françoise. Le mois du décès d’Abraham diffère entre les deux arbres.',
    refs:[['S. Gavand · Françoise Fradel WEIL', 'https://gw.geneanet.org/sylviegavand?lang=en&n=weil&p=francoise+fradel'],['S. Gavand · Abraham WEIL', 'https://gw.geneanet.org/sylviegavand?lang=en&n=weil&p=abraham']]},
  {...selma,key:'adolphe-reinherz',kind:'parent',sex:'M',given:'Adolphe',surname:'REINHERZ',
    detail:'Les deux arbres donnent Adolphe comme père de Selma, épouse de Bernard Weil et mère d’André et Simone.',
    caution:'La forme longue Adolphe Abel Gregorivitch est à contrôler sur le mariage de Selma à Paris le 22 mai 1905.',refs:selmaRefs},
  {...selma,key:'hermine-sternberg',kind:'parent',sex:'F',given:'Hermine Salomonovna',surname:'STERNBERG',
    detail:'Les deux arbres citent Hermine comme mère de Selma. La biographie d’André Weil décrit sa grand-mère maternelle Hermine, pianiste.',
    caution:'Vérifier le patronyme et sa translittération sur l’acte de mariage parisien de 1905.',refs:selmaRefs},
  {...selma,key:'selma-naissance',kind:'date',field:'birthDateRaw',from:'',to:'1879',
    detail:'L’année de naissance de Selma, aussi appelée Saloméa, concorde entre la biographie de son fils André et les deux arbres.',
    caution:'Le 1ᵉʳ janvier n’est pas confirmé. Seule l’année est proposée.',refs:selmaRefs},
  {...selma,key:'selma-deces',kind:'date',field:'deathDateRaw',from:'',to:'1965',
    detail:'Pierfit et la biographie d’André Weil situent le décès de sa mère Selma Reinherz en 1965.',
    caution:'Jour et mois à vérifier sur l’acte.',refs:[selmaRefs[0],university]},
  {...selma,key:'julie-reinherz',kind:'sibling',parents:reinherz,sex:'F',given:'Julie',surname:'REINHERZ',birth:'18 JUL 1873',
    detail:'Julie, née à Rostov-sur-le-Don, figure avec Selma parmi les enfants d’Adolphe et Hermine.',
    caution:'Un seul arbre décrit cette fratrie. La date de décès n’est pas renseignée.',
    refs:[['S. Gavand · Julie REINHERZ', 'https://gw.geneanet.org/sylviegavand?lang=en&n=reinherz&p=julie'],adolpheRefs[0],hermineRefs[0]]},
  {...selma,key:'therese-reinherz',kind:'sibling',parents:reinherz,sex:'F',given:'Thérèse Jenny',surname:'REINHERZ',birth:'1882',
    detail:'Les fiches des deux parents donnent une troisième fille, Thérèse Jenny, née en 1882.',
    caution:'Les deux fiches viennent du même arbre. Vérifier la filiation sur un document familial ou un acte.',
    refs:[adolpheRefs[0],hermineRefs[0]]},
  {target:reinherz[1][0],name:reinherz[1][1],key:'salomon-sternberg',kind:'parent',sex:'M',given:'Salomon',surname:'STERNBERG',
    detail:'Les deux arbres donnent Salomon comme père d’Hermine, épouse d’Adolphe Reinherz.',
    caution:'Retrouver l’acte de naissance d’Hermine pour confirmer les prénoms.',refs:hermineRefs},
  {target:reinherz[1][0],name:reinherz[1][1],key:'antonie-barasch',kind:'parent',sex:'F',given:'Antonie',surname:'BARASCH',
    detail:'Les deux arbres désignent Antonie Barasch comme mère d’Hermine et grand-mère de Selma.',
    caution:'Vérifier le nom de naissance sur un acte avant de considérer la filiation comme établie.',refs:hermineRefs},
  {target:reinherz[0][0],name:reinherz[0][1],key:'grigori-reinherz',kind:'parent',sex:'M',given:'Grigori Guershon',surname:'REINHERZ',
    detail:'Le père d’Adolphe apparaît sous les formes Grigori Guershon et Gurshon dit Grisha.',
    caution:'L’ordre des prénoms et leur transcription diffèrent. Comparer les pièces familiales.',refs:adolpheRefs},
  {target:reinherz[0][0],name:reinherz[0][1],key:'judith-katz',kind:'parent',sex:'F',given:'Judith',surname:'KATZ',
    detail:'S. Gavand donne Judith Katz comme mère d’Adolphe. Pierfit laisse cette case vide.',
    caution:'La mère d’Adolphe reste à identifier.',hold:'Attendre une seconde source nominative ou un acte avant tout rattachement.',refs:adolpheRefs},
  {...bernard,key:'bernard-naissance',kind:'date',field:'birthDateRaw',from:'1872',to:'7 APR 1872',
    detail:'Les deux arbres donnent le 7 avril à Strasbourg, les parents Abraham et Eugénie Lévy et le mariage avec Selma Reinherz.',caution:spelling,refs:bernardRefs},
  {...bernard,key:'bernard-deces',kind:'date',field:'deathDateRaw',from:'',to:'1955',
    detail:'Le décès du médecin Bernard Weil à Paris en 1955 concorde avec la biographie de son fils.',
    caution:'Seule l’année est commune aux trois références.',refs:bernardRefs},
  {...bernard,key:'famille-weil-photo',kind:'archive',title:'La famille Weil en Mayenne',
    image:'https://upload.wikimedia.org/wikipedia/commons/1/12/SimoneWeil_(1916).jpg',
    detail:'Photographie familiale conservée sur Wikimedia Commons. Le lien vers la notice accompagne la photo.',
    caution:'La date de prise de vue et l’ordre des personnes sur le cliché restent à confirmer.',
    refs:[['Wikimedia Commons · Auteur inconnu · Domaine public','https://commons.wikimedia.org/wiki/File:SimoneWeil_(1916).jpg'],family]},
  {...simone,key:'simone-naissance',kind:'date',field:'birthDateRaw',from:'1909',to:'3 FEB 1909',
    detail:'La BnF situe la naissance de Simone Weil à Paris le 3 février 1909. Les parents et le frère concordent.',caution:spelling,refs:simoneRefs},
  {...simone,key:'simone-deces',kind:'date',field:'deathDateRaw',from:'1943',to:'24 AUG 1943',
    detail:'La BnF et les données familiales concordent sur le décès de Simone Weil à Ashford en Angleterre.',caution:spelling,refs:simoneRefs},
  {...simone,key:'simone-notice',kind:'archive',title:'Simone Weil, philosophe · Notice de la BnF',
    detail:'La notice permet de consulter son parcours et ses œuvres. La biographie de son frère identifie le couple Bernard Weil et Selma Reinherz.',
    caution:spelling,refs:simoneRefs},
  {...andre,key:'andre-naissance',kind:'date',field:'birthDateRaw',from:'6 JUN 1900',to:'6 MAY 1906',
    detail:'La BnF et St Andrews indiquent le 6 mai 1906 à Paris. Les parents, la sœur et le décès du 6 août 1998 à Princeton concordent.',
    caution:'Cette correction remplace une date complète. Comparer le 6 juin 1900 à l’acte de naissance de Paris 10ᵉ avant validation.',refs:andreRefs},
  {...andre,key:'andre-notice',kind:'archive',title:'André Weil, mathématicien · Biographie de St Andrews',
    detail:'La biographie décrit la famille, les études et la carrière du mathématicien. La correction de sa naissance fait l’objet d’une proposition distincte.',
    caution:spelling,refs:[university, family, andreRefs[0]]},
  {...kinigunde,key:'david-weill',kind:'parent',sex:'M',given:'David',surname:'WEILL',
    detail:kinMatch+' Le père indiqué est David Weill, commerçant.',caution:kinWarning,refs:[kinRefs[0],['arielc1 · David WEILL', 'https://gw.geneanet.org/arielc1?lang=es&n=weill&p=david'],kinRefs[2]]},
  {...kinigunde,key:'sophie-dreyfus',kind:'parent',sex:'F',given:'Sophie',surname:'DREYFUS',
    detail:kinMatch+' La mère indiquée est Sophie Dreyfus.',caution:kinWarning,refs:[kinRefs[0],['arielc1 · Sophie DREYFUS', 'https://gw.geneanet.org/arielc1?lang=es&n=dreyfus&oc=2&p=sophie'],kinRefs[2]]},
  {...kinigunde,key:'kinigunde-deces',kind:'date',field:'deathDateRaw',from:'',to:'30 MAR 1874',
    detail:kinMatch,caution:'Vérifier le décès à Paris 3ᵉ le 30 mars 1874. Les trois fiches viennent du même arbre.',refs:kinRefs},
  {...benjamin,key:'emmanuel-nathan',kind:'parent',sex:'M',given:'Emmanuel',surname:'NATHAN',
    detail:nathanMatch+' Emmanuel est également appelé Ménachem Ariel.',caution:nathanWarning,refs:nathanRefs},
  {...benjamin,key:'madeleine-proops',kind:'parent',sex:'F',given:'Madeleine',surname:'PROOPS',
    detail:nathanMatch+' Madeleine Proops est indiquée comme mère de Benjamin.',caution:nathanWarning,refs:nathanRefs},
  {...benjamin,key:'charles-nathan',kind:'sibling',parents:nathan,sex:'M',given:'Charles',surname:'NATHAN',birth:'29 MAR 1842',death:'26 JUL 1914',
    detail:'Charles, né à Strasbourg et mort à Paris, apparaît parmi les enfants d’Emmanuel Nathan et de Madeleine Proops.',
    caution:nathanWarning,refs:[['arielc1 · Charles NATHAN', 'https://gw.geneanet.org/arielc1?lang=en&n=nathan&oc=4&p=charles'],...nathanRefs]},
  {...marthe,key:'joseph-lajeunesse',kind:'parent',sex:'M',given:'Joseph',surname:'LAJEUNESSE',
    detail:martheMatch+' Le père indiqué est Joseph Lajeunesse.',caution:martheWarning,refs:[...martheRefs,['S. Gavand · Robert WEILL', 'https://gw.geneanet.org/sylviegavand?lang=en&n=weill&oc=2&p=robert']]},
  {...marthe,key:'henriette-levy',kind:'parent',sex:'F',given:'Henriette',surname:'LEVY',
    detail:martheMatch+' La mère indiquée est Henriette Levy.',caution:martheWarning,refs:martheRefs},
  {...marthe,key:'jules-lajeunesse',kind:'sibling',parents:jeunesse,sex:'M',given:'Jules',surname:'LAJEUNESSE',birth:'4 JUN 1876',death:'28 MAY 1920',
    detail:'Les fiches de Joseph et Henriette citent Jules, né à Reims, dans la fratrie de Marthe.',caution:martheWarning,refs:[['S. Gavand · Jules LAJEUNESSE', 'https://gw.geneanet.org/sylviegavand?lang=en&n=lajeunesse&p=jules'],...martheRefs]},
  {...marthe,key:'lucien-lajeunesse',kind:'sibling',parents:jeunesse,sex:'M',given:'Lucien',surname:'LAJEUNESSE',birth:'17 FEB 1871',
    detail:'Lucien, né à Reims, est indiqué comme fils du même couple que Marthe. La date de son décès reste à trouver.',
    caution:martheWarning,refs:[['S. Gavand · Lucien LAJEUNESSE', 'https://gw.geneanet.org/sylviegavand?lang=en&n=lajeunesse&p=lucien'],...martheRefs]},
  {target:'234',name:'Suzy WEILL',key:'suzy-deces',kind:'date',field:'deathDateRaw',from:'',to:'22 MAR 2006',
    detail:'Suzanne Weill, fille de Marthe et Isidore dans l’arbre de S. Gavand, est née le 5 mars 1898 à Paris 10ᵉ. L’index donne un décès à Grasse à 108 ans, acte 216.',
    caution:'Confirmer que Suzy est le prénom usuel de Suzanne. Le prénom de la fiche ne change pas.',
    refs:[['Index des décès · Grasse, acte 216','https://www.acte-deces.fr/recherche-deces-famille-weill'],['S. Gavand · Suzanne WEILL', 'https://gw.geneanet.org/sylviegavand?lang=en&n=weill&p=suzanne'],martheTree]},
  {target:'130',name:'Marie-Thérèse HOUDET',key:'marie-therese-houdet',kind:'date',field:'deathDateRaw',from:'2015',to:'10 JAN 2015',
    detail:'Naissance le 11 mars 1911 à Nassandres. L’index situe son décès à La Colle-sur-Loup à 103 ans, acte 5.',
    caution:'Relevé de décès. L’acte original reste à consulter.',refs:[houdet]},
  {target:'132',name:'Lucien Joseph Marcel HOUDET',key:'lucien-houdet',kind:'date',field:'deathDateRaw',from:'1995',to:'3 APR 1995',
    detail:'Les trois prénoms et la naissance du 30 mai 1913 à Saint-Aquilin-de-Pacy concordent. Décès enregistré à Mantes-la-Jolie, acte 162.',
    caution:'La fiche mentionne Buchelay. Seule la date est proposée. Vérifier le lieu du décès et le domicile sur l’acte.',
    refs:[houdet,['Index de Mantes-la-Jolie · 1995','https://www.acte-deces.fr/acte-de-deces-mantes-la-jolie-1995']]},
  {target:'133',name:'Jeanine HOUDET',key:'jeanine-houdet',kind:'date',field:'deathDateRaw',from:'2019',to:'2 FEB 2019',
    detail:'La naissance du 25 février 1929 à Saint-Aquilin-de-Pacy et l’année du décès concordent. Décès aux Mureaux, acte 53.',
    caution:'L’index donne Janine Lucienne Emilienne. Vérifier la variante Jeanine sur l’acte. Le prénom reste inchangé.',
    refs:[houdet,['Index des Mureaux · 2019','https://www.acte-deces.fr/acte-de-deces-les-mureaux-2019']]},
];
