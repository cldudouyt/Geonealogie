import type { PersonRecord } from './gedcom-store';

export type AnomalySeverity = 'err' | 'warn' | 'info';

export interface Anomaly {
  id: string;
  personId: string;
  name: string;
  severity: AnomalySeverity;
  message: string;
}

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
  const push = (personId: string, name: string, severity: AnomalySeverity, message: string) => {
    anomalies.push({ id: String(uid++), personId, name, severity, message });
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
      push(p.id, p.displayName, 'info', `Homonyme de : ${label}`);
    }
    if (flagged) homonymGroups++;
  }

  for (const p of persons) {
    if (!hasSources(p.id)) push(p.id, p.displayName, 'info', 'Aucune source structurée enregistrée : ajouter une référence dans Sources.');
    const birthY = p.birthYear ? parseInt(p.birthYear) : null;
    const deathY = p.deathYear ? parseInt(p.deathYear) : null;

    if (birthY && deathY && deathY < birthY) {
      push(p.id, p.displayName, 'err', `Décès (${deathY}) avant la naissance (${birthY})`);
    }

    if (birthY && birthY > currentYear) {
      push(p.id, p.displayName, 'err', `Naissance dans le futur : ${birthY}`);
    }

    if (birthY && deathY && deathY - birthY > 120) {
      push(p.id, p.displayName, 'err', `Âge au décès anormalement élevé : ${deathY - birthY} ans`);
    }

    if (birthY) {
      for (const parentId of childToParents.get(p.id) ?? []) {
        const parent = personsById.get(parentId);
        if (!parent) continue;
        const parentBirthY = parent.birthYear ? parseInt(parent.birthYear) : null;
        if (!parentBirthY) continue;
        const gap = birthY - parentBirthY;
        if (gap < 0) {
          push(p.id, p.displayName, 'err', `Né(e) avant son parent ${parent.displayName} (${parentBirthY})`);
        } else if (gap < 10) {
          push(p.id, p.displayName, 'err', `Seulement ${gap} an${gap !== 1 ? 's' : ''} de différence avec le parent ${parent.displayName}`);
        } else if (gap > 80) {
          push(p.id, p.displayName, 'warn', `Parent ${parent.displayName} avait ${gap} ans à la naissance (peu probable)`);
        }
      }
    }

    if (p.birthDateRaw && /^(ABT|EST|CAL|BEF|AFT)\b/i.test(p.birthDateRaw.trim())) {
      push(p.id, p.displayName, 'warn', `Date de naissance estimée : ${p.birthDateRaw}`);
    }

    if (birthY) {
      for (const rel of spouseRelations.get(p.id) ?? []) {
        const spouse = personsById.get(rel.spouseId);
        if (!spouse?.birthYear) continue;
        const spouseBirthY = parseInt(spouse.birthYear);
        const gap = Math.abs(birthY - spouseBirthY);
        if (gap > 50 && p.id < rel.spouseId) {
          push(p.id, p.displayName, 'warn', `Écart de ${gap} ans avec le conjoint ${spouse.displayName} (${spouseBirthY})`);
        }
      }
    }

    if (!p.birthDateRaw && !p.birthYear) {
      push(p.id, p.displayName, 'info', 'Aucune date de naissance renseignée');
    }

    if (!p.birthPlace && !p.birthPlaceFull) {
      push(p.id, p.displayName, 'info', 'Lieu de naissance inconnu');
    }

    if (!p.deathYear && !p.deathDateRaw && birthY && currentYear - birthY > 30) {
      const age = currentYear - birthY;
      push(
        p.id,
        p.displayName,
        'info',
        age > 110 ? `Aucune date de décès — né(e) il y a ${age} ans, certainement décédé(e)` : 'Aucune date de décès — statut inconnu',
      );
    }

    if (!(childToParents.get(p.id) ?? []).length) {
      push(p.id, p.displayName, 'info', "Aucun parent connu dans l'arbre");
    }
  }

  anomalies.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.name.localeCompare(b.name, 'fr'),
  );
  return { anomalies, homonymGroups };
}
