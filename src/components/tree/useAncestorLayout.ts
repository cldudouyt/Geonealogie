'use client';

import { useMemo } from 'react';
import type { TreeData, TreeNode } from '@/lib/types';

export interface AncestorNode {
  id: string;
  displayName: string;
  sex: 'M' | 'F' | 'U';
  birthYear?: string;
  deathYear?: string;
  occupation?: string;
  ahnen: number;   // 1=root, 2=father, 3=mother, 4=pat-GF, 5=pat-GM…
  gen: number;     // 0=root, 1=parents, 2=grandparents…
  posInGen: number;// left-to-right index within generation
}

export function useAncestorLayout(treeData: TreeData | null, generations: number): AncestorNode[] {
  return useMemo(() => buildAncestorLayout(treeData, generations), [treeData, generations]);
}

export function buildAncestorLayout(treeData: TreeData | null, generations: number): AncestorNode[] {
  if (!treeData) return [];

  const { rootId, nodes, links } = treeData;
  const nodeMap = new Map<string, TreeNode>(nodes.map(n => [n.id, n]));

  // parent link: source = parent, target = child
  const childToParents = new Map<string, string[]>();
  for (const link of links) {
    if (link.type === 'parent') {
      const arr = childToParents.get(link.target) || [];
      if (!arr.includes(link.source)) arr.push(link.source);
      childToParents.set(link.target, arr);
    }
  }

  const result: AncestorNode[] = [];
  const branch = new Set<string>();

  function visit(id: string, ahnen: number, gen: number) {
    const node = nodeMap.get(id);
    if (!node || branch.has(id)) return;
    result.push({
      id,
      displayName: node.displayName,
      sex: node.sex,
      birthYear: node.birthYear,
      deathYear: node.deathYear,
      occupation: node.occupation,
      ahnen,
      gen,
      posInGen: ahnen - 2 ** gen,
    });

    if (gen >= generations) return;
    branch.add(id);
    const parents = (childToParents.get(id) ?? []).filter(pid => nodeMap.has(pid));
    const knownFather = parents.find(pid => nodeMap.get(pid)?.sex === 'M');
    const knownMother = parents.find(pid => nodeMap.get(pid)?.sex === 'F');

    // Keep identified parents in their Sosa slots before filling an unknown slot.
    const unknown = parents.filter(pid => nodeMap.get(pid)?.sex === 'U');
    const father = knownFather ?? unknown[0];
    const mother = knownMother ?? unknown.find(pid => pid !== father);
    if (father) visit(father, 2 * ahnen, gen + 1);
    if (mother) visit(mother, 2 * ahnen + 1, gen + 1);
    branch.delete(id);
  }

  visit(rootId, 1, 0);
  return result.sort((a, b) => a.ahnen - b.ahnen);
}
