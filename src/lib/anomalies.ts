import type { PersonRecord } from './gedcom-store';

export type AnomalySeverity = 'err' | 'warn' | 'info';

export type AnomalyKind =
  | 'death-before-birth'
  | 'future-birth'
  | 'age-at-death'
  | 'born-before-parent'
  | 'parent-too-close'
  | 'parent-too-old'
  | 'estimated-birth'
  | 'spouse-gap'
  | 'homonym'
  | 'no-source'
  | 'no-birth-place'
  | 'no-parents'
  | 'no-death-date'
  | 'no-birth-date';

const SEVERITY: Record<AnomalyKind, AnomalySeverity> = {
  'death-before-birth': 'err',
  'future-birth': 'err',
  'age-at-death': 'err',
  'born-before-parent': 'err',
  'parent-too-close': 'err',
  'parent-too-old': 'warn',
  'estimated-birth': 'warn',
  'spouse-gap': 'warn',
  homonym: 'info',
  'no-source': 'info',
  'no-birth-place': 'info',
  'no-parents': 'info',
  'no-death-date': 'info',
  'no-birth-date': 'info',
};

export interface Anomaly {
  id: string;
  personId: string;
  name: string;
  kind: AnomalyKind;
  severity: AnomalySeverity;
  message: string;
}

export interface CompletionKind {
  kind: AnomalyKind;
  label: string;
  hint: string;
}

export const COMPLETION_KINDS: readonly CompletionKind[] = [
  { kind: 'no-source', label: 'Sans source', hint: 'Ajouter une référence (acte, registre, témoignage) dans l’onglet Sources de la fiche.' },
  { kind: 'no-birth-place', label: 'Sans lieu de naissance', hint: 'Renseigner la commune de naissance.' },
  { kind: 'no-parents', label: 'Sans parents connus', hint: 'Extrémités de l’arbre : autant de pistes pour vos recherches d’ancêtres.' },
  { kind: 'no-death-date', label: 'Sans date de décès', hint: 'Personnes nées il y a plus de 30 ans dont le décès n’est pas renseigné.' },
  { kind: 'no-birth-date', label: 'Sans date de naissance', hint: 'Renseigner au moins l’année, même estimée.' },
  { kind: 'homonym', label: 'Homonymes', hint: 'Même prénom et même nom : vérifier qu’il ne s’agit pas de doublons.' },
];

export type AnomalyPerson = Pick<
  PersonRecord,
  'id' | 'displayName' | 'givenNames' | 'surname' | 'birthYear' | 'deathYear' | 'birthDateRaw' | 'deathDateRaw' | 'birthPlace' | 'birthPlaceFull'
>;

export interface AnomalyInput {
  persons: readonly AnomalyPerson[];
  personsById: ReadonlyMap<string, AnomalyPerson>;
  childToParents: ReadonlyMap<string, readonly string[]>;
  spouseRelations: ReadonlyMap<string, readonly { spouseId: string }[]>;
  hasSources: (personId: string) => boolean;
  currentYear: number;
}

const SEVERITY_ORDER: Record<AnomalySeverity, number> = { err: 0, warn: 1, info: 2 };

