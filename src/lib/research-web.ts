import { convoi, memoire, officiel, remiremont } from './research-registers';
import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];
const tree = (label: string, query: string): Ref => [label, 'https://gw.geneanet.org/' + query];
const page = (label: string, url: string): Ref => [label, url];

const bergepim = tree('Michèle Bergero · Famille Pimor', 'bergepim?lang=fr&m=N&v=PIMOR');
const foyart = tree('Généalogie des familles Le Moult et Foyart · Pimor', 'foyartlucile?lang=fr&m=N&v=PIMOR');
const philippe = { target: '488', name: 'Philippe François PIMOR' };

const elsa = tree('Jean-Daniel Blanc · Jacob Akiba Élie Trénel', 'elsa2002?lang=en&n=trenel&oc=0&p=jacob+akiba+elie');
const beilla = tree('Muriel Lévy · Beilla Pauline Picard', 'muriellise?lang=en&n=picard&p=beilla+beille+pauline');
const picardMari = tree('foisseypejout · Famille Picard', 'foisseypejout?lang=en&m=N&v=picard');

const coriat = { target: '641', name: 'Léon CORIAT' };
const pierrebenoliel = tree('pierrebenoliel · Samuel Coriat', 'pierrebenoliel?lang=fr&n=coriat&p=samuel');
const dgordon = tree('dgordon · Judas Coriat', 'dgordon?lang=en&m=P&v=judas');
const haguenauerGeni = page('Geni · Moïse Haguenauer', 'https://www.geni.com/people/Mo%C3%AFse-Haguenauer/6000000010906945473');

const picard = { target: '838', name: 'Renée PICARD' };
const picardTree = tree('Sylvie Gavand · Famille Picard', 'sylviegavand?lang=fr&m=N&v=PICARD');
const picardCheck = 'Source unique, sans acte cité et avec les années seules. Vérifier l’acte du mariage du 7 août 1906 à Paris.';

const dreyfus = { target: '669', name: 'René DREYFUS' };
const dreyfusTrees: Ref[] = [
  tree('rom34 · René Dreyfus', 'rom34?lang=fr&m=P&v=rene'),
  tree('rom34 · Famille Dreyfus', 'rom34?lang=fr&m=N&v=DREYFUS'),
  tree('arielc1 · Famille Dreyfus', 'arielc1?lang=en&m=N&v=dreyfus'),
  tree('dbourg · Famille Dreyfus', 'dbourg?lang=fr&m=N&o=i&t=N&v=DREYFUS'),
  tree('marxsisters · Famille Dreyfus', 'marxsisters?lang=fr&m=N&v=DREYFUS'),
  tree('Muriel Lévy · Famille Dreyfus', 'muriellise?lang=en&m=N&v=dreyfus'),
];
const dreyfusDetail = 'Plusieurs arbres Geneanet donnent René Dreyfus, 1890-1961, pour fils d’Abraham Dreyfus et d’Alice Lévy-Breisacher, marié en 1922 à Marguerite Lévy. Le mariage du 18 avril 1922 à Strasbourg et les années concordent avec la fiche.';
const dreyfusCaution = 'La recherche cite ces six arbres sans préciser lesquels portent la filiation, et ils peuvent se recopier. Ne pas confondre avec Marguerite Lévy, née en 1888, mariée à Charles Dreyfus à Thann en 1910.';
const dreyfusHold = 'Les arbres cités n’ont pas été relus un à un.';

