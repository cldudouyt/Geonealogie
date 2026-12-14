import type { UnionFields } from '../unions';
import type { FamilyRecord } from '../gedcom-store';
import { normalizeDate } from './date-normalizer';

export type UnionFacts = UnionFields & Pick<FamilyRecord, 'marriageDateRaw' | 'marriagePlace' | 'divorceDateRaw'>;
const placeKey = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

// A qualified date or a range is not equivalent to its first calendar date.
function compatibleDate(left?: string, right?: string) {
  if (!left || !right || left === right) return true;
  const exact = /^(?:(?:\d{1,2} )?(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) )?\d{4}$/;
  if (!exact.test(left) || !exact.test(right)) return false;
  const a = normalizeDate(left), b = normalizeDate(right);
  return !!a && !!b && (a.startsWith(b) || b.startsWith(a));
}

function compatible(a: UnionFacts, b: UnionFacts) {
  if (JSON.stringify(a.marriages)!==JSON.stringify(b.marriages)) return false;
  return (!a.unionStatus || !b.unionStatus || a.unionStatus === b.unionStatus)
    && compatibleDate(a.otherUnionDate, b.otherUnionDate)
    && (!a.otherUnionPlace || !b.otherUnionPlace || a.otherUnionPlace === b.otherUnionPlace)
    && compatibleDate(a.marriageDateRaw, b.marriageDateRaw)
    && compatibleDate(a.divorceDateRaw, b.divorceDateRaw)
    && (!a.marriagePlace || !b.marriagePlace || placeKey(a.marriagePlace) === placeKey(b.marriagePlace));
}

function combine(a: FamilyRecord, b: FamilyRecord) {
  for (const [raw, iso] of [['marriageDateRaw','marriageDate'],['divorceDateRaw','divorceDate']] as const) {
    if (b[raw] && (!a[raw] || (normalizeDate(b[raw])?.length ?? 0) > (normalizeDate(a[raw])?.length ?? 0))) {
      a[raw] = b[raw];
      a[iso] = normalizeDate(b[raw]);
    }
  }
  a.marriagePlace ||= b.marriagePlace;
  a.unionStatus ||= b.unionStatus;
  a.hasMarriage ||= b.hasMarriage;
  a.hasDivorce ||= b.hasDivorce;
  a.otherUnionPlace ||= b.otherUnionPlace;
  if ((b.otherUnionDate?.length ?? 0) > (a.otherUnionDate?.length ?? 0)) a.otherUnionDate = b.otherUnionDate;
  a.childrenIds = [...new Set([...a.childrenIds, ...b.childrenIds])];
}

/** Reconcile only records with both parents identified. A sparse record must
 * never arbitrarily bridge two different marriages of the same people. */
export function reconcileFamilies(families: Map<string, FamilyRecord>) {
  const groups = new Map<string, FamilyRecord[]>();
  const singleParents = new Set<string>();
  for (const f of families.values()) {
    if (!f.husbandId || !f.wifeId) {
      // No evidence about the other parent. Only collapse exact copies of
      // the same links, never combine different sets of children.
      if ((f.husbandId || f.wifeId) && f.childrenIds.length) {
        const key = JSON.stringify([f.husbandId, f.wifeId, [...f.childrenIds].sort(),
          f.marriageDateRaw, f.marriagePlace, f.divorceDateRaw, f.unionStatus, f.otherUnionDate, f.otherUnionPlace, f.hasMarriage, f.hasDivorce, f.marriages]);
        if (singleParents.has(key)) families.delete(f.id);
        else singleParents.add(key);
      }
      continue;
    }
    if (f.husbandId === f.wifeId) continue;
    const key = JSON.stringify([f.husbandId, f.wifeId]);
    const records = groups.get(key) ?? [];
    records.push(f);
    groups.set(key, records);
  }
  const precision = (f: FamilyRecord) =>
    (f.marriageDateRaw?.length ?? 0) + (f.divorceDateRaw?.length ?? 0) + Number(!!f.marriagePlace);
  for (const records of groups.values()) {
    if (records.length === 1) continue;
    const kept: FamilyRecord[] = [];
    // Most specific first, with the last input id as a stable tiebreaker.
    for (const record of records.slice().reverse().sort((a,b)=>precision(b)-precision(a))) {
      const matches = kept.filter(f => compatible(f,record));
      const target = matches.length === 1 ? matches[0] : matches.find(f =>
        f.marriageDateRaw === record.marriageDateRaw && f.divorceDateRaw === record.divorceDateRaw &&
        f.marriagePlace === record.marriagePlace && f.unionStatus === record.unionStatus &&
        f.otherUnionDate === record.otherUnionDate && f.otherUnionPlace === record.otherUnionPlace);
      if (!target) { kept.push(record); continue; }
      combine(target,record);
      families.delete(record.id);
    }
    records.splice(0,records.length,...kept);
  }
  return groups.values();
}
