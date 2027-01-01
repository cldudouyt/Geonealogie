import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];
export const remiremont: Ref = ['Ville de Remiremont · exposition, page 31 du PDF', 'https://www.remiremont.fr/wp-content/files/2023/10/ville-de-remiremont-culture-expo_juif_remiremont_vf.pdf#page=31'];
export const convoi: Ref = ['Claudine Cardon-Hamet · Roger Alexandre Kinsbourg', 'https://deportes-politiques-auschwitz.fr/2010/07/kinsbourg-roger-alexandre/'];
export const memoire: Ref = ['Mémoire Vive · dossier 46287', 'https://www.memoirevive.org/roger-alexandre-kinsbourg-46287/'];
export const officiel: Ref = ['Journal officiel · arrêté du 10 novembre 1994', 'https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000001975201'];
const vosges: Ref = ['AD 88 · ouvrir la recherche d’état civil', 'https://recherche-archives.vosges.fr/archive/recherche/etatcivil/n:2'];
const naissance: Ref = ['Relevé de l’acte n° 111 · Mohelbuch d’Aron Lévy, entrée 133', 'https://www.judaisme-alsalor.fr/traditio/naissanc/moh-levy/mohelb.htm'];
const arbre: Ref = ['Alain Guggenheim · branche Güntzburger', 'https://gw.geneanet.org/alanguggenheim?lang=fr&m=N&v=guntzburger'];
const alsace: Ref = ['Archives d’Alsace · accès aux registres du Bas-Rhin', 'https://archives67.alsace.eu/n/archives-numerisees/n:124'];
const strasbourg: Ref = ['Archives de Strasbourg · état civil', 'https://archives.strasbourg.eu/archive/recherche/etatcivil/n:238'];
const actes: Ref = ['Maisons de Strasbourg · transcriptions, 12 rue de Schiltigheim', 'https://www.maisons-de-strasbourg.fr/vieille-ville/s/rue-de-schiltigheim/12-rue-de-schiltigheim/'];
const roger = {target:'864',name:'Roger KINZSBOURG'};
const anatole = {target:'research-anatole-kinsbourg',name:'Anatole David KINSBOURG'};
const alphonse = {target:'research-alphonse-kinsbourg',name:'Alphonse KINSBOURG'};
const naissanceRoger = {
  ...roger,
  locator:'Vosges · Remiremont · naissances du 22 août 1890 et jours suivants',
  detail:'Les deux biographies donnent les mêmes parents à Roger, né à Remiremont le 22 août 1890. Son mariage avec Hélène Lévy en 1920 et leur fille Huguette concordent avec l’arbre. Le dossier municipal reproduit la sépulture familiale.',
  caution:'Kinzsbourg dans le fichier, Kinsbourg dans ces sources. L’acte de naissance reste à lire. La graphie de Roger sera conservée.',
  refs:[convoi,memoire,remiremont,vosges],
};
const naissanceAnatole = {
  ...anatole,
  locator:'AD 88 · Remiremont · 4E390/21-61720 · naissances 1858 · acte 111 · vue 19/35',
  detail:'Le relevé du 19 avril 1858 donne pour parents à Anatole-David Guntzburger dit Kinsbourg le médecin Alphonse et Marie Amélie Bloch. La date de naissance et le nom d’usage concordent avec la sépulture du médecin Anatole, époux d’Aline Weil.',
  caution:'Cote et filiation relevées dans l’édition du Mohelbuch. Comparer à l’image originale, notamment pour le nom Guntzburger dit Kinsbourg. Le nom d’usage est proposé ici.',
  refs:[naissance,remiremont,arbre,vosges],
};
const ascendance = {
  ...alphonse,
  locator:'Vosges · Remiremont · mariage Kinsbourg et Bloch à rechercher autour de 1856',
  detail:'La ville de Remiremont présente le médecin Alphonse comme fils de David. L’arbre Guggenheim le rattache au couple David et Catherine. L’entrée 133 du Mohelbuch identifie Catherine Grumbach comme grand-mère paternelle d’Anatole.',
  caution:'Les noms Güntzburger, Guntzburger et Kinsbourg apparaissent selon les documents. Le mariage et la naissance d’Alphonse restent à contrôler.',
  hold:'Cite un acte qui nomme ce parent d’Alphonse avant de rattacher cette génération.',
  refs:[['Ville de Remiremont · histoire des Kinsbourg, page 5 du PDF',remiremont[1].replace('#page=31','#page=5')] as Ref,arbre,naissance,vosges],
};

