import { parseStrictFullDate } from './gedcom/date-normalizer';

// Display facts and research confidence independently of the original GEDCOM.
export interface MarriageEvent {
  dateRaw?: string;
  place?: string;
  placeRaw?: string;
  type?: string;
}
export interface UnionFields {
  marriages?: MarriageEvent[];
  unionStatus?: string;
  otherUnionDate?: string;
  otherUnionPlace?: string;
  hasMarriage?: boolean;
  hasDivorce?: boolean;
}

export const unionLabels = {
  remarried: 'Divorce puis remariage', married: 'Mariage', separated: 'Séparation', separatedMarriage: 'Mariage puis séparation',
  divorced: 'Divorce', cohabitation: 'Concubinage', commonLaw: 'Union libre',
  uncertain: 'Relation à vérifier', unknown: 'Union non précisée', disputed: 'Union à vérifier',
} as const;
export type UnionKind = keyof typeof unionLabels;

export function isRemarriage(events: MarriageEvent[], divorce?: string) {
  const d = divorce && parseStrictFullDate(divorce)?.iso;
  const first = events[0]?.dateRaw && parseStrictFullDate(events[0].dateRaw)?.iso;
  const last = events[1]?.dateRaw && parseStrictFullDate(events[1].dateRaw)?.iso;
  return !!(events.length===2 && first && last && d && first<d && d<last);
}

export function unionKind(f: UnionFields & {
  marriageDateRaw?: string; divorceDateRaw?: string; alternatives?: unknown[];
}, tentative = false): UnionKind {
  if (f.alternatives?.length) return 'disputed';
  if (tentative) return 'uncertain';
  if (f.marriages && f.marriages.length>1) {
    if (isRemarriage(f.marriages, f.divorceDateRaw)) return 'remarried';
    if (!f.marriages.slice(1).every(m=>m.type==='Religious marriage')) return 'disputed';
  }
  const married = f.hasMarriage || f.marriageDateRaw;
  if (f.hasDivorce || f.divorceDateRaw || f.unionStatus === 'DIVORCED') return 'divorced';
  if (f.unionStatus === 'SEPARATED') return married ? 'separatedMarriage' : 'separated';
  if (f.unionStatus === 'COHABITATION') return 'cohabitation';
  if (f.unionStatus === 'COMMON_LAW') return 'commonLaw';
  if (f.unionStatus === 'MARRIED' || married) return 'married';
  return 'unknown';
}

export function unionColors(kind: UnionKind) {
  switch (kind) {
    case 'remarried': case 'married': return { background: '#e1efe4', color: '#214f38' };
    case 'cohabitation': case 'commonLaw': return { background: '#e6eff9', color: '#264c73' };
    case 'divorced': case 'separated': case 'separatedMarriage':
      return { background: '#f0e8f4', color: '#634171' };
    case 'disputed': case 'uncertain': return { background: '#fff0d3', color: '#754608' };
    default: return { background: '#f0eee7', color: '#534f43' };
  }
}

export function unionDetails(f: UnionFields & {
  marriageDateRaw?: string; marriagePlace?: string; divorceDateRaw?: string;
}) {
  return [
    ...(f.marriages ? f.marriages.map(m => [
      m.type==='Religious marriage' ? 'Mariage religieux' : m.type,
      m.dateRaw, m.place,
    ].filter(Boolean).join(' — ')) : [[f.marriageDateRaw, f.marriagePlace].filter(Boolean).join(' — ')]),
    f.divorceDateRaw && 'Divorce le ' + f.divorceDateRaw,
    f.otherUnionDate && 'Année indiquée dans l’arbre familial · ' + f.otherUnionDate,
  ].filter(Boolean).join(' · ');
}

export function unionPhrase(kind: UnionKind) {
  switch (kind) {
    case 'remarried': return 'a été marié(e) deux fois avec';
    case 'married': return 'a épousé';
    case 'separatedMarriage': return 'a épousé';
    case 'separated': return 'a vécu en couple puis a rompu avec';
    case 'divorced': return 'a divorcé de';
    case 'commonLaw': case 'cohabitation': return 'a vécu en couple avec';
    case 'uncertain': case 'disputed': return 'aurait eu une relation avec';
    default: return 'a un lien de couple avec';
  }
}
