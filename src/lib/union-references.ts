// Contextual references, separate from the family's approved records.
// Match the family AND both partners, regardless of which profile is open.
export interface UnionReference {
  title: string; url: string; note: string; tentative?: boolean;
}
const article = {
  title: 'Soledad Bengoechea · Catxipanda, 30 mars 2023',
  url: 'https://catxipanda.tothistoria.cat/blog/2023/03/30/algunes-mai-tornaren-una-mirada-a-les-milicianes-catalanes-2-per-soledad-bengoechea/',
};
const references: Record<string, UnionReference> = {
  '1063/197/213': {
    title: 'Maisons de Strasbourg · mariage n° 678, Strasbourg, 1868',
    url: 'https://www.maisons-de-strasbourg.fr/vieille-ville/s/rue-de-schiltigheim/12-rue-de-schiltigheim/',
    note: 'La transcription situe le contrat le 21 décembre et le mariage le 22. Le fichier familial indique le 28. Comparer les jours avec l’acte original.',
  },
  '1291/864/865': {
    title: 'Ville de Remiremont · exposition, page 31 du PDF',
    url: 'https://www.remiremont.fr/wp-content/files/2023/10/ville-de-remiremont-culture-expo_juif_remiremont_vf.pdf#page=31',
    note: 'Le dossier municipal signale un premier mariage avec Hélène Lévy en 1920 à Strasbourg puis un mariage avec Alice Gertrude Louise Weiss à Spada en 1933. Vérifier les mentions marginales sur l’acte de naissance de Roger.',
  },
  '1221/888/924': {
    title: 'Archives de Paris · registres à consulter, Paris 6ᵉ et 11ᵉ',
    url: 'https://archives.paris.fr/archives-numerisees/etat-civil-de-paris/etat-civil-a-partir-de-1860/actes-detat-civil',
    note: 'Le GEDCOM mentionne aussi le 25 mars 1901 pour le mariage de Fernand Nathan et Renée Aaron à Paris 6ᵉ (famille 1222), suivi d’un divorce en janvier 1913. Le 11 février 1913 à Paris 11ᵉ paraît donc plus plausible pour Hélène Loeb (famille 1221). Comparer les deux actes avant de retenir cette date.',
  },
  '1220/911/924': {
    title: 'Archives de Paris · naissance et reconnaissance à vérifier',
    url: 'https://archives.paris.fr/archives-numerisees/etat-civil-de-paris/etat-civil-a-partir-de-1860/actes-detat-civil',
    note: 'Le statut de la famille 1220 indique un mariage, mais la note de Laurence Monaque le conteste. La fiche du fils (923) cite sa naissance à Paris 14ᵉ en 1896, acte 867, et une reconnaissance à Paris 6ᵉ le 16 février 1901, acte 493. La filiation ne suffit pas à établir un mariage.',
    tentative:true,
  },
  '1018/66/67': {
    ...article,
    note: 'La section sur Caridad del Río date le mariage du 7 janvier 1911 et décrit la rupture du couple. Le nom de Pablo y figure sous la forme Pau Mercader Medina. L’acte de mariage reste à consulter.',
  },
  '6588/425/66': {
    ...article,
    note: 'Le récit rapporte une relation avec l’aviateur Louis Delrieu. La rencontre est située en 1919. Cette date ne prouve ni le début de la vie commune ni un mariage.',
  },
  '1155/473/66': {
    title: 'Le Leyzou · La vie de Maurice Pierre Rabatel, mars 2024',
    url: 'https://journal-savignacsurleyze.blogspot.com/2024/03/',
    note: 'Le journal de Savignac-sur-Leyze situe leur vie commune à Panissou entre 1934 et 1936. Maurice Pierre Rabatel y est aussi appelé Pierre Larsen.',
  },
  '6590/6580/66': {
    title: 'Geneanet · Jacques Denègre, arbres jdudouyt et vouniou',
    url: 'https://www.geneanet.org/fonds/individus/?go=1&nom=DEN%C3%88GRE&prenom=Jacques&size=50',
    note: 'Le fichier familial indique un concubinage. Deux arbres mentionnent ce couple, mais ils peuvent avoir une source commune. La relation et la date de 1922 restent à confirmer.',
    tentative: true,
  },
};

export function unionReference(familyId: string, a: string, b: string): UnionReference | undefined {
  return references[[familyId, ...[a, b].sort()].join('/')];
}
