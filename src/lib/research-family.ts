import type { Proposal } from './research-catalog';
type Ref = Proposal['refs'][number];

const madeleineN: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · naissance n° 3 · 8 Mi 5012, vue 628',
  'https://archives.eure.fr/ark:/26335/v39zrglw2hns/f4fff28d-7934-4e06-a4c6-770937feb582'];
const madeleineM: Ref = ['AD 27 · Saint-Aquilin-de-Pacy · suite des mentions de l’acte n° 3 · 8 Mi 5012, vue 633',
  'https://archives.eure.fr/ark:/26335/v39zrglw2hns/8d415f0c-f268-4daf-96a4-9975fc415ce5'];
const ledosM: Ref = ['AD 27 · Calleville · mariage n° 5 · 8 Mi 5272, vue 411',
  'https://archives.eure.fr/ark:/26335/52v9h63d4tfw/2d276a3b-81a0-4ece-b365-243210d98d67'];
const noemieN: Ref = ['AD 27 · Pont-Audemer · naissance n° 59 · 8 Mi 5445, vue 17',
  'https://archives.eure.fr/ark:/26335/w3q4xtzsjp9d/ab089d97-af7a-4433-8907-6833130b3c44'];
const noemieD: Ref = ['AD 27 · Pont-Audemer · décès n° 139 · 8 Mi 5445, vue 393',
  'https://archives.eure.fr/ark:/26335/w3q4xtzsjp9d/9f28851f-4934-4f40-a5b7-e11d4e01607f'];
const noemieTN: Ref = ['AD 27 · Pont-Audemer · table décennale des naissances · 8 Mi 3145, vue 189',
  'https://archives.eure.fr/ark:/26335/dn2xmrvpq1gc/98ac35b2-caab-4968-9a1e-9459d14d951c'];
const noemieTD: Ref = ['AD 27 · Pont-Audemer · table décennale des décès · 8 Mi 3145, vue 237',
  'https://archives.eure.fr/ark:/26335/dn2xmrvpq1gc/0cf5d1ea-b8b8-497e-a01e-d27885513ec5'];
const celinaN: Ref = ['AD 27 · Pont-Audemer · naissance n° 106 · 8 Mi 5442, vue 29',
  'https://archives.eure.fr/ark:/26335/tnkvxbmgzp03/5260690f-0142-4d97-b1c3-39b4b15e34e6'];
const leontineN: Ref = ['AD 27 · Pont-Audemer · naissance n° 109 · 8 Mi 5442, vue 255',
  'https://archives.eure.fr/ark:/26335/tnkvxbmgzp03/64e1f3a1-a776-4469-910b-a0f530e754fd'];
const leontineT: Ref = ['AD 27 · Pont-Audemer · table annuelle des naissances de 1876 · 8 Mi 5442, vue 258',
  'https://archives.eure.fr/ark:/26335/tnkvxbmgzp03/843fd468-d391-47eb-b07f-bf6cd8e3ba18'];
const leontineD: Ref = ['AD 27 · Pont-Audemer · décès n° 48 · 8 Mi 5442, vue 562',
  'https://archives.eure.fr/ark:/26335/tnkvxbmgzp03/53968c5e-f7e2-4784-a307-e01abc1e7ed3'];
const soeursTN: Ref = ['AD 27 · Pont-Audemer · table décennale des naissances · 8 Mi 3145, vue 104',
  'https://archives.eure.fr/ark:/26335/dn2xmrvpq1gc/ec66805f-31e6-4653-b9c9-0dea3f9ca639'];
const leontineTD: Ref = ['AD 27 · Pont-Audemer · table décennale des décès · 8 Mi 3145, vue 150',
  'https://archives.eure.fr/ark:/26335/dn2xmrvpq1gc/f02c905f-ccf7-4db7-9333-d68e1fc73d55'];

const insee: Ref = ['Insee · deces-1986.txt · Drancy (93029), acte n° 171',
  'https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees'];
