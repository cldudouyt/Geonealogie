import type { Proposal } from './research-catalog';
type Ref = Proposal['refs'][number];

const marcel: Ref = ['AD 27 · Bernay · naissance n° 170 · 8 Mi 5178, vue 201',
  'https://archives.eure.fr/ark:/26335/96h5xvz7dpnl/02f20dd3-c21c-49e0-8ad3-c779b0901147'];
const roger: Ref = ['AD 27 · Bernay · naissance n° 115 · 8 Mi 5178, vue 346',
  'https://archives.eure.fr/ark:/26335/96h5xvz7dpnl/ce772236-df91-4341-b91a-c0308b7276c9'];
const jean: Ref = ['AD 27 · Bernay · naissance n° 140 · 2 E 6547, vue 41',
  'https://archives.eure.fr/ark:/26335/0br1sw2vdj3h/9ebcc92e-56d0-4dca-ba21-ae7c5f8522b1'];
const fernandT: Ref = ['AD 27 · Bernay · table décennale des naissances · 8 Mi 390, vue 300',
  'https://archives.eure.fr/ark:/26335/476tfg1mjnhz/bfb5eff5-b67b-442a-ba65-cc8397e79ece'];
const fernandA: Ref = ['AD 27 · Bernay · table annuelle des naissances de 1870 · 8 Mi 5175, vue 50',
  'https://archives.eure.fr/ark:/26335/xm91r6stwf5g/07d2b9c1-62f8-4039-9d88-529724cbbea2'];
const fernand: Ref = ['AD 27 · Bernay · naissance n° 143 · 8 Mi 5175, vue 40',
  'https://archives.eure.fr/ark:/26335/xm91r6stwf5g/b0db4a9f-ddbc-4b6b-a01e-4fd765e6f9cf'];
const fernandSuit: Ref = ['AD 27 · Bernay · suite de l’acte n° 143 · 8 Mi 5175, vue 41',
  'https://archives.eure.fr/ark:/26335/xm91r6stwf5g/7b2cd4f7-ccb2-4d3e-a3fa-988188631999'];

const insee=(year:number, where:string):Ref=>['Insee · deces-'+year+'.txt · '+where,
  'https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees'];
const promesse: Ref = ['AD 27 · Bernay · publications de mariage nos 8 et 9 · 8 Mi 5185, vue 369',
  'https://archives.eure.fr/ark:/26335/q85jtw6hcldv/9436a503-d420-4420-b53a-37b12fda44bf'];
const canac: Ref = ['AD 27 · Bernay · publications de mariage nos 106 et 108 · 8 Mi 5185, vue 352',
  'https://archives.eure.fr/ark:/26335/q85jtw6hcldv/13d41429-379c-4eff-be98-9484eff1e992'];
const fernande: Ref = ['AD 27 · Bernay · naissance n° 211 · 8 Mi 5175, vue 529',
  'https://archives.eure.fr/ark:/26335/xm91r6stwf5g/04b43526-534c-4a3f-9626-316b68384d34'];

const union: Ref = ['AD 27 · Bernay · mariage n° 56 · 8 Mi 443, vue 102',
  'https://archives.eure.fr/ark:/26335/z8xbj2vgpmkc/a63e6e81-7e89-4691-9487-9e7a93f18ec8'];
const unionT: Ref = ['AD 27 · Bernay · table des mariages de 1854 · 8 Mi 443, vue 103',
  'https://archives.eure.fr/ark:/26335/z8xbj2vgpmkc/d4c075aa-f73a-47de-995e-f3eb61c28658'];
const henry: Ref = ['AD 27 · Bernay · naissance n° 113 · 8 Mi 431, vue 370',
  'https://archives.eure.fr/ark:/26335/v3hx1gjd7lck/12e76fc1-c650-48e1-bfb7-2cf483674881'];
const henryT: Ref = ['AD 27 · Bernay · table décennale des naissances · 8 Mi 389, vue 274',
  'https://archives.eure.fr/ark:/26335/lzq6gp2jn394/b53d5bc0-0543-410a-9849-b847707d7da3'];

