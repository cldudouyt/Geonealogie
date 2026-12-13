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
    caution: 'Le jour du décès ne figure que dans cet arbre : l’index INSEE ne donne que l’année. Rechercher la mention du décès en marge de l’acte de naissance ou le fichier INSEE des décès. Seul le jour est ajouté, l’année reste celle de la fiche.',
    refs: [ladolphe, hauserIndex] },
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
    caution: 'Les généalogies peuvent partager une source. Consulter l’acte de naissance de Paris 8ᵉ avant de modifier l’année de la fiche.',
    refs: [friedel, mariannGeni] },
];
