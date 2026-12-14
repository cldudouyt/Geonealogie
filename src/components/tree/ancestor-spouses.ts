import { unionLabels, type UnionKind } from '@/lib/unions';
import type { TreeData, TreeNode } from '@/lib/types';

export type TreePartner = TreeNode & { kind: UnionKind };

// Only show an extra spouse label if the partner has no card in the
// displayed lineage. A marriage never creates a parent link or Sosa number.
export function spousesOutsideLine(tree: TreeData, lineage: Set<string>) {
  const people = new Map(tree.nodes.map(person => [person.id, person]));
  const result = new Map<string, TreePartner[]>();
  for (const { type, source, target, union } of tree.links) {
    if (type !== 'spouse' || lineage.has(source) === lineage.has(target)) continue;
    const [id, partnerId] = lineage.has(source) ? [source, target] : [target, source];
    const partner = people.get(partnerId);
    if (!partner) continue;
    const others = result.get(id) ?? [];
    if (!others.some(p => p.id === partner.id)) others.push({ ...partner, kind: union ?? 'unknown' });
    result.set(id, others);
  }
  return result;
}

export function spouseLabel(person: TreeNode, partner: TreePartner) {
  if (partner.kind !== 'married') return unionLabels[partner.kind];
  const relation = partner.sex === 'F' ? 'Épouse' : partner.sex === 'M' ? 'Époux' : 'Conjoint';
  return relation + ' de ' + person.displayName.split(' ')[0];
}