const gabriel={target:'79',name:'Gabriel FROMAGE'};
const noces={
  locator:'Bernay · mariage n° 56, en bas à gauche puis en haut à droite · 6 décembre 1854',
  refs:[union,unionT],
  detail:'Gabriel Fromage, tailleur d’habits, épouse Prudence Rose Émilie Bonnegent le mercredi 6 décembre à 17 h. Le 22 novembre est la date du contrat passé devant Me Simon, notaire à Bernay. Les bans ont été publiés les 26 novembre et 3 décembre. Henry Fromage, ferblantier de 26 ans, est témoin et frère de l’époux.',
  caution:'Le 22 novembre figure actuellement comme date de mariage. Le contrat et la cérémonie sont deux événements distincts. La correction de date et les deux pièces jointes aux fiches se valident séparément.',
};
const pere={
  target:'90',name:'Fernand FROMAGE',locator:'Bernay · 1er octobre 1870, n° 143, en bas à droite puis en haut à gauche',
  refs:[fernand,fernandSuit,fernandA,fernandT,promesse,union,marcel,roger,jean],
  detail:'Gabriel Fromage, tailleur d’habits de 45 ans, déclare son fils Fernand, né le 28 septembre 1870 à 23 h 30 rue du Commerce. La mère est nommée Bonnegent. Les âges de Fernand dans les actes de Marcel, Roger et Jean, respectivement 28, 30 et 34 ans, concordent avec cette naissance.',
  caution:'Le 1er octobre est la déclaration. L’année 1878 de l’arbre est incompatible avec les trois âges. Les bans de 1898 donnent Mélanie Rose Bonnegent, le mariage de 1854 donne Prudence Rose Émilie Bonnegent. Cette différence reste à élucider. Aucun lien parental ne change.',
};
function fils(key:string,target:string,name:string,full:string,from:string,to:string,death:string,
  locator:string,detail:string,act:Ref,record:Ref,extra=''):Proposal[] {
  const common={target,name,locator,detail,refs:[act,record],
    caution:[extra,'La mention marginale et le fichier de l’Insee concordent. La copie de l’acte de décès reste à obtenir.'].filter(Boolean).join(' ')};
  return [
    {...common,key,kind:'archive',civilEvent:'Naissance',title:'Naissance de '+full+' Fromage à Bernay'},
    {...common,key:key+'-date',kind:'date',field:'birthDateRaw',from,to},
    {...common,key:key+'-lieu',kind:'place',from:'',fromFull:'',to:'Bernay',toFull:'Bernay, Eure, Normandie, France'},
    {...common,key:key+'-deces',kind:'date',field:'deathDateRaw',from:'',to:death},
  ];
}

const lettre:Ref=['Témoignage familial · Charles Dudouyt, p. 1',
  'https://sculpture1940.com/wp-content/uploads/2020/08/Ch.-DUDOUYT_01-Biographie-2.pdf#page=1'];
const fonds:Ref=['Bibliothèque des Arts décoratifs · fonds DUDO 1 à 30',
  'https://collections.madparis.fr/en/document/collections/652fac4d367c571c410a745f'];
const fratrie={
  title:'Les enfants de Charles et Jeanne dans un récit familial',
  detail:'Un petit-enfant de Charles Dudouyt évoque les naissances de Rosine en avril 1909, de Geneviève en 1911 et de Jacques, son père, en 1913. Ces trois repères concordent avec les fiches des enfants du couple.',
  locator:'Première page du récit, après le passage sur la rencontre des parents',refs:[lettre,fonds],
  caution:'Les prénoms sont ceux du récit. Celui-ci ne donne ni les jours de naissance ni une liste exhaustive des enfants.',
};
const shd=(letter:string,page:number,cote:number):Ref=>['Service historique de la Défense · GR 16 P '+cote+' · page '+page,
  'https://www.museedelaresistanceenligne.org/musee/doc/pdf/ressource_source/SHDGR_16P_'+letter+'.pdf#page='+page];
const leyze:Ref=['Le Leyzou · récit illustré du 8 mars 2024',
  'https://journal-savignacsurleyze.blogspot.com/2024/03/la-vie-de-maurice-pierre-rabatel-dit.html'];
