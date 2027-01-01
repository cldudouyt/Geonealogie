import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];
const twins: Ref = ['AD 27 · Bernay · naissances n° 17 et 18 · 8 Mi 430, vue 182',
  'https://archives.eure.fr/ark:/26335/9gs8d1vqrwxt/ffd3d546-2e55-4ea8-9a09-13b2e7aed959'];
const start: Ref = ['AD 27 · Bernay · début du n° 17 en bas à droite · 8 Mi 430, vue 181',
  'https://archives.eure.fr/ark:/26335/9gs8d1vqrwxt/7ef78f96-91bf-41c3-8029-87b51b18923f'];
const gabrielD: Ref = ['AD 27 · Bernay · décès n° 9 · 8 Mi 5189, vue 75',
  'https://archives.eure.fr/ark:/26335/m768qjhg40bs/1499d705-452f-4c42-946e-f1cd3fbc3b39'];
const prudenceN: Ref = ['AD 27 · Bernay · naissance n° 44 · 8 Mi 433, vue 17',
  'https://archives.eure.fr/ark:/26335/78x1qgd6230c/da1b308e-b9b2-47a0-80a6-de4da500e742'];
const marieN: Ref = ['AD 27 · Bernay · naissance n° 152 · 8 Mi 443, vue 212',
  'https://archives.eure.fr/ark:/26335/z8xbj2vgpmkc/944fd213-f728-4973-9458-f4c5702f0ea2'];
const raymondN: Ref = ['AD 27 · Cesseville · naissance n° 4 · 8 Mi 4682, vue 424',
  'https://archives.eure.fr/ark:/26335/w2jhq0g7kpdm/3ab7e923-9920-4b25-9fc9-ae22665cdc3f'];
