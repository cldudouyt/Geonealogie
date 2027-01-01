import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];

// Les liens ARK ouvrent les vues des registres, y compris les suites d’actes.
const jeanN: Ref = ['AD 27 · Saint-Samson · naissance n° 27 · 8 Mi 4004-2, vue 63',
  'https://archives.eure.fr/ark:/26335/k0r9pb6zc574/c62ae612-8d73-400c-aac2-f6a2daafd6cd'];
const jeanTable: Ref = ['AD 27 · Saint-Samson · table de 1849 · 8 Mi 4004-2, vue 64',
  'https://archives.eure.fr/ark:/26335/k0r9pb6zc574/40ab125a-0b09-48de-ad67-90c6f9026626'];
const jeanM: Ref = ['AD 27 · Quillebeuf · mariage n° 8 · 8 Mi 5454, vue 197',
  'https://archives.eure.fr/ark:/26335/6cs5d0fj1nk3/f382b9ea-e365-4daf-94a2-4b4d5b2a8ebe'];
const roseM: Ref = ['AD 27 · Quillebeuf · suite du mariage n° 8 · 8 Mi 5454, vue 198',
  'https://archives.eure.fr/ark:/26335/6cs5d0fj1nk3/5255194f-d6e2-450a-957e-966f3adfc9c8'];
const unionTable: Ref = ['AD 27 · Quillebeuf · table décennale · 8 Mi 3319-1, vue 184',
  'https://archives.eure.fr/ark:/26335/9f5p7x1sdmg6/f1c26a89-e7ef-4e4d-9708-9b2db63b6f07'];
const jeanD: Ref = ['AD 27 · Pont-Audemer · décès n° 26 · 8 Mi 5445, vue 365',
  'https://archives.eure.fr/ark:/26335/w3q4xtzsjp9d/a77278de-a622-499c-ac31-0f96e563273d'];
const fils: Ref = ['AD 27 · Manneville-sur-Risle · naissance n° 32 · 8 Mi 5398, vue 28',
  'https://archives.eure.fr/ark:/26335/pv63ctzw84fr/b23cf6bf-fed0-4ddc-ad98-ec5af41be265'];
const roseN: Ref = ['AD 27 · Saint-Aubin-sur-Quillebeuf · naissance n° 1 · 8 Mi 3556, vue 217',
  'https://archives.eure.fr/ark:/26335/pgfbj1sc2xh9/ab925e00-9a93-488d-ba10-20d1fcb4483e'];
const gaillardM: Ref = ['AD 27 · Trouville-la-Haule · mariage n° 43 · 8 Mi 4337, vue 217',
  'https://archives.eure.fr/ark:/26335/h5d2snx7ptw6/a3652c6c-ec18-48ae-8856-1fcfaf5a0438'];
const gaillardTable: Ref = ['AD 27 · Trouville-la-Haule · table de 1850 · 8 Mi 4337, vue 221',
  'https://archives.eure.fr/ark:/26335/h5d2snx7ptw6/88a5f7bc-0448-4aaf-8851-253a14a00bfa'];
const hocN: Ref = ['AD 27 · Sainte-Croix-sur-Aizier · naissance n° 31 · 8 Mi 3601, vue 320',
  'https://archives.eure.fr/ark:/26335/m62d39jltvzc/afa4794a-5b58-4c06-9fd1-f47560771300'];
const hocSuite: Ref = ['AD 27 · Sainte-Croix-sur-Aizier · suite du n° 31 · 8 Mi 3601, vue 321',
  'https://archives.eure.fr/ark:/26335/m62d39jltvzc/e087c092-de42-4761-aea6-ff01b23d6381'];
const abelM: Ref = ['AD 27 · Saint-Samson · mariage n° 9 · 8 Mi 4004-2, vue 41',
  'https://archives.eure.fr/ark:/26335/k0r9pb6zc574/30b4ccbf-864e-4c99-9e01-7322d9e0b776'];
const victoireM: Ref = ['AD 27 · Saint-Samson · suite du mariage n° 9 · 8 Mi 4004-2, vue 42',
  'https://archives.eure.fr/ark:/26335/k0r9pb6zc574/bdfb4be2-46f0-4afd-9b66-7440d926fd2c'];