const rabatel={target:'473',name:'Maurice Pierre (Minou) (Loup Gris) RABATEL LARSEN'};
const panissou={
  title:'Maurice Rabatel et Caridad del Río à Savignac-sur-Leyze',
  locator:'Le Leyzou · ferme de Panissou et photographie de Fumel en 1936',
  detail:'Ce récit local relie Maurice Pierre Rabatel aux noms de Jean Forestier et Pierre Larsen. Il évoque Lucette Goubert puis la vie de Maurice avec Caridad del Río à la ferme de Panissou dans les années 1930.',
  caution:'Le récit documente une vie commune. Il ne prouve aucun mariage civil. Les illustrations restent sur le site d’origine et les visages ne sont pas attribués ici.',refs:[leyze],
};
const ordre:Ref=['Barreau de Paris · Lucienne Scheid-Levillion',
  'https://memoire.avocatparis.org/39-45/guerre-39-45/combattants/details/99-s/479-scheid-levillion-lucienne-1911-1991'];
const andre={
  target:'744',name:'André HAAS',locator:'Répertoire GR 16 P 282490 et index de Paris 7e',
  refs:[shd('H',1,282490),insee(1985,'Paris 7e (75107), acte n° 873'),ordre],
  detail:'Le répertoire et l’Insee donnent les trois prénoms André Théodore Philippe et la naissance du 21 février 1908 à Paris 14e. Le fichier des décès indique le 6 décembre 1985 à Paris 7e. Le Barreau de Paris relate le mariage de l’avocat André Haas avec Lucienne Scheid en 1939.',
  caution:'Le répertoire donne une cote. Pour relier définitivement les trois prénoms au conjoint de Lucienne, comparer le mariage et l’acte de décès.',
};

