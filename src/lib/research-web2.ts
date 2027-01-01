import type { Proposal } from './research-catalog';

type Ref = Proposal['refs'][number];
const tree = (label: string, query: string): Ref => [label, 'https://gw.geneanet.org/' + query];
const page = (label: string, url: string): Ref => [label, url];

const hauser = { target: '112', name: 'Daniel HAUSER' };
const ladolphe = tree('ladolphe1 · Daniel Hauser', 'ladolphe1?lang=en&n=hauser&nz=abbou&p=daniel&pz=esther');
const lionelGeni = page('Geni · Lionel Hauser', 'https://www.geni.com/people/Lionel-Hauser/6000000032448024311');
const jeanneGeni = page('Geni · Jeanne Hauser, née Schwenk', 'https://www.geni.com/people/Jeanne-Hauser/6000000031976932844');
const hauserIndex = page('Geneafrance · Hauser, décès INSEE', 'https://geneafrance.com/?n=HAUSER');
const hauserDetail = 'Deux généalogies, Geni et l’arbre ladolphe1, donnent pour parents à Daniel Hauser, né à Paris le 1er mai 1908, le banquier Lionel Hauser, né à Gibraltar le 8 octobre 1868 et mort à Monfavet en 1958, et Jeanne Schwenk, née à Paris le 30 juin 1883 et morte à Monfavet en 1958. La naissance du 1er mai 1908 concorde avec la fiche.';
const hauserCaution = 'Les deux généalogies peuvent partager une source et aucune pièce officielle n’a été vue. Wikidata décrit Lionel Hauser, banquier et collectionneur, sans citer sa famille. Vérifier l’acte de naissance de Daniel, Paris 16ᵉ, 1908, qui nomme ses parents.';

const schnapper = { target: '973', name: 'Marianne SCHNAPPER' };
const friedel = tree('jfriedel · Marianne Sarah Schnapper', 'jfriedel?lang=en&n=schnapper&oc=0&p=marianne+sarah');
const mariannGeni = page('Geni · Marianne Sarah Haguenau', 'https://www.geni.com/people/Marianne-Sarah-Haguenau/6000000002764979145');
const schnapperDetail = 'L’arbre jfriedel et Geni identifient Marianne Sarah Schnapper, mariée à Paris 17ᵉ le 9 mars 1921 à Jacques Haguenau, 1888-1985, fils de David Haguenau et de Régine Trénel, et décédée à Paris le 26 juillet 1982, comme sur la fiche. Ils lui donnent pour parents Edouard Schnapper, 1854-1928, appelé Sally David Edouard sur Geni, et Adèle Amschel, 1867-1927.';
const schnapperCaution = 'Les deux généalogies peuvent partager une source. Le nom de la mère varie : Amschel sur l’arbre, Schnapper sur Geni, sans doute un nom d’épouse. Vérifier l’acte de mariage du 9 mars 1921, qui nomme les parents.';