const victoireN: Ref = ['AD 27 · Saint-Samson-sur-Risle · naissance n° 12 · 8 Mi 4004-1, vue 150',
  'https://archives.eure.fr/ark:/26335/nf2vtkc68gwr/3790d140-5985-4aa5-8948-e7ed81400dd7'];
const roulandN: Ref = ['AD 27 · Bosrobert · naissance n° 5 · 8 Mi 5234, vue 75',
  'https://archives.eure.fr/ark:/26335/xchbmrw48nvl/90420c7f-d80f-4b25-ade7-23481e772cbe'];
const ledosM: Ref = ['AD 27 · Calleville · mariage n° 5 · 8 Mi 5272, vue 411',
  'https://archives.eure.fr/ark:/26335/52v9h63d4tfw/2d276a3b-81a0-4ece-b365-243210d98d67'];
const roulandD: Ref = ['AD 27 · Pacy-sur-Eure · décès n° 3 · 8 Mi 4970, vue 422',
  'https://archives.eure.fr/ark:/26335/wxnz1f3skv4t/236f3245-06c2-4ef5-b571-16955fc8a1c1'];
const ledosN: Ref = ['AD 27 · Launay · naissance n° 9 · 8 Mi 5390, vue 95',
  'https://archives.eure.fr/ark:/26335/hn1r68b5gzs2/0f49673e-8d06-4cbd-85b4-31f9c250d7e4'];

const joseph = { target:'135', name:'Joseph Honoré LEDOS' };
const military: Ref = ['Archives départementales de l’Eure · Bernay, classe 1879, 40 R 15, vue 17','https://es.geneanet.org/registros/view/458509/17?individu_filter=9475203'];
const index: Ref = ['Geneanet · Index archives27, Joseph Honoré Lédos, 7 novembre 1859','https://es.geneanet.org/fonds/individus/?go=1&nom=LEDOS&place__0__=Launay&size=50'];
const wedding: Ref = ['Relevé de mariage de Calleville · colgnecac27m nº 1209086','https://es.geneanet.org/cercles/view/colgnecac27m/1209086'];