export function normalizeName(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

export function computeAnomalies(input: AnomalyInput): { anomalies: Anomaly[]; homonymGroups: number } {
  const { persons, personsById, childToParents, spouseRelations, hasSources, currentYear } = input;
  const anomalies: Anomaly[] = [];
  let uid = 0;
  const push = (p: AnomalyPerson, kind: AnomalyKind, message: string) => {
    anomalies.push({ id: String(uid++), personId: p.id, name: p.displayName, kind, severity: SEVERITY[kind], message });
  };

  const nameGroups = new Map<string, AnomalyPerson[]>();
  for (const p of persons) {
    const first = p.givenNames.split(/[,\s]+/)[0];
    if (!first || !p.surname) continue;
    const key = `${normalizeName(first)}_${normalizeName(p.surname)}`;
    if (!nameGroups.has(key)) nameGroups.set(key, []);
    nameGroups.get(key)!.push(p);
  }

  const isParentAndChild = (a: string, b: string) =>
    (childToParents.get(a) ?? []).includes(b) || (childToParents.get(b) ?? []).includes(a);

  let homonymGroups = 0;
  for (const group of nameGroups.values()) {
    if (group.length < 2) continue;
    let flagged = false;
    for (const p of group) {
      const others = group.filter(o => o.id !== p.id && !isParentAndChild(p.id, o.id));
      if (!others.length) continue;
      flagged = true;
      const label = others.map(o => o.displayName + (o.birthYear ? ` (${o.birthYear})` : '')).join(', ');
      push(p, 'homonym', `Homonyme de : ${label}`);
    }
    if (flagged) homonymGroups++;
  }

  for (const p of persons) {
    if (!hasSources(p.id)) push(p, 'no-source', 'Aucune source structurée enregistrée : ajouter une référence dans Sources.');
    const birthY = p.birthYear ? parseInt(p.birthYear) : null;
    const deathY = p.deathYear ? parseInt(p.deathYear) : null;

    if (birthY && deathY && deathY < birthY) {
      push(p, 'death-before-birth', `Décès (${deathY}) avant la naissance (${birthY})`);
    }

    if (birthY && birthY > currentYear) {
      push(p, 'future-birth', `Naissance dans le futur : ${birthY}`);
    }

    if (birthY && deathY && deathY - birthY > 120) {
      push(p, 'age-at-death', `Âge au décès anormalement élevé : ${deathY - birthY} ans`);
    }

    if (birthY) {
      for (const parentId of childToParents.get(p.id) ?? []) {
        const parent = personsById.get(parentId);
        if (!parent) continue;
        const parentBirthY = parent.birthYear ? parseInt(parent.birthYear) : null;
        if (!parentBirthY) continue;
        const gap = birthY - parentBirthY;
        if (gap < 0) {
          push(p, 'born-before-parent', `Né(e) avant son parent ${parent.displayName} (${parentBirthY})`);
        } else if (gap < 10) {
          push(p, 'parent-too-close', `Seulement ${gap} an${gap !== 1 ? 's' : ''} de différence avec le parent ${parent.displayName}`);
        } else if (gap > 80) {
          push(p, 'parent-too-old', `Parent ${parent.displayName} avait ${gap} ans à la naissance (peu probable)`);
        }
      }
    }

    if (p.birthDateRaw && /^(ABT|EST|CAL|BEF|AFT)\b/i.test(p.birthDateRaw.trim())) {
      push(p, 'estimated-birth', `Date de naissance estimée : ${p.birthDateRaw}`);
    }

    if (birthY) {
      for (const rel of spouseRelations.get(p.id) ?? []) {
        const spouse = personsById.get(rel.spouseId);
        if (!spouse?.birthYear) continue;
        const spouseBirthY = parseInt(spouse.birthYear);
        const gap = Math.abs(birthY - spouseBirthY);
        if (gap > 50 && p.id < rel.spouseId) {
          push(p, 'spouse-gap', `Écart de ${gap} ans avec le conjoint ${spouse.displayName} (${spouseBirthY})`);
        }
      }
    }

    if (!p.birthDateRaw && !p.birthYear) {
      push(p, 'no-birth-date', 'Aucune date de naissance renseignée');
    }

    if (!p.birthPlace && !p.birthPlaceFull) {
      push(p, 'no-birth-place', 'Lieu de naissance inconnu');
    }

    if (!p.deathYear && !p.deathDateRaw && birthY && currentYear - birthY > 30) {
      const age = currentYear - birthY;
      push(
        p,
        'no-death-date',
        age > 110 ? `Aucune date de décès — né(e) il y a ${age} ans, certainement décédé(e)` : 'Aucune date de décès — statut inconnu',
      );
    }

    if (!(childToParents.get(p.id) ?? []).length) {
      push(p, 'no-parents', "Aucun parent connu dans l'arbre");
    }
  }

  const sortKey = new Map(
    persons.map(p => {
      const surname = normalizeName(p.surname);
      const unknown = /^[\s?!.*_-]*$/.test(surname);
      return [p.id, `${unknown ? 1 : 0} ${surname} ${normalizeName(p.givenNames)}`] as const;
    }),
  );
  anomalies.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      (sortKey.get(a.personId) ?? '').localeCompare(sortKey.get(b.personId) ?? '', 'fr') ||
      a.name.localeCompare(b.name, 'fr'),
  );
  return { anomalies, homonymGroups };
}

export function searchAnomalies(anomalies: readonly Anomaly[], query: string): Anomaly[] {
  const tokens = normalizeName(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return [...anomalies];
  return anomalies.filter(a => {
    const name = normalizeName(a.name);
    return tokens.every(t => name.includes(t));
  });
}

export interface PersonAnomalies {
  personId: string;
  name: string;
  items: Anomaly[];
}

export function groupByPerson(anomalies: readonly Anomaly[]): PersonAnomalies[] {
  const groups = new Map<string, PersonAnomalies>();
  for (const a of anomalies) {
    const group = groups.get(a.personId) ?? { personId: a.personId, name: a.name, items: [] };
    group.items.push(a);
    groups.set(a.personId, group);
  }
  return [...groups.values()];
}

export function paginate<T>(items: readonly T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  return { items: items.slice((current - 1) * size, current * size), page: current, pages, total: items.length };
}