export const nameResearch:Proposal[]=[
  {...gabriel,...noces,key:'gabriel-prudence-1854',kind:'archive',civilEvent:'Mariage',title:'Mariage de Gabriel Fromage et Prudence Bonnegent'},
  {...noces,target:'80',name:'Prudence Rose Emilie BONNEGENT',key:'prudence-gabriel-1854',kind:'archive',civilEvent:'Mariage',title:'Mariage de Prudence Bonnegent et Gabriel Fromage',
    detail:noces.detail+' La mariée est née le 6 avril 1832 à Bernay. Son père Henri Jean est déjà décédé et sa mère Christine Cécile est présente.'},
  {...gabriel,...noces,key:'date-gabriel-prudence',kind:'date',field:'marriageDateRaw',spouse:'80',familyId:'1021',
    place:'Bernay, Eure',from:'22 NOV 1854',to:'6 DEC 1854'},
  {...gabriel,key:'henry-fromage',kind:'sibling',given:'Henry',surname:'FROMAGE',sex:'M',birth:'26 JUL 1828',
    parents:[['86','Gabriel Constant FROMAGE'],['87','Madeleine DRAGIN']],
    locator:'Bernay · naissance n° 113 en bas à gauche et mariage n° 56 à droite, parmi les témoins',
    detail:'Le 27 juillet 1828, Gabriel Constant Fromage, maçon, déclare Henry, né la veille à 11 h de Madeleine Dragin. En 1854, Henry a 26 ans et signe comme frère de Gabriel. Les actes concordent sur les parents et l’âge.',
    caution:'Le 27 juillet dans la table est la date de déclaration. Le prénom s’écrit Henry dans la marge et Henri dans le texte.',
    refs:[henry,henryT,union]},

  {...pere,kind:'archive',key:'fernand-fromage-1870',civilEvent:'Naissance',title:'Naissance de Fernand Fromage'},
  {...pere,kind:'date',key:'fernand-fromage-1870-date',field:'birthDateRaw',from:'1878',to:'28 SEP 1870'},
  ...fils('marcel-fromage-1898','92','Marcel FROMAGE','Marcel Démosthènes','1899','3 DEC 1898','18 MAY 1978',
    'Bernay · 3 décembre 1898, n° 170, en bas à droite',
    'Marcel Démosthènes naît à 10 h rue des Charrettes, fils de Fernand Fromage, ébéniste de 28 ans, et de Marie Alice Ochin, couturière de 21 ans. La marge mentionne un mariage en 1931 et un décès à Paris 13e le 18 mai 1978.',
    marcel,insee(1978,'Paris 13e (75113), acte n° 1359'),'Le registre porte 1898, un an avant la date de la fiche.'),
  ...fils('roger-fromage-1901','93','Roger FROMAGE','Roger Charles','','29 JUL 1901','24 FEB 1977',
    'Bernay · 30 juillet 1901, n° 115, en haut à droite',
    'Roger Charles naît la veille de la déclaration, à 3 h 30, au 12 rue des Charrettes. Fernand Fromage, ébéniste, a 30 ans et Marie Alice Ochin, couturière, 24 ans. La marge indique un divorce et un décès à Paris 9e le 24 février 1977.',
    roger,insee(1977,'Paris 9e (75109), acte n° 93')),
  ...fils('jean-fromage-1905','94','Jean FROMAGE','Jean Maurice','','20 SEP 1905','19 MAY 1976',
    'Bernay · 21 septembre 1905, n° 140, en haut à droite',
    'Jean Maurice naît la veille à 4 h au 12 rue des Charrettes. Son père Fernand Fromage, ébéniste, a 34 ans et sa mère, née Ochin, 28 ans. La marge indique un mariage à Bernay en 1935 et le décès aux Lilas le 19 mai 1976.',
    jean,insee(1976,'Les Lilas (93045), acte n° 81'),'La mère est appelée Marie Aline dans cet acte et Marie Alice dans les deux autres. Même père, même adresse que Roger et âges compatibles.'),
  {key:'ochin-trois-naissances',target:'91',name:'Alice OCHIN',kind:'archive',title:'Alice Ochin dans les naissances de ses trois fils',
    locator:'Bernay · n° 170 de 1898, n° 115 de 1901 et n° 140 de 1905',refs:[marcel,roger,jean],
    detail:'Les actes de Marcel et Roger citent Marie Alice Ochin, couturière, épouse de Fernand Fromage. Les âges successifs de 21, 24 et 28 ans orientent vers une naissance en 1876 ou 1877.',
    caution:'Le troisième acte porte Marie Aline. Retrouver la naissance ou le mariage avant de remplacer le prénom usuel.'},
  {key:'publications-fromage-ochin',target:'91',name:'Alice OCHIN',kind:'archive',title:'Deux publications de mariage de Fernand Fromage et Marie Alice Ochin',
    locator:'Bernay · 16 et 23 janvier 1898, en bas à gauche puis en haut à droite',refs:[promesse,marcel,roger],
    detail:'Fernand, ébéniste rue des Charrettes à Bernay, est fils de feu Gabriel Fromage et de Mélanie Rose Bonnegent. Marie Alice, couturière, habite chez ses parents au 88 boulevard Barbès à Paris. Les noms, les métiers et la rue correspondent aux naissances de Marcel et Roger.',
    caution:'Il s’agit des bans. Aucune des deux dates ne doit être saisie comme date de mariage. Chercher la célébration à Paris 18e après le 23 janvier. Vérifier également les prénoms de Mme Bonnegent.'},
  {key:'demosthenes-ochin',target:'91',name:'Alice OCHIN',kind:'parent',sex:'M',given:'Démosthènes Augustin',surname:'OCHIN',
    locator:'Bernay · publications nos 8 et 9 de janvier 1898',refs:[promesse,marcel,roger],
    detail:'Les deux publications donnent Démosthènes Augustin Ochin, employé de commerce, pour père de Marie Alice, future épouse de Fernand Fromage. Le premier prénom réapparaît chez son petit-fils Marcel Démosthènes.',
    caution:'Les deux publications relèvent de la même procédure. Spartacus Pierre Ochin est l’oncle maternel de Marcel. Le nom de famille de Marguerite, mère d’Alice, reste à contrôler sur l’acte de mariage.'},
  {key:'ochin-oncle',target:'91',name:'Alice OCHIN',kind:'archive',title:'L’oncle de Marcel et la branche Ochin–Canac',
    locator:'Bernay · témoins de la naissance de Marcel en 1898 et publications de juillet 1897',refs:[canac,marcel,fernande,promesse],
    detail:'Spartacus Pierre Ochin, ébéniste de 45 ans, et Abel Canac, tailleur d’habits, sont témoins chez Marcel. En 1897 les bans associent Abel et Fernande Marie Ochin, fille de Spartacus Pierre, ébéniste. Dans la naissance de Fernande à Bernay en août 1878, ce dernier avait 25 ans.',
    caution:'Spartacus est désigné comme oncle maternel de Marcel. Le degré de parenté exact avec Alice reste à établir. Ne pas ajouter Fernande comme sœur d’Alice.'},
  {key:'rosine-recit',target:'60',name:'Rosine Jeanne DUDOUYT',kind:'archive',...fratrie},
  {key:'genevieve-recit',target:'61',name:'Geneviève Jeanne Clotilde DUDOUYT',kind:'archive',...fratrie},
  {key:'jacques-recit',target:'677',name:'Charles Jacques DUDOUYT',kind:'archive',...fratrie,
    title:'Jacques et ses deux sœurs dans le récit familial',detail:fratrie.detail+' La famille utilise le prénom Jacques, deuxième prénom de la fiche.'},
  {key:'jacques-1935',target:'677',name:'Charles Jacques DUDOUYT',kind:'archive',title:'Jacques Charles Dudouyt · notice de 1935',
    locator:'Archives nationales · 19940440/355 · dossier 30193',
    detail:'Le répertoire donne Jacques Charles Dudouyt, en 1935. Les prénoms sont inversés par rapport à la fiche. Le récit familial emploie Jacques.',
    caution:'Aucune naissance ni motif ne figure dans cette notice. Elle ne permet aucune conclusion sur la personne ou la nature de la démarche.',
    hold:'Comparer une date de naissance ou une adresse issue du dossier avec une pièce familiale avant attribution.',
    refs:[['Archives nationales · notice individuelle','https://www.siv.archives-nationales.culture.gouv.fr/siv/UD/FRAN_IR_059319/fichier_d_30456'],
      ['Archives nationales · extrait PDF','https://www.siv.archives-nationales.culture.gouv.fr/siv/rechercheconsultation/consultation/ir/pdfUD.action?irId=FRAN_IR_059319&udId=fichier_d_30456'],lettre]},
  {key:'rabatel-leyze',kind:'archive',...rabatel,...panissou},
  {key:'caridad-leyze',kind:'archive',target:'66',name:'Caridad Eustacia María DEL RIO HERNANDEZ',...panissou},
  {key:'rabatel-ellrich',kind:'archive',...rabatel,title:'Déportation de Maurice Pierre Rabatel · matricule 76966',
    locator:'GR 16 P 496388 · arrêté du 24 février 1998 · notice de l’association Buchenwald-Dora',
    detail:'Le répertoire du SHD donne le 23 décembre 1901 à Saint-Romain-en-Gal. L’arrêté retient le 23 décembre et un décès le 30 octobre 1944 à Ellrich. L’association retrace le parcours de Pantin à Buchenwald puis Dora et indique le 22 décembre 1901 et le 28 octobre 1944 à Ellrich.',
    caution:'Le lieu indiqué par les deux sources diffère aussi d’Ettersburg dans la fiche. Contrôler la naissance et le jugement déclaratif de décès. Cette proposition conserve les divergences sans changer la fiche.',
    refs:[shd('R',3,496388),['Journal officiel · arrêté du 24 février 1998','https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000756043'],
      ['Association française Buchenwald-Dora · matricule 76966','https://asso-buchenwald-dora.com/rabatel-maurice-klb-76966/'],leyze]},
  {...andre,kind:'archive',key:'haas-dossier',title:'André Théodore Philippe Haas · répertoire du SHD'},
  {...andre,kind:'date',key:'haas-deces-1985',field:'deathDateRaw',from:'',to:'6 DEC 1985',
    hold:'Vérifier les autres prénoms du mari de Lucienne sur une pièce d’état civil.'},
  {key:'emile-haas',target:'744',name:'André HAAS',kind:'parent',sex:'M',given:'Émile',surname:'HAAS',refs:[ordre,shd('H',1,282490)],
    locator:'Barreau de Paris · mariage en 1939 et exode en 1940',detail:'La notice de Lucienne Scheid mentionne son mariage avec André Haas puis son refuge en 1940 dans une maison louée par son beau-père, le docteur Émile Haas.',
    caution:'Le lien est indirect. Le répertoire militaire ne précise pas la filiation.',
    hold:'Confirmer le père sur la naissance du 21 février 1908 à Paris 14e ou le mariage du 27 juillet 1939.'},
  {key:'marc-haguenau-gr16',target:'774',name:'Marc HAGUENAU',kind:'archive',title:'Marc Haguenau et la Sixième',
    locator:'Service historique de la Défense · GR 16 P 283407',
    detail:'Le répertoire identifie Marc Haguenau, né le 23 novembre 1904 à Paris 10e. Le musée retrace son rôle dans la Sixième, réseau clandestin des Éclaireurs israélites de France. Une compagnie du maquis de Vabre a porté son nom.',
    caution:'Le nom de la compagnie est un hommage. Le dossier militaire complet reste à consulter.',
    refs:[shd('H',19,283407),['Musée de la Résistance en ligne · Marc Haguenau','https://museedelaresistanceenligne.org/media11126-Marc-Haguenau'],
      ['Musée de la Résistance en ligne · la compagnie Marc Haguenau','https://museedelaresistanceenligne.org/media11289-La-compagnie-Marc-Haguenau']]},
  {key:'daniel-haguenau-vols',target:'755',name:'Daniel HAGUENAU',kind:'archive',title:'Daniel Haguenau et les vols de nuit',
    locator:'Anciens Aérodromes · notice biographique de Daniel Haguenau',
    detail:'Né le 24 octobre 1894, polytechnicien de la promotion 1913 et ingénieur des Ponts et Chaussées, il participe au développement des liaisons postales aériennes et des vols de nuit.',
    caution:'La notice indique le 14 juillet 1988, alors que le relevé Insee au nom d’Isaac Daniel et la fiche indiquent le 17. Conserver la date actuelle en attendant l’acte.',
    refs:[['Anciens Aérodromes · parcours professionnel','https://hangars.anciens-aerodromes.com/?p=2003'],insee(1988,'Paris 16e (75116), acte n° 903')]},
  {key:'jules-haguenauer-violon',target:'546',name:'Jules HAGUENAUER',kind:'archive',title:'Jules Haguenauer, violoniste à l’Opéra-Comique',
    locator:'Dictionnaire de l’orchestre · chercher Haguenauer',
    detail:'Le répertoire de l’orchestre mentionne un violoniste né à Strasbourg le 31 octobre 1855. La date de naissance, le lieu et l’instrument concordent.',
    caution:'Le répertoire indique le 24 février 1884, la fiche le 25. Vérifier si l’écart tient à la date de déclaration à Paris.',
    refs:[['Art lyrique · orchestre de l’Opéra-Comique','https://artlyrique.fr/dicos/Orchestre.html']]},
  {key:'jean-houdet-gr16',target:'131',name:'Jean Marie HOUDET',kind:'archive',title:'Jean Marie Houdet · deux communes de naissance',
    locator:'GR 16 P 296468 · répertoire H, p. 283',detail:'Les deux premiers prénoms et la date du 16 décembre 1926 correspondent. Le répertoire indique Pacy-sur-Eure et la table de l’état civil Saint-Aquilin-de-Pacy.',
    caution:'La présence d’une ligne dans le répertoire ne suffit pas à établir une homologation ou des faits de résistance.',
    hold:'Comparer les parents ou l’adresse dans le dossier avec la naissance de Saint-Aquilin-de-Pacy.',
    refs:[shd('H',283,296468),['AD 27 · Saint-Aquilin-de-Pacy · table des naissances','https://archives.eure.fr/ark:/26335/9tsgwm0j1q4n/67cd80bd-cda6-42a4-b36d-32c23ce301d7']]},
];