const jeanneN: Ref = ['AD 27 · Venon · naissance n° 2 · 8 Mi 5096, vue 384',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/249cc7e5-b3a2-4ba1-8e06-74c1599e10c9'];
const desireN: Ref = ['AD 27 · Villez-sur-le-Neubourg · naissance n° 6 · 8 Mi 5135, vue 131',
  'https://archives.eure.fr/ark:/26335/mjx36q9dlrv8/f126b87b-85a4-4c4e-bd9c-e292643a9085'];
const leontineN: Ref = ['AD 27 · Venon · naissance n° 13 · 8 Mi 5096, vue 122',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/ab26f0ae-bd4a-4686-94b4-1698f182cd12'];
const leontineSuite: Ref = ['AD 27 · Venon · fin du n° 13 · 8 Mi 5096, vue 123',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/c6fcb31a-16fd-440e-ac70-6e351bfcefcc'];
const duchesneM: Ref = ['AD 27 · Venon · mariage n° 5 · 8 Mi 5096, vue 352',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/5cdc8d8c-e1d2-431f-aa73-082d43e16456'];
const duchesneSuite: Ref = ['AD 27 · Venon · signatures du mariage n° 5 · 8 Mi 5096, vue 353',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/3365f302-47c2-4d9d-a489-da29621ce33b'];
const table: Ref = ['AD 27 · Venon · table de 1898 · 8 Mi 5096, vue 354',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/bd3459c3-54a0-4db4-ad9d-6010ab01c7b0'];
const feliciteD: Ref = ['AD 27 · Venon · décès n° 5 · 8 Mi 5096, vue 342',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/5867dad1-8143-4d6c-a71f-7fe0bf8f7246'];
const cresteyM: Ref = ['AD 27 · Venon · mariage n° 4 · 8 Mi 5096, vue 84',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/ca3746cd-a642-4dc9-8c19-42cf0acf42f6'];
const cresteySuite: Ref = ['AD 27 · Venon · suite du mariage n° 4 · 8 Mi 5096, vue 85',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/99dafa05-5066-4a68-942b-ddccecadd86d'];
const cresteyTable: Ref = ['AD 27 · Venon · table de 1869 · 8 Mi 5096, vue 92',
  'https://archives.eure.fr/ark:/26335/kdhct4fs2b71/d37f783f-02ef-404f-9611-168714c624f7'];
const julesN: Ref = ['AD 27 · Saint-Pierre-du-Bosguérard · naissance n° 9 · 8 Mi 3974, vue 9',
  'https://archives.eure.fr/ark:/26335/hpvbjrxqlf2z/7d881672-6b7c-4911-8640-59bbfd14ea49'];

const gabriel = {target:'79',name:'Gabriel FROMAGE'};
const desire = {target:'140',name:'Désiré DUCHESNE'};
const leontine = {target:'141',name:'Léontine CRESTEY'};
const jules = {target:'research-jules-crestey',name:'Jules Amédée CRESTEY'};
const felicite = {target:'research-felicite-pichon',name:'Félicité Pélagie PICHON'};
const twinsInfo = {
  locator:'Bernay · 9 février 1825 · vue 182 à gauche',
  detail:'Gabriel Constant Fromage, maçon, déclare deux fils jumeaux de Madeleine Dragin. Gabriel est né à onze heures et Constant à midi. Les deux actes se suivent.',
  caution:'Le père porte les deux prénoms de ses fils. Le décès de 1884 concerne Gabriel, époux de Prudence Bonnegent.',
  refs:[twins,start,gabrielD],
};
const couple = {
  locator:'Venon · 10 novembre 1898 · vue 352 à gauche puis vue 353',
  detail:'Désiré Timothée Duchesne, né à Villez-sur-le-Neubourg le 9 février 1874, épouse Léontine Adeline Crestey, née à Venon le 16 décembre 1872. Les deux naissances permettent de vérifier les parents du couple.',
  caution:'La naissance de Jeanne en 1902 reprend la date du mariage. Le deuxième prénom de sa mère y semble écrit Aline. Le prénom Adeline est lisible en 1872 et 1898.',
  refs:[duchesneM,duchesneSuite,table,desireN,leontineN,jeanneN],
};
const desireInfo = {
  ...desire, locator:'Villez-sur-le-Neubourg · 9 février 1874 · vue 131 à gauche',
  detail:'Désiré Timothée, né le 9 février à 18 h 30 et déclaré le 10, est fils de Florentin Timothée Duchesne, journalier de 24 ans, et d’Adélaïde Élise Letellier, journalière de 23 ans.',
  caution:'La date, la commune et les parents concordent avec le mariage de 1898. Le patronyme maternel apparaît aussi en deux mots.',
  refs:[desireN,duchesneM,jeanneN],
};
const leontineInfo = {
  ...leontine, locator:'Venon · 16 décembre 1872 · vue 122 à droite puis vue 123',
  detail:'Jules Amédée Crestey, chaufournier, déclare le 17 décembre la naissance de Léontine Adeline, née la veille à midi de Pélagie Félicité Pichon. La marge mentionne le mariage avec Désiré Timothée Duchesne.',
  caution:'L’ordre des prénoms de la mère varie. Le mariage de 1869 et le décès de 1897 donnent Félicité Pélagie.',
  refs:[leontineN,leontineSuite,duchesneM,cresteyM,feliciteD],
};
const julesInfo = {
  ...jules, locator:'Saint-Pierre-du-Bosguérard · 4 juillet 1841 · vue 9 à droite',
  detail:'Jules Amédée Crestey est né le 4 juillet à quatre heures du matin. Son père, berger, et sa mère, Marie Prudence Villain, sont nommés dans son acte de naissance et à son mariage.',
  caution:'Le mariage à Venon indique la même date et la même commune de naissance. Comparer les signatures et la graphie du prénom du père.',
  refs:[julesN,cresteyM,cresteySuite],
};
const feliciteInfo = {
  ...felicite, locator:'Venon · décès du 5 mars 1897 · vue 342 à gauche',
  detail:'Félicité Pélagie Pichon, épouse de Jules Amédée Crestey, est décédée le 5 mars à huit heures du matin. L’acte dressé le 6 donne sa naissance à Villettes le 14 juin 1833 et nomme ses parents. Le mariage de sa fille rappelle le décès.',
  caution:'Le 5 mars est la date du décès et le 6 celle de la déclaration. La naissance à Villettes est citée dans le décès et le mariage, son original reste à retrouver.',
  refs:[feliciteD,cresteyM,cresteySuite,duchesneM],
};
const union = {
  ...jules, locator:'Venon · 1er mai 1869 · bas de la page droite puis vue 85',
  detail:'Jules Amédée Crestey, né le 4 juillet 1841, épouse Félicité Pélagie Pichon, née à Villettes le 14 juin 1833. Elle est veuve de François Dumont, mort à Venon le 2 mai 1868.',
  caution:'Ce document ne crée aucune union. La table annuelle permet de retrouver le couple.',
  refs:[cresteyM,cresteySuite,cresteyTable,julesN,feliciteD],
};
const margin = 'Les marges des deux naissances mentionnent le mariage à Venon le 13 mai 1922. L’acte n° 7 de Venon est proposé sur la fiche de Raymond.';
export const branches: Proposal[] = [
  {key:'gabriel-fromage-naissance',...gabriel,...twinsInfo,kind:'archive',civilEvent:'Naissance',title:'Naissance de Gabriel Fromage · acte 17'},
  {key:'constant-fromage',...gabriel,...twinsInfo,kind:'sibling',given:'Constant',surname:'FROMAGE',sex:'M',birth:'9 FEB 1825',
    parents:[['86','Gabriel Constant FROMAGE'],['87','Madeleine DRAGIN']]},
  {key:'constant-fromage-naissance',target:'research-constant-fromage',name:'Constant FROMAGE',...twinsInfo,kind:'archive',civilEvent:'Naissance',title:'Naissance de Constant Fromage · acte 18'},
  {key:'gabriel-fromage-deces',...gabriel,kind:'archive',civilEvent:'Décès',title:'Décès de Gabriel Fromage',
    locator:'Bernay · 9 janvier 1884 · vue 75 en haut à gauche',
    detail:'Le décès à trois heures du matin précise sa naissance le 9 février 1825, ses parents Gabriel Constant Fromage et Madeleine Dragin et son épouse Prudence Rose Émilie Bonnegent.',
    caution:'L’état civil permet de distinguer les deux jumeaux.',refs:[gabrielD,twins]},
  {key:'prudence-bonnegent-naissance',target:'80',name:'Prudence Rose Emilie BONNEGENT',kind:'archive',civilEvent:'Naissance',title:'Naissance de Prudence Rose Émilie Bonnegent',
    locator:'Bernay · 6 avril 1832 · vue 17 en bas à gauche',
    detail:'La déclaration du 7 avril indique une naissance la veille à cinq heures du matin. Parents nommés dans l’acte, Henri Jean Bonnegent et Christine Cécile Nollent.',
    caution:'Le mariage n° 56 à Bernay distingue le contrat du 22 novembre 1854 et la cérémonie du 6 décembre. Voir le lot « Recherche par nom de famille ».',refs:[prudenceN,marieN,gabrielD]},
  {key:'marie-gabrielle-fromage',target:'73',name:'Marie Gabrielle FROMAGE',kind:'archive',civilEvent:'Naissance',title:'Naissance de Marie Gabrielle Fromage',
    locator:'Bernay · 30 août 1855 · vue 212 en haut à gauche',
    detail:'Marie Gabrielle est née à treize heures, fille de Gabriel Fromage et de Prudence Rose Émilie Bonnegent.',
    caution:'La déclaration du 1er septembre mentionne expressément le 30 août.',refs:[marieN,prudenceN,gabrielD]},
  {key:'raymond-langlois-naissance',target:'124',name:'Raymond Albert LANGLOIS',kind:'archive',civilEvent:'Naissance',title:'Naissance de Raymond Albert Langlois',
    locator:'Cesseville · 13 février 1897 · vue 424 à gauche',
    detail:'Né à deux heures du matin de César Sénateur Langlois et Albertine Eugénie Barge. La marge indique son décès à Pacy-sur-Eure le 8 novembre 1980.',
    caution:margin,refs:[raymondN,jeanneN]},
  {key:'jeanne-duchesne-naissance',target:'125',name:'Jeanne Joséphine Irène DUCHESNE',kind:'archive',civilEvent:'Naissance',title:'Naissance de Jeanne Joséphine Irène Duchesne',
    locator:'Venon · 2 mai 1902 · vue 384 à droite',
    detail:'Jeanne est née la veille de la déclaration du 3 mai à 23 h 30. L’acte nomme ses parents Duchesne et Crestey et cite leur mariage du 10 novembre 1898.',
    caution:margin,refs:[jeanneN,raymondN,duchesneM]},
  {key:'duchesne-crestey',...desire,...couple,kind:'archive',civilEvent:'Mariage',title:'Mariage de Désiré Duchesne et Léontine Crestey'},
  {key:'desire-duchesne-acte',...desireInfo,kind:'archive',civilEvent:'Naissance',title:'Naissance de Désiré Timothée Duchesne'},
  {key:'leontine-crestey-acte',...leontineInfo,kind:'archive',civilEvent:'Naissance',title:'Naissance de Léontine Adeline Crestey'},
  {key:'desire-duchesne-date',...desireInfo,kind:'date',field:'birthDateRaw',from:'',to:'9 FEB 1874'},
  {key:'leontine-crestey-date',...leontineInfo,kind:'date',field:'birthDateRaw',from:'',to:'16 DEC 1872'},
  {key:'florentin-duchesne',...desireInfo,kind:'parent',sex:'M',given:'Florentin Timothée',surname:'DUCHESNE'},
  {key:'adelaide-letellier',...desireInfo,kind:'parent',sex:'F',given:'Adélaïde Élise',surname:'LETELLIER'},
  {key:'jules-crestey',...leontineInfo,kind:'parent',sex:'M',given:'Jules Amédée',surname:'CRESTEY'},
  {key:'felicite-pichon',...leontineInfo,kind:'parent',sex:'F',given:'Félicité Pélagie',surname:'PICHON'},
  {key:'crestey-pichon',...union,kind:'archive',civilEvent:'Mariage',title:'Mariage de Jules Crestey et Félicité Pichon'},
  {key:'jules-crestey-acte',...julesInfo,kind:'archive',civilEvent:'Naissance',title:'Naissance de Jules Amédée Crestey'},
  {key:'felicite-pichon-acte',...feliciteInfo,kind:'archive',civilEvent:'Décès',title:'Décès de Félicité Pélagie Pichon'},
  {key:'jules-crestey-date',...julesInfo,kind:'date',field:'birthDateRaw',from:'',to:'4 JUL 1841'},
  {key:'felicite-pichon-naissance',...feliciteInfo,kind:'date',field:'birthDateRaw',from:'',to:'14 JUN 1833'},
  {key:'felicite-pichon-deces',...feliciteInfo,kind:'date',field:'deathDateRaw',from:'',to:'5 MAR 1897'},
  {key:'cyrille-crestey',...julesInfo,kind:'parent',sex:'M',given:'Cyrille Étienne',surname:'CRESTEY',
    hold:'Confirmer la lecture du premier prénom du père sur un autre acte.'},
  {key:'prudence-villain',...julesInfo,kind:'parent',sex:'F',given:'Marie Prudence',surname:'VILLAIN'},
  {key:'louis-francois-pichon',...feliciteInfo,kind:'parent',sex:'M',given:'Louis François',surname:'PICHON',
    detail:'Le décès de Félicité et son mariage avec Jules Crestey la donnent fille de Louis François Pichon, maçon au mariage de sa fille.'},
  {key:'judith-fortier',...feliciteInfo,kind:'parent',sex:'F',given:'Judith Catherine',surname:'FORTIER',
    detail:'Le mariage et le décès de Félicité nomment Judith Catherine. La graphie du nom maternel est à confirmer.',
    hold:'Confirmer la lecture Fortier sur un acte de Villettes.'},
  {key:'luis-mercader-coit',target:'70',name:'Luis MERCADER',kind:'archive',title:'Luis Mercader del Río · notice biographique',
    locator:'Colegio Oficial de Ingenieros de Telecomunicación · rubrique Biografía',
    detail:'La notice situe sa naissance à Barcelone en 1923 et sa mort à Pampelune le 22 janvier 1998. Elle cite Jorge, Ramón, Montserrat, Pablo et Luis comme enfants de Pablo Mercader et de Caridad del Río Hernández.',
    caution:'La fiche rattache Luis à Louis Delrieu. Cette biographie ne permet pas de trancher la paternité. Rechercher la naissance de 1923 à Barcelone. Aucun lien familial ne change.',
    refs:[['COIT · Luis Mercader del Río','https://forohistorico.coit.es/index.php/personajes/personajes-espanoles/item/mercader-del-rio-luis']]},
];