const madeleine = {
  target:'150', name:'Madeleine LEDOS', refs:[madeleineN,madeleineM,ledosM,insee],
  locator:'Saint-Aquilin-de-Pacy · acte n° 3 en haut à droite, suite à la vue 633',
  detail:'Madeleine Isabelle naît le 1er mai 1899 à onze heures. Joseph Lédos, ouvrier mégissier, et Eugénie Émilie Rouland, ménagère, se sont mariés à Calleville le 7 mai 1887. La marge mentionne deux mariages à Paris 18e, avec Louis Morand en avril 1920 puis le 23 juin 1928. La suite indique un troisième mariage avec André Paul Lorry le 24 avril 1965 et le décès à Drancy le 6 avril 1986.',
  caution:'Le couple de parents et le mariage Morand permettent de distinguer cette naissance de celle recherchée à Fains en 1900. Les actes de mariage restent à consulter. Aucun conjoint n’est ajouté.',
};
const pont = 'Pont-Audemer';
function houdet(key:string, target:string, name:string, civilEvent:'Naissance'|'Décès', from:string,
    to:string, title:string, locator:string, detail:string, caution:string, refs:Ref[]):Proposal[] {
  const source = {target,name,locator,detail,caution,refs};
  const items: Proposal[] = [
    {...source,key,kind:'archive',civilEvent,title},
    {...source,key:key+'-date',kind:'date',field:civilEvent==='Naissance'?'birthDateRaw':'deathDateRaw',from,to},
  ];
  if (civilEvent==='Naissance') items.push({...source,key:key+'-lieu',kind:'place',from:'',fromFull:'',
    to:pont,toFull:pont+', Eure, Normandie, France'});
  return items;
}

const leonoreIndex:Ref = ['Archives nationales · index des dossiers de la Légion d’honneur',
  'https://www.data.gouv.fr/datasets/dossiers-individuels-de-la-legion-dhonneur-conserves-aux-archives-nationales-base-leonore'];
const leonore = (id:number,cote:string):Ref => ['Archives nationales · Léonore · '+cote,
  'https://www.leonore.archives-nationales.culture.gouv.fr/ui/notice/'+id];
const bosquet=leonore(45124,'LH//300, dossier 80');
const levy=leonore(234202,'19800035/552, dossier 63056');
const magistrature:Ref=['Annuaire rétrospectif de la magistrature · 1894',
  'https://annuaire-magistrature.fr/index.php?date=1894-01-01&dossier=annuaire&fichier=tableauAnnuaire'];
const familleLevy:Ref=['Geneanet · muriellise · Lucien Salomon David Lévy',
  'https://gw.geneanet.org/muriellise?lang=en&n=levy&p=lucien+salomon+david'];
function dossier(target:string,name:string,ref:Ref,detail:string, extra:Ref[]=[],hold?:string):Proposal {
  return {key:'leonore-'+target,kind:'archive',target,name,refs:[ref,leonoreIndex,...extra],hold,
    title:'Légion d’honneur · notice n° '+ref[1].split('/').pop(),locator:ref[0],detail,
    caution:'Seul l’index nominatif a été dépouillé. Rechercher la cote dans Léonore pour consulter les pièces et vérifier la filiation.'};
}