const jean = { target:'126', name:'Jean Honoré HOUDET' };
const rose = { target:'127', name:'Rose Constance Albertine GAILLARD' };
const eugenie = { target:'134', name:'Eugénie Emilie ROULAND' };
const jeanBirth = {
  ...jean, locator:'Saint-Samson, 20 décembre 1849 · page de droite, n° 27',
  detail:'L’acte, la table annuelle et le mariage de Jean Honoré avec Rose Gaillard concordent sur le 20 décembre 1849 à Saint-Samson, aujourd’hui Saint-Samson-de-la-Roque.',
  caution:'L’acte de décès du 2 mars 1888 à Pont-Audemer cite la même épouse mais indique 1847. La naissance contemporaine de l’événement prime ici.',
  refs:[jeanN,jeanTable,jeanM,jeanD],
};
const jeanFamily = {
  ...jean, locator:'Saint-Samson, 1849 · comparer avec le mariage du 2 mai 1848, vues 41 et 42',
  detail:'La naissance de Jean Honoré nomme Abel François Léonard Houdet, journalier de 30 ans, et Euphrasie Victoire. Le mariage de Jean avec Rose en 1875 donne le même couple.',
  caution:'Le patronyme de la mère se lit vraisemblablement Vimebeaux. Comparer les écritures de 1825, 1848 et 1849 avant de retenir cette graphie.',
  refs:[jeanN,jeanM,abelM,victoireM,victoireN],
};
const roseBirth = {
  ...rose, locator:'Saint-Aubin-sur-Quillebeuf, 17 février 1857 · en haut à gauche',
  detail:'L’acte du 17 déclare que Rose Constance Albertine est née la veille à dix heures du soir, soit le 16 février. Le mariage reprend la commune et les parents.',
  caution:'L’acte de mariage indique le 17 février, jour de la déclaration. La date proposée est celle de la naissance.',
  refs:[roseN,roseM],
};
const roseFamily = {
  ...rose, locator:'Saint-Aubin-sur-Quillebeuf, 1857 · mariage des parents le 17 septembre 1850 à Trouville-la-Haule',
  detail:'Les actes de naissance et de mariage de Rose désignent Pierre Michel Gaillard et Élisabeth Virginie Hoc. Le mariage des parents précise leurs lieux de naissance.',
  caution:'La naissance et le mariage de la mère donnent ses prénoms dans l’ordre Virginie Élisabeth, retenu ici.',
  refs:[roseN,roseM,gaillardM,hocSuite],
};
const pierre = {
  target:'research-pierre-michel-gaillard', name:'Pierre Michel GAILLARD',
  locator:'Trouville-la-Haule, 17 septembre 1850 · acte n° 43',
  detail:'Au mariage avec Virginie Élisabeth Hoc, Pierre Michel, ouvrier carrier, est dit né le 10 décembre 1818 à Moyaux (Calvados), fils de Charles Michel Gaillard, maçon, et de Marie Anne Petit.',
  caution:'La table confirme le mariage. La filiation et la naissance reposent sur le texte de cet acte. La naissance à Moyaux reste à retrouver.',
  refs:[gaillardM,gaillardTable,roseN],
};
const virginie = {
  target:'research-virginie-hoc', name:'Virginie Élisabeth HOC',
  locator:'Sainte-Croix-sur-Aizier · en bas à droite vue 320, puis en haut à gauche vue 321',
  detail:'Jérémie Hoc, chauffeur de verre, déclare Virginie Élisabeth, née le 28 octobre 1827 à quatre heures du matin. Le mariage de 1850 confirme le père et la naissance.',
  caution:'Le prénom Rose est lisible pour la mère. La lecture de son nom de famille reste trop incertaine pour créer une fiche.',
  refs:[hocN,hocSuite,gaillardM],
};
const rouland = {
  ...eugenie, locator:'Bosrobert, 5 avril 1868 · mariage à Calleville le 7 mai 1887, page de gauche',
  detail:'La naissance et le mariage donnent le 5 avril 1868 à Bosrobert, écrit Bosc-Robert au mariage. Les deux actes nomment Désiré Ovide Rouland, tisserand, et Rose Ursule Durand.',
  caution:'Le décès du 21 janvier 1902 à Pacy-sur-Eure reprend la date et la famille mais indique Calleville. C’est la commune du mariage. Le second prénom varie selon les actes.',
  refs:[roulandN,ledosM,roulandD],
};
const ledos = {
  ...joseph, locator:'Launay, 8 novembre 1859 · naissance déclarée le lendemain, au Grand Hameau',
  detail:'L’enfant né le 7 novembre 1859 est nommé Eugène Joseph Honoré Lédos, fils d’Eugène Laurent Lédos et d’Octavie Piquot, ouvriers de filature. Le mariage avec Eugénie Rouland confirme la date, Launay et les parents.',
  caution:'Le mariage inverse Joseph et Eugène. Serquigny y figure comme domicile des parents. Les prénoms de la fiche restent inchangés.',
  refs:[ledosN,ledosM,index,wedding],
};

