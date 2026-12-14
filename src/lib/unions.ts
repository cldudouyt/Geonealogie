// Display facts and research confidence independently of the original GEDCOM.
export interface UnionFields {
  unionStatus?: string;
  otherUnionDate?: string;
  otherUnionPlace?: string;
  hasMarriage?: boolean;
  hasDivorce?: boolean;
}

export const unionLabels = {
  married: 'Mariage', separated: 'Séparation', separatedMarriage: 'Mariage puis séparation',
  divorced: 'Divorce', cohabitation: 'Concubinage', commonLaw: 'Union libre',
  uncertain: 'Relation à vérifier', unknown: 'Union non précisée', disputed: 'Union à vérifier',
} as const;
export type UnionKind = keyof typeof unionLabels;

export function unionKind(f: UnionFields & {
  marriageDateRaw?: string; divorceDateRaw?: string; alternatives?: unknown[];
}, tentative = false): UnionKind {
  if (f.alternatives?.length) return 'disputed';
  if (tentative) return 'uncertain';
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
    case 'married': return { background: '#e1efe4', color: '#214f38' };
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
    [f.marriageDateRaw, f.marriagePlace].filter(Boolean).join(' — '),
    f.divorceDateRaw && 'Divorce le ' + f.divorceDateRaw,
    f.otherUnionDate && 'Année indiquée dans l’arbre familial · ' + f.otherUnionDate,
  ].filter(Boolean).join(' · ');
}

export function unionPhrase(kind: UnionKind) {
  switch (kind) {
    case 'married': return 'a épousé';
    case 'separatedMarriage': return 'a épousé';
    case 'separated': return 'a vécu en couple puis a rompu avec';
    case 'divorced': return 'a divorcé de';
    case 'commonLaw': case 'cohabitation': return 'a vécu en couple avec';
    case 'uncertain': case 'disputed': return 'aurait eu une relation avec';
    default: return 'a un lien de couple avec';
  }
}
