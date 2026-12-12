/** Completeness indicators, not a proof of historical accuracy. */
export function catalogQuality(people: readonly { id: string; birthYear?: string; birthPlace?: string; birthLat?: number; birthLon?: number }[], sourced: ReadonlySet<string>) {
  const validYear = (year?: string) => !!year && /^\d{4}$/.test(year);
  const knownBirthPlaces = people.filter(p => !!p.birthPlace?.trim());
  const located = knownBirthPlaces.filter(p => typeof p.birthLat === 'number' && typeof p.birthLon === 'number' && Number.isFinite(p.birthLat) && Number.isFinite(p.birthLon) && Math.abs(p.birthLat) <= 90 && Math.abs(p.birthLon) <= 180);
  return [
    { label: 'Année de naissance renseignée', count: people.filter(p => validYear(p.birthYear)).length, total: people.length, href: '/anomalies' },
    { label: 'Lieu de naissance renseigné', count: knownBirthPlaces.length, total: people.length, href: '/anomalies' },
    { label: 'Au moins une source structurée', count: people.filter(p => sourced.has(p.id)).length, total: people.length, href: '/anomalies?severity=info' },
    { label: 'Lieux de naissance géolocalisés (par fiche)', count: located.length, total: knownBirthPlaces.length, href: '/admin/geocode' },
  ];
}