const place = (from:string, fromFull:string, to:string) => ({
  kind:'place' as const, from, fromFull, to, toFull:to+', Eure, Normandie, France',
});
export const eure: Proposal[] = [
  { key:'rouland-1868', ...rouland, kind:'date', field:'birthDateRaw', from:'1870', to:'5 APR 1868' },
  { key:'rouland-bosrobert', ...rouland, ...place('Calleville','Calleville,27800,Eure,Haute-Normandie,FRANCE,','Bosrobert') },
  { key:'desire-rouland', ...rouland, kind:'parent', given:'Désiré Ovide', surname:'ROULAND', sex:'M' },
  { key:'rose-durand', ...rouland, kind:'parent', given:'Rose Ursule', surname:'DURAND', sex:'F' },
  { key:'rouland-marriage', ...rouland, kind:'archive', title:'Mariage Lédos et Rouland à Calleville le 7 mai 1887',
    refs:[ledosM,roulandN,ledosN,wedding,index] },
  { key:'ledos-launay', ...ledos, ...place('Serquigny','Serquigny,27470,Eure,Haute-Normandie,FRANCE,','Launay') },
  { key:'ledos-father', ...ledos, kind:'parent', given:'Eugène Laurent', surname:'LEDOS', sex:'M', refs:[...ledos.refs,military] },
  { key:'ledos-mother', ...ledos, kind:'parent', given:'Octavie', surname:'PIQUOT', sex:'F', refs:[...ledos.refs,military] },
  { key:'ledos-birth', ...ledos, kind:'archive', title:'Naissance de Joseph Lédos au Grand Hameau' },
  { key:'ledos-register', ...joseph, kind:'archive', title:'Registre matricule de Bernay, classe 1879',
    locator:'Eure · recrutement de Bernay, 40 R 15, vue 17',
    detail:'L’index militaire identifie Joseph Honoré Lédos, journalier, né le 7 novembre 1859. Cette date concorde avec l’acte de Launay.',
    caution:'Lien vers Geneanet. Le registre militaire lui-même reste à lire.', refs:[military,index,ledosN] },

  { key:'jean-houdet-1849', ...jeanBirth, kind:'date', field:'birthDateRaw', from:'1849', to:'20 DEC 1849' },
  { key:'houdet-samson', ...jeanBirth, ...place('','','Saint-Samson-de-la-Roque') },
  { key:'abel-houdet', ...jeanFamily, kind:'parent', given:'Abel François Léonard', surname:'HOUDET', sex:'M' },
  { key:'victoire-vimebeaux', ...jeanFamily, kind:'parent', given:'Euphrasie Victoire', surname:'VIMEBEAUX', sex:'F',
    hold:'Confirme la graphie du nom de la mère en précisant l’acte et la vue où tu le lis sans ambiguïté.' },
  { key:'houdet-gaillard-1875', ...jean, kind:'archive', title:'Mariage Houdet et Gaillard le 13 juillet 1875',
    locator:'Quillebeuf · en bas à droite vue 197, puis à gauche vue 198',
    detail:'Jean Honoré Houdet, garçon boulanger, épouse Rose Constance Albertine Gaillard. La table décennale confirme le 13 juillet.',
    caution:'La naissance de leur fils indique le 13 juin. L’acte de mariage et la table donnent juillet. Ce document ne change pas la date de l’union.',
    refs:[jeanM,roseM,unionTable,fils] },
  { key:'joseph-houdet-1883', target:'122', name:'Joseph Alphonse Emile HOUDET', kind:'archive',
    title:'Naissance et mentions marginales de Joseph Alphonse Émile Houdet',
    locator:'Manneville-sur-Risle, 4 novembre 1883 · acte n° 32',
    detail:'L’acte rattache Joseph à Jean Honoré Houdet et Rose Constance Albertine Gaillard. La marge mentionne son mariage avec Émilienne Lédos à Nassandres en 1907 et son décès le 4 octobre 1977.',
    caution:'Le mois du mariage des parents diffère de celui de l’acte de Quillebeuf. Privilégier juillet 1875.',
    refs:[fils,jeanM,roseM,unionTable] },

  { key:'rose-gaillard-1857', ...roseBirth, kind:'date', field:'birthDateRaw', from:'1857', to:'16 FEB 1857' },
  { key:'gaillard-aubin', ...roseBirth, ...place('','','Saint-Aubin-sur-Quillebeuf') },
  { key:'pierre-michel-gaillard', ...roseFamily, kind:'parent', given:'Pierre Michel', surname:'GAILLARD', sex:'M' },
  { key:'virginie-hoc', ...roseFamily, kind:'parent', given:'Virginie Élisabeth', surname:'HOC', sex:'F' },
  { key:'pierre-gaillard-1818', ...pierre, kind:'date', field:'birthDateRaw', from:'', to:'10 DEC 1818' },
  { key:'charles-michel-gaillard', ...pierre, kind:'parent', given:'Charles Michel', surname:'GAILLARD', sex:'M' },
  { key:'marie-anne-petit', ...pierre, kind:'parent', given:'Marie Anne', surname:'PETIT', sex:'F' },
  { key:'virginie-hoc-1827', ...virginie, kind:'date', field:'birthDateRaw', from:'', to:'28 OCT 1827' },
  { key:'jeremie-hoc', ...virginie, kind:'parent', given:'Jérémie', surname:'HOC', sex:'M' },
];