export const web2Research: Proposal[] = [
  { key: 'daniel-hauser-1999', ...hauser, kind: 'date', field: 'deathDateRaw', from: '1999', to: '15 SEP 1999',
    detail: 'L’arbre ladolphe1 donne Daniel Hauser, ingénieur, né le 1er mai 1908 et mort le 15 septembre 1999, marié le 26 novembre 1931. L’index INSEE de Geneafrance donne la naissance en 1908 à Paris 16ᵉ et le décès en 1999 à Marseille 8ᵉ.',
    caution: 'Le fichier Insee deces-1999.txt confirme le 15 septembre 1999 à Marseille 8e, acte 1501. La copie de cet acte reste à demander.',
    refs: [ladolphe, hauserIndex, page('Insee · deces-1999.txt · 13208 · acte 1501','https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees')] },
  { key: 'lionel-hauser', ...hauser, kind: 'parent', sex: 'M', given: 'Lionel', surname: 'HAUSER',
    detail: hauserDetail, caution: hauserCaution,
    refs: [lionelGeni, ladolphe, page('Wikidata · Lionel Hauser', 'https://www.wikidata.org/wiki/Q55497069')] },
  { key: 'jeanne-schwenk', ...hauser, kind: 'parent', sex: 'F', given: 'Jeanne', surname: 'SCHWENK',
    detail: hauserDetail, caution: hauserCaution, refs: [jeanneGeni, lionelGeni, ladolphe] },
  { key: 'edouard-schnapper', ...schnapper, kind: 'parent', sex: 'M', given: 'Edouard', surname: 'SCHNAPPER',
    detail: schnapperDetail, caution: schnapperCaution, refs: [friedel, mariannGeni] },
  { key: 'adele-amschel', ...schnapper, kind: 'parent', sex: 'F', given: 'Adèle', surname: 'AMSCHEL',
    detail: schnapperDetail, caution: schnapperCaution, refs: [friedel, mariannGeni] },
  { key: 'marianne-1893', ...schnapper, kind: 'date', field: 'birthDateRaw', from: '19 JAN 1895', to: '19 JAN 1893',
    hold: 'Dates concurrentes, 1893 ou 1895.',
    detail: 'Les deux mêmes généalogies donnent Marianne Schnapper née le 19 janvier 1893 à Paris 8ᵉ. La fiche indique le 19 janvier 1895 : le jour et le mois sont identiques, seule l’année diffère.',
    caution: 'Le fichier Insee donne aussi le 19 janvier 1893 et le décès du 26 juillet 1982. Consulter la naissance à Paris 8e pour trancher.',
    refs: [friedel, mariannGeni, page('Insee · deces-1982.txt · 75110 · acte 1184','https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees')] },
  { key: 'isaac-levy-rabbin', target: '556', name: 'Isaac LEVY', kind: 'archive', title: 'Isaac Lévy, grand-rabbin · Jewish Encyclopedia',
    detail: 'L’article de la Jewish Encyclopedia consacré au rabbin Isaac Lévy le dit né à Marmoutier le 20 janvier 1835, comme la fiche, qui lui donne la profession de grand-rabbin. Encyclopedia.com présente une notice au même nom.',
    caution: 'L’article, publié au début du XXᵉ siècle, ne cite ni son épouse Pauline Goldschmidt ni ses parents Félix Ulrich Lévy et Rosette Haguenauer. Encyclopedia.com reprend probablement le même texte : ce ne sont pas deux sources indépendantes. Aucun champ n’est modifié.',
    refs: [page('Jewish Encyclopedia · Lévy, Isaac', 'https://www.jewishencyclopedia.com/articles/9888-levy-isaac'),
      page('Encyclopedia.com · Levy, Isaac', 'https://encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/levy-isaac')] },
  { key: 'scheid-avocate', target: '746', name: 'Lucienne SCHEID', kind: 'archive', title: 'Lucienne Scheid-Levillion, avocate · Wikipedia',
    detail: 'L’article de Wikipedia décrit Lucienne Scheid-Levillion, avocate, née le 26 novembre 1911 à Strasbourg et morte le 16 août 1991 à Castelnau-Magnoac, radiée du barreau de Paris en 1941 parce que juive et remariée en 1957 avec Roger Levillion. Naissance, décès et second mariage concordent avec la fiche.',
    caution: 'Wikidata donne le décès au 10 août 1991 et Wikipedia au 16 : la fiche indique le 16 août et reste inchangée. L’époux est écrit Levillion, avec deux l, dans l’article et Levilion sur la fiche. Article de synthèse, à comparer à des sources primaires.',
    refs: [page('Wikipedia · Lucienne Scheid-Levillion', 'https://fr.wikipedia.org/wiki/Lucienne_Scheid-Levillion'), page('Wikidata · Lucienne Scheid-Levillion', 'https://www.wikidata.org/wiki/Q62075723')] },
  { key: 'leopold-levy-1928', target: '881', name: 'Leopold LEVY', kind: 'date', field: 'deathDateRaw', from: '1927', to: '1928',
    hold: 'Dates concurrentes, 1927 ou 1928.',
    detail: 'L’arbre rom34 donne Léopold Lévy, 1866-1928, marié en 1897 à Esther Haguenauer, 1872-1967. La naissance en 1866 et le mariage de 1897 concordent avec la fiche, qui indique 1927 à Strasbourg.',
    caution: 'Source unique : l’arbre rohan10 ne donne pas de décès. Consulter l’acte de décès de Strasbourg avant de modifier l’année. Le lieu reste inchangé.',
    refs: [tree('rom34 · Famille Levy', 'rom34?lang=fr&m=N&v=LEVY'), tree('rohan10 · Famille Levy', 'rohan10?lang=en&m=N&v=levy')] },
  { key: 'lucette-coullet-1917', target: '645', name: 'Lucette COULLET', kind: 'date', field: 'birthDateRaw', from: '', to: '1917',
    hold: 'Identité à confirmer : la page ne cite ni conjoint ni parents.',
    detail: 'L’index INSEE de Geneafrance recense Lucette Denise Coullet, née en 1917 à Alger et morte en 1994 à Saint-Maurice. Le décès en 1994 concorde avec la fiche.',
    caution: 'Le fichier Insee donne le 23 octobre 1994 à Saint-Maurice pour Michel Samuel Coriat et Lucette Denise Coullet, actes 143 et 144. Les numéros consécutifs ne suffisent pas à établir le mariage.',
    refs: [page('Insee · deces-1994.txt · 94069 · actes 143 et 144','https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees'),page('Geneafrance · Coullet, décès INSEE', 'https://geneafrance.com/?n=coullet')] },
];