export const webResearch: Proposal[] = [
  { key: 'henriette-1820', target: '492', name: 'Henriette PIMOR', kind: 'date', field: 'birthDateRaw', from: '8 NOV 1920', to: 'NOV 1820',
    detail: 'Le fichier indique le 8 novembre 1920. Les deux fiches individuelles situent la naissance à Chanteloup en novembre 1820 et le baptême le 9. Elles nomment Philippe François Pimor et Marie Victoire Toupet comme parents et Jules Mesnage comme époux.',
    caution: 'Lucile Foyart indique le 8 et Michèle Bergero le 9. Seuls le mois et l’année sont retenus. Vérifier la naissance et le mariage à Chanteloup, acte de mariage n° 19 en 1860 selon Lucile Foyart. Les deux arbres divergent aussi sur le mois du mariage.',
    refs: [tree('Lucile Foyart · Henriette, le 8 novembre','foyartlucile?lang=fr&n=pimor&p=henriette'),
           tree('Michèle Bergero · Henriette, le 9 novembre','bergepim?lang=fr&n=pimor&p=henriette')] },
  { key: 'pimor-deces-1866', ...philippe, kind: 'date', field: 'deathDateRaw', from: '21 NOV 1826', to: '14 JAN 1866',
    detail: 'Le GEDCOM familial associe au décès du 21 novembre 1826 un âge de 83 ans, incompatible avec une naissance en 1785. Les deux arbres situent le décès de Philippe François Pimor, époux de Marie Victoire Toupet, le 14 janvier 1866 à Chanteloup. Leur fille Henriette y est née en novembre 1820.',
    caution: 'Son père Philippe, époux de Jeanne Marie Harasse, est né en 1743 et mort le 22 novembre 1826 selon les deux arbres. L’âge concorde mais le jour diffère de la fiche. Vérifier les deux actes. Aucune date ne sera attribuée au père.',
    refs: [tree('Michèle Bergero · Philippe François, 1785–1866','bergepim?lang=fr&n=pimor&p=philippe+francois+les+bois'),
           tree('Lucile Foyart · Philippe François, 1785–1866','foyartlucile?lang=fr&n=pimor&p=philippe+francois'),
           tree('Michèle Bergero · Philippe, 1743–1826','bergepim?lang=fr&n=pimor&p=philippe+les+pres'),
           tree('Lucile Foyart · Philippe, 1743–1826','foyartlucile?lang=fr&n=pimor&oc=2&p=philippe')] },
  { key: 'pimor-chanteloup', ...philippe, kind: 'archive', title: 'La famille Pimor de Chanteloup dans deux arbres publics',
    detail: 'Les deux arbres donnent le mariage de Philippe François Pimor et de Marie Victoire Toupet en 1807, puis leur fille Esther Louise, née en 1809, mariée en 1829 à Floxel Adolphe Dudouyt, né en 1799. Ces unions concordent avec les fiches de Chanteloup.',
    caution: 'Les années de naissance et de décès de Marie Victoire varient entre 1784 ou 1785 et 1850 ou 1851. Les deux arbres peuvent se recopier. Aucune date n’est modifiée.',
    refs: [bergepim, foyart] },
  { key: 'trenel-metz', target: '576', name: 'Marc TRENNEL', kind: 'archive', title: 'Marc Trénel, ses parents et son épouse dans les arbres Geneanet',
    detail: 'Les arbres décrivent Marc Akiba Trénel, né à Metz le 25 février 1748 et mort le 3 février 1826, fils du rabbin Jacob Akiba Élie Trénel, mort à Metz le 20 avril 1774, et de Hanna Hennelé Cahen Westhoffen, morte en 1777. Ils le marient à Metz le 4 février 1773 à Beilla Pauline Picard, née le 7 octobre 1745 et morte le 23 septembre 1828. Ces dates et ces liens sont déjà ceux des fiches Marc Trennel, Akiba Trenel, Hanna Cahen Westhoffen et Pauline Picard.',
    caution: 'Les libellés des arbres sont identiques : copie probable, aucun acte consulté. La fiche Marc Arika Jacob DRENNEL (nº 203, 1748-1826) paraît être le même homme : elle lui donne pour père Abraham Drennel, né en 1667, soit 81 ans plus tôt. À comparer dans Doublons avant de fusionner. Le nom Drennel n’apparaît dans aucune source relevée, et un arbre donne à Marc une autre épouse, Sara Isaïe Cahen, avec un fils Lion.',
    refs: [elsa, beilla, picardMari] },
  { key: 'bosquet-marechal', target: '330', name: 'Pierre BOSQUET', kind: 'archive', title: 'Pierre Bosquet, maréchal de France ? Mont-de-Marsan 1810, Pau 1861',
    hold: 'Identité à confirmer : la fiche n’a ni parent ni conjoint.',
    detail: 'Wikipedia et Wikidata décrivent Pierre Bosquet, maréchal de France, né le 8 novembre 1810 à Mont-de-Marsan et mort à Pau en février 1861. Deux arbres Geneanet lui donnent pour père Joseph François Bosquet et pour mère Marie Anne Couat.',
    caution: 'Le fichier indique le même titre et les mêmes années, mais situe le décès à Mont-de-Marsan. Le lien indirect signalé avec Joseph Houdet et la note sur la sœur de Jean Houdet restent à prouver. Le jour du décès varie : 3 ou 5 février 1861. L’un des deux arbres reprend une biographie existante. Rien ne sera modifié avant de savoir si la fiche désigne bien le maréchal.',
    refs: [page('Wikipedia · Pierre Bosquet', 'https://en.wikipedia.org/wiki/Pierre_Bosquet'), page('Wikidata · Pierre Bosquet', 'https://www.wikidata.org/wiki/Q128772'),
      page('IdRef · Pierre Bosquet', 'https://www.idref.fr/155520830'),
      tree('arnac · Pierre Joseph François Bosquet', 'arnac?lang=en&n=bosquet&p=pierre+joseph+francois'),
      tree('favrejhas · Pierre Joseph François Bosquet', 'favrejhas?lang=en&n=bosquet&p=pierre+joseph+francois')] },
  { key: 'delrieu-aeropostale', target: '425', name: 'Louis DELRIEU', kind: 'archive', title: 'Louis Delrieu, pilote et pionnier de l’Aéropostale',
    detail: 'Wikidata et Wikipedia en espagnol décrivent Louis Delrieu, pilote militaire pendant la Grande Guerre puis pionnier de l’Aéropostale, né le 14 mars 1889 à Lavardac et mort le 5 février 1976 à Audenge, comme sur la fiche.',
    caution: 'Ces notices présentent Caridad del Río comme sa compagne dans les années 1920, non comme son épouse, alors que la fiche indique un conjoint. L’union ne sera pas modifiée. Wikidata et Wikipedia sont liés : ce ne sont pas deux sources indépendantes.',
    refs: [page('Wikidata · Louis Delrieu', 'https://www.wikidata.org/wiki/Q20051707'), page('Wikipedia en espagnol · Louis Delrieu', 'https://es.wikipedia.org/wiki/Louis_Delrieu'),
      page('Wikipedia en catalan · Caridad del Río', 'https://ca.wikipedia.org/wiki/Caridad_del_R%C3%ADo_Hern%C3%A1ndez')] },
  { key: 'lecarpentier-honneur', target: '186', name: 'Pierre Constant LECARPENTIER', kind: 'archive', title: 'Dossier de la Légion d’honneur de Pierre Constant Lecarpentier',
    detail: 'L’index Geneanet recense un dossier de la Légion d’honneur au nom de Pierre Constant Lecarpentier. Il nomme son épouse Marguerite Charlotte Marie Isabelle Dudouyt et place le mariage en 1908, l’année qui suit la mort de Paul Joseph Marie Mauviel, autre époux de la fiche de Marguerite. La naissance en 1877 à Cherbourg et le décès en 1951 concordent avec la fiche.',
    caution: 'Index agrégé et source unique : consulter le dossier original dans la base Léonore des Archives nationales. Les lieux (Cherbourg, Granville) sont attribués avec incertitude et les jours ne sont pas confirmés. Aucun champ n’est modifié.',
    refs: [page('Geneanet · Index Lecarpentier, Pierre Constant', 'https://en.geneanet.org/fonds/individus/?go=1&nom=LECARPENTIER&prenom=Pierre+Constant&size=50')] },
  { key: 'martens-orsay', target: '899', name: 'Ernest Edouard MARTENS', kind: 'archive', title: 'Ernest Edouard Martens, peintre · notice du musée d’Orsay',
    detail: 'La notice indique Ernest Edouard Martens, 1865-1926, né à Paris, qui a figuré au Salon des Artistes Français dont il est membre depuis 1905. La fiche porte la profession d’artiste peintre, la naissance à Paris et les mêmes années.',
    caution: 'La notice ne cite ni son épouse Emma Lucie Nathan ni ses parents, et ni le jour de naissance ni le lieu de décès ne figurent dans l’extrait relevé. Notice d’art : aucune date n’est modifiée.',
    refs: [page('Musée d’Orsay · Ernest Edouard Martens', 'https://www.musee-orsay.fr/en/ressources/artists-personalities-catalog/ernest-edouard-martens-17776')] },
  { key: 'kinsbourg-1942', target: '864', name: 'Roger KINZSBOURG', kind: 'date', field: 'deathDateRaw', from: 'JUL 1942', to: '28 JUL 1942',
    detail: 'Le Journal officiel du 11 janvier 1995 et le Service historique de la Défense donnent le décès au 28 juillet 1942. La ville de Remiremont relève cette date sur la sépulture. La naissance du 22 août 1890 à Remiremont concorde.',
    caution: 'Date administrative. Claudine Cardon-Hamet retient le 27 et Mémoire Vive évoque le 19 ou le 27. Le lieu et le nom de famille restent inchangés.',
    refs: [page('Service historique de la Défense · dossier Kinsbourg, Roger, Alexandre', 'https://www.servicehistorique.sga.defense.gouv.fr/ark/127996'),officiel,remiremont,convoi,memoire] },
  { key: 'samuel-coriat', ...coriat, kind: 'parent', sex: 'M', given: 'Samuel', surname: 'CORIAT',
    detail: 'Deux arbres Geneanet donnent Samuel Coriat, 1844-1899, pour père de Judas Léon Coriat, né à Oran le 30 janvier 1876 et mort le 29 août 1951. L’un d’eux le marie en 1906 à Marguerite Hélène Haguenauer, ce que confirment une fiche Geni et la fiche, mariage du 13 décembre 1906.',
    caution: 'L’arbre dgordon fédère des familles juives d’Algérie : les deux arbres peuvent partager une source. Une fiche Geni mentionne aussi un Judas, frère d’Isaac et fils de Salomon Coriat, probablement un homonyme. Vérifier l’acte de naissance d’Oran.',
    refs: [pierrebenoliel, dgordon, haguenauerGeni] },
  { key: 'meriem-serfaty', ...coriat, kind: 'parent', sex: 'F', given: 'Meriem', surname: 'SERFATY',
    hold: 'Une seule généalogie pour la mère.',
    detail: 'Seul l’arbre dgordon donne Meriem, dite Mery, Serfaty pour épouse de Samuel Coriat et mère de Judas.',
    caution: 'Vérifier le mariage de Samuel Coriat et la graphie du nom de la mère dans les actes d’Oran.', refs: [dgordon] },
  { key: 'alexandre-picard', ...picard, kind: 'parent', sex: 'M', given: 'Alexandre', surname: 'PICARD',
    hold: 'Une seule généalogie, sans acte cité.',
    detail: 'L’arbre de Sylvie Gavand classe Renée Picard, 1886-1973, mariée en 1906 à Pierre Salomon Haguenauer, 1882-1945, parmi les enfants d’Alexandre Picard, né en 1860. Le mariage de 1906 et les années concordent avec la fiche.',
    caution: picardCheck, refs: [picardTree] },
  { key: 'melanie-michel', ...picard, kind: 'parent', sex: 'F', given: 'Mélanie', surname: 'MICHEL',
    hold: 'Une seule généalogie, sans acte cité.',
    detail: 'Le même arbre donne Mélanie Michel, née en 1863, pour épouse d’Alexandre Picard et mère de Renée.',
    caution: picardCheck, refs: [picardTree] },
  { key: 'abraham-dreyfus', ...dreyfus, kind: 'parent', sex: 'M', given: 'Abraham', surname: 'DREYFUS',
    hold: dreyfusHold, detail: dreyfusDetail, caution: dreyfusCaution, refs: dreyfusTrees },
  { key: 'alice-levy-breisacher', ...dreyfus, kind: 'parent', sex: 'F', given: 'Alice', surname: 'LEVY-BREISACHER',
    hold: dreyfusHold, detail: dreyfusDetail, caution: dreyfusCaution, refs: dreyfusTrees },
];