export const registers: Proposal[] = [
  {...naissanceRoger,key:'anatole-kinsbourg',kind:'parent',sex:'M',given:'Anatole David',surname:'KINSBOURG'},
  {...naissanceRoger,key:'aline-weil',kind:'parent',sex:'F',given:'Aline',surname:'WEIL'},
  {...naissanceAnatole,key:'alphonse-kinsbourg',kind:'parent',sex:'M',given:'Alphonse',surname:'KINSBOURG'},
  {...naissanceAnatole,key:'marie-amelie-bloch',kind:'parent',sex:'F',given:'Marie Amélie',surname:'BLOCH'},
  {...ascendance,key:'david-kinsbourg',kind:'parent',sex:'M',given:'David',surname:'KINSBOURG'},
  {...ascendance,key:'catherine-grumbach',kind:'parent',sex:'F',given:'Catherine',surname:'GRUMBACH'},
  {...roger,key:'roger-remiremont',kind:'archive',title:'La sépulture familiale et les deux mariages de Roger',
   locator:'Remiremont · cimetière israélite · exposition municipale, page 31 du PDF',
   detail:'La ville rapporte deux mentions sur l’acte de naissance. Roger a épousé Hélène Lévy à Strasbourg en 1920, puis Alice Gertrude Louise Weiss à Spada en 1933. Mémoire Vive date le second mariage du 8 février.',
   caution:'Le lien ouvre la photographie dans son contexte. Vérifier les mentions marginales avant de créer une autre union. Aucune union ajoutée.',refs:[remiremont,memoire,convoi,vosges]},
  {...anatole,key:'anatole-1858',kind:'date',field:'birthDateRaw',from:'',to:'19 APR 1858',
   locator:naissanceAnatole.locator,detail:'Le relevé de naissance et la notice du cimetière donnent la même date pour Anatole David, médecin à Remiremont.',
   caution:'Acte cité dans un relevé. La date de la cérémonie, le 26 avril, est distincte de celle de la naissance.',refs:[naissance,remiremont,vosges]},
  {key:'clotilde-inventaire',target:'98',name:'Clotilde WEILL',kind:'archive',title:'Clotilde parmi les quatre héritiers de Nanette Lévy',
   locator:'Strasbourg 4 (127) · Me Auguste Weiss · inventaire du 24 décembre 1867',
   detail:'La transcription désigne Abraham Weill comme père de Clotilde, née le 2 novembre 1856, et Nanette Lévy comme sa mère. Elle nomme également Isidore, Eugénie et Camille. La vente du 13 juillet 1871 rappelle la composition de la famille.',
   caution:'Transcriptions consultées. Vérifier l’original auprès des Archives d’Alsace. La date de naissance de Camille diffère selon les documents.',refs:[actes,alsace]},
  {key:'isaac-wolfisheim',target:'447',name:'Isaac WEILL',kind:'date',field:'birthDateRaw',from:'1820',to:'7 JUN 1820',
   locator:'Bas-Rhin · Wolfisheim · mariage du 3 février 1852 · acte 1',
   detail:'La transcription du mariage d’Isac Weil avec Adèle Auscher donne sa naissance et ses parents Benjamin Weil et Bina Gross. Ce couple figure aussi dans le mariage d’Abraham en 1853. Les deux hommes sont cités comme frères lors de la vente d’un immeuble.',
   caution:'L’acte de mariage indique colporteur et la fiche indique maçon. Vérifier la naissance à Wolfisheim avant validation. La profession restera inchangée.',refs:[actes,alsace]},
  {key:'abraham-deux-mariages',target:'197',name:'Abraham WEILL',kind:'archive',title:'Les deux mariages d’Abraham avec les sœurs Lévy',
   locator:'Wolfisheim · mariage 6 de 1853 · Strasbourg · mariage 678 de 1868',
   detail:'Les transcriptions des deux mariages donnent les mêmes parents à Nanette et Eugénie, Mathieu Lévy et Rosine Lévy. Le second acte désigne Abraham comme veuf de Nanette. Clotilde et Bernard sont donc demi-sœur et demi-frère par leur père, et cousins germains par leurs mères.',
   caution:'La transcription situe le second mariage le 22 décembre 1868, le fichier le 28. Le contrat est daté du 21. Vérifier l’acte 678 avant correction. Les dates de l’arbre restent inchangées.',refs:[actes,strasbourg,alsace]},
  {key:'rosette-isaac',target:'551',name:'Rosette HAGUENAUER',kind:'archive',title:'Trois générations dans la notice du grand rabbin Isaac Lévy',
   locator:'Bas-Rhin · Marmoutier · naissance d’Isaac Lévy, 20 janvier 1835',
   detail:'Le dictionnaire de la Fédération des sociétés d’histoire et d’archéologie d’Alsace nomme Rosette, fille du rabbin Jacob, et Ulric Félix Lévy comme parents d’Isaac. Les dates de naissance et de décès de Rosette correspondent à sa fiche.',
   caution:'La notice et l’arbre divergent sur le jour de naissance du père et le jour de décès du fils. La proposition ajoute uniquement la notice.',refs:[['Fédération des sociétés d’histoire et d’archéologie d’Alsace · Isaac Lévy','https://www.alsace-histoire.org/netdba/levy-isaac/'],alsace]},
];