export const familyResearch:Proposal[] = [
  {...madeleine,key:'madeleine-ledos-1899',kind:'archive',civilEvent:'Naissance',
    title:'Madeleine Isabelle Lédos · naissance et trois mariages en marge'},
  {...madeleine,key:'madeleine-ledos-naissance',kind:'date',field:'birthDateRaw',from:'1900',to:'1 MAY 1899'},
  {...madeleine,key:'madeleine-ledos-lieu',kind:'place',from:'Fains',fromFull:'Fains,27120,Eure,Haute-Normandie,FRANCE,',
    to:'Saint-Aquilin-de-Pacy',toFull:'Saint-Aquilin-de-Pacy, Eure, Normandie, France'},
  {...madeleine,key:'madeleine-ledos-deces',kind:'date',field:'deathDateRaw',from:'',to:'6 APR 1986',
    refs:[madeleineM,insee,madeleineN],locator:'Vue 633 à gauche · quatrième mention de l’acte n° 3',
    detail:'La mention marginale et le fichier de l’Insee concordent sur le décès à Drancy le 6 avril 1986. L’index donne la même date et la même commune de naissance.',
    caution:'Demander l’acte de décès n° 171 à Drancy pour compléter la documentation.'},
  {key:'morand-mention-1920',kind:'archive',target:'151',name:'MORAND',refs:[madeleineN],
    title:'Louis Morand · mention du mariage à Paris en 1920',locator:'Vue 628 · page de droite, première mention en marge',
    detail:'Le mariage à Paris 18e en avril 1920 est inscrit en marge de la naissance de Madeleine Isabelle Lédos. On y lit Morand Louis.',
    caution:'La pièce documente le prénom du conjoint. Vérifier ses autres prénoms et ses parents dans le mariage avant de compléter la fiche.'},
  ...houdet('celina-houdet-1875','7149','Marie Jeanne Célina HOUDET','Naissance','1875','2 SEP 1875',
    'Marie Jeanne Célina · naissance le 2 septembre 1875','Pont-Audemer · acte n° 106 en bas à gauche',
    'Le 4 septembre, Jean Honoré Houdet, garçon boulanger, déclare que Rose Albertine Gaillard a accouché le 2 septembre à 21 h 30.',
    'L’âge du père dans cet acte diffère de celui calculé d’après sa naissance. Vérifier cet écart sans changer sa fiche.',[celinaN,soeursTN]),
  ...houdet('leontine-houdet-1876','7161','Marie Léontine Albertine HOUDET','Naissance','1876','27 NOV 1876',
    'Marie Léontine Albertine · naissance le 27 novembre 1876','Pont-Audemer · acte n° 109 en haut à droite',
    'Jean Honoré Houdet, garçon boulanger, déclare la naissance de sa fille le 27 novembre à 8 h 30. La mère, Albertine Constance Rose Gaillard, est journalière.',
    'La table annuelle reprend le 29 novembre, jour de la déclaration. Le décès de 1877 confirme la naissance le 27.',[leontineN,leontineT,leontineD]),
  ...houdet('leontine-houdet-1877','7161','Marie Léontine Albertine HOUDET','Décès','1877','6 APR 1877',
    'Marie Léontine Albertine · décès le 6 avril 1877','Pont-Audemer · acte n° 48 en bas à droite',
    'La fille de Jean Honoré Houdet et d’Albertine Constance Gaillard décède à trois heures du matin. L’acte rappelle sa naissance le 27 novembre 1876.',
    'Le père est qualifié de journalier dans ce registre. La naissance le désignait comme garçon boulanger.',[leontineD,leontineN,leontineTD]),
  ...houdet('noemie-houdet-1887','7199','Elisabeth Noëmie HOUDET','Naissance','1887','17 MAY 1887',
    'Élisabeth Noëmie · naissance le 17 mai 1887','Pont-Audemer · acte n° 59 en haut à droite',
    'Jean Honoré Houdet, meunier à tan, et Rose Constance Albertine Gaillard, ménagère, habitent rue de la Brasserie. L’enfant est née à 7 h 30.',
    'Le 18 mai est le jour de la déclaration. La naissance a eu lieu la veille.',[noemieN,noemieTN,noemieD]),
  ...houdet('noemie-houdet-1888','7199','Elisabeth Noëmie HOUDET','Décès','1888','13 OCT 1888',
    'Élisabeth Noëmie · décès le 13 octobre 1888','Pont-Audemer · acte n° 139 en bas à gauche',
    'Le décès a lieu rue de la Madeleine à seize heures. Le registre cite les parents et précise que Jean Honoré Houdet est déjà décédé.',
    'Le décès est déclaré le 14 octobre. L’acte précise que l’enfant est morte la veille.',[noemieD,noemieTD,noemieN]),

  dossier('99','Paul HAGUENAUER',leonore(179728,'19800035/1010, dossier 16721'),
    'L’index donne les prénoms Paul Lucien pour la naissance du 7 juin 1880 à Strasbourg. Les deux couples de parents présents sur la fiche restent à départager.'),
  dossier('186','Pierre Constant LECARPENTIER',leonore(223254,'19800035/23, dossier 2907'),
    'Les deux prénoms ainsi que la naissance à Cherbourg le 21 septembre 1877 concordent. La cote permet de retrouver le dossier signalé dans un arbre en ligne.'),
  dossier('525','David HAGUENAU',leonore(179724,'LH//1258, dossier 2'),
    'La naissance de David Haguenau à Paris le 16 février 1854 correspond à celle du rabbin de la fiche.'),
  dossier('574','Isaac TRENEL',leonore(362221,'LH//2627, dossier 19'),
    'La notice d’Isaac Trenel indique Metz le 26 décembre 1822, comme la fiche du rabbin.'),
  dossier('789','André HAGUENAUER',leonore(179725,'19800035/644, dossier 74365'),
    'Les prénoms André Samuel et la naissance du 15 avril 1887 à Paris permettent de distinguer cet homme de Georges Haguenauer, né la même année.'),
  dossier('444','Fernand WILLARD',leonore(379384,'LH//2757, dossier 33'),
    'Fernand Joseph Willard est né le 1er mars 1857 à Paris. Seuls le premier prénom, le nom et l’année sont communs avec la fiche.',[],
    'Comparer les parents figurant dans l’acte de naissance reconstitué ou le dossier avec la famille Willard.'),
  dossier('884','Lucien Salomon LEVY',levy,
    'La notice de Lucien Salomon David Lévy et l’annuaire de la magistrature donnent le 24 octobre 1864 à Verdun. L’arbre de Muriel Lévy concorde aussi sur les parents, Isaac et Pauline. Une variante existe pour le nom de la mère.',[magistrature,familleLevy]),
  {key:'levy-magistrat-1864',kind:'date',target:'884',name:'Lucien Salomon LEVY',field:'birthDateRaw',from:'1864',to:'24 OCT 1864',
    detail:'L’index Léonore et l’annuaire de la magistrature permettent de préciser la naissance à Verdun du magistrat Lucien Salomon David Lévy.',
    caution:'L’acte de naissance de Verdun reste à lire. Comparer les graphies Goldschmitt et Goldschmidt du nom de la mère.',refs:[levy,magistrature,familleLevy]},
  dossier('330','Pierre BOSQUET',bosquet,
    'Pierre Joseph François Bosquet est né le 8 novembre 1810 à Mont-de-Marsan. Le titre de maréchal et les années concordent. Le lieu de décès et le lien familial restent à établir.',[],
    'Comparer le dossier à la note familiale avant d’identifier la fiche isolée au maréchal.'),
  {key:'bosquet-bayard-1855',kind:'archive',target:'330',name:'Pierre BOSQUET',title:'Le général Bosquet sur Bayard · Crimée, 1855',
    image:'https://upload.wikimedia.org/wikipedia/commons/e/ed/General_Bosquet_on_Bayard_LCCN2002695370.jpg',
    refs:[['Roger Fenton · 1855 · domaine public · Wikimedia Commons','https://commons.wikimedia.org/wiki/File:General_Bosquet_on_Bayard_LCCN2002695370.jpg'],
      ['Library of Congress · 2002695370','https://www.loc.gov/item/2002695370/']],
    detail:'Roger Fenton photographie le général en selle pendant la guerre de Crimée. La Bibliothèque du Congrès identifie le cheval sous le nom de Bayard.',
    caution:'La photographie ne prouve aucun lien familial.',hold:'Confirmer que la fiche isolée désigne le maréchal avant de joindre son portrait.'},
  {key:'bosquet-dampierre-1855',kind:'archive',target:'330',name:'Pierre BOSQUET',title:'Le général Bosquet avec le capitaine Dampierre · vers 1855',
    image:'https://upload.wikimedia.org/wikipedia/commons/c/cc/General_Pierre_Francois_Bosquet_and_Captain_Dampierre_%281855%29%2C_photographie_par_Roger_Fenton.jpg',
    refs:[['Roger Fenton · vers 1855 · domaine public · Wikimedia Commons','https://commons.wikimedia.org/wiki/File:General_Pierre_Francois_Bosquet_and_Captain_Dampierre_%281855%29%2C_photographie_par_Roger_Fenton.jpg'],
      ['National Army Museum · 1964-12-151-6-51','https://collection.nam.ac.uk/detail.php?acc=1964-12-151-6-51']],
    detail:'Le National Army Museum identifie les deux officiers sur cette photographie de Roger Fenton prise pendant la guerre de Crimée.',
    caution:'Ce portrait double ne prouve aucun lien familial.',hold:'Confirmer que la fiche isolée désigne le maréchal avant de joindre ce portrait.'},
  {key:'bicard-lucien-rectification',kind:'archive',target:'605',name:'Lucien BICARD',title:'Lucien Bicard · rectification du décès au Journal officiel',
    locator:'Arrêté du 30 avril 2008 · mention « Mort en déportation »',
    detail:'Pour Lucien Bicard, né à Strasbourg le 20 juin 1897, l’arrêté fixe le décès au 1er avril 1942 à Auschwitz. Le 27 mars 1942 correspond au départ de Compiègne du convoi n° 1.',
    caution:'Cette rectification confirme la date officielle déjà portée sur la fiche. Elle ne permet pas de reconstituer les circonstances exactes du décès.',
    refs:[['Légifrance · arrêté du 30 avril 2008','https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000018801357'],
      ['AJPN · Lucien Bicard · convoi n° 1','https://www.ajpn.org/personne-Lucien-22248.html']]},
  {key:'bicard-abraham-1943',kind:'archive',target:'602',name:'Abraham BICARD',title:'Abraham Bicard · mention « Mort en déportation »',
    detail:'Le Journal officiel du 9 septembre 1987, page 10478, confirme une naissance le 19 juillet 1867 à Gerstheim et un décès le 5 août 1943 à Auschwitz. La notice de l’AJPN suggère un départ de Drancy le 31 juillet 1943 par le convoi n° 58.',
    caution:'La localité de naissance diffère dans la notice de l’AJPN. Vérifier la liste du convoi et l’acte de naissance.',
    refs:[['Journal officiel du 9 septembre 1987 · page 10478, colonne de gauche','https://www.lesmortsdanslescamps.com/pdf/1987/JO1987p10477-10479-image.pdf#page=2'],
      ['GénéaFrance · transcription de Mémoire des hommes','https://www.geneafrance.com/france/mplf/?mplf=1776825'],
      ['AJPN · Abraham Bicard · convoi n° 58','https://www.ajpn.org/personne-Abraham-21305.html']]},
  {key:'levy-lajeunesse-shd',kind:'archive',target:'872',name:'Jean LAJEUNESSE',title:'Ernest Jean Lévy Lajeunesse · dossier de la Résistance',
    locator:'Service historique de la Défense · GR 16 P 370744',
    detail:'L’inventaire associe les noms Lévy et Lajeunesse à Ernest Jean, né à Sèvres le 9 septembre 1907. L’arrêté du 15 juin 1995 situe le décès d’Ernest Jean Lévy le 27 septembre 1943 à Mauthausen, comme sur la fiche.',
    caution:'Une transcription au nom de Jean Lajeunesse donne le 29 novembre 1943. Comparer les actes et le dossier avant de trancher. La date de la fiche est conservée.',
    refs:[['SHD · répertoire des dossiers individuels · lettre L, p. 1009','https://www.museedelaresistanceenligne.org/musee/doc/pdf/ressource_source/SHDGR_16P_L.pdf#page=1009'],
      ['Légifrance · arrêté du 15 juin 1995','https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000189009'],
      ['GénéaFrance · transcription de Mémoire des hommes','https://www.geneafrance.com/france/mplf/?mplf=1825700'],
      ['Geneanet · Pierre Gilles Flacsu · Ernest Jean Lévy','https://gw.geneanet.org/pgflacsu?lang=fr&n=levy&p=ernest+jean']]},
];
