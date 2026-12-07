import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAncestorLayout } from '../src/components/tree/useAncestorLayout';
import type { TreeData } from '../src/lib/types';

const tree: TreeData = {
  rootId: 'root',
  nodes: [
    { id: 'root', displayName: 'Racine', sex: 'U' },
    { id: 'father', displayName: 'Père', sex: 'M' },
    { id: 'mother', displayName: 'Mère', sex: 'F' },
    { id: 'shared', displayName: 'Ascendant commun', sex: 'F' },
  ],
  links: [
    { source: 'mother', target: 'root', type: 'parent' },
    { source: 'father', target: 'root', type: 'parent' },
    { source: 'shared', target: 'father', type: 'parent' },
    { source: 'shared', target: 'mother', type: 'parent' },
    { source: 'root', target: 'shared', type: 'parent' },
  ],
};

test('shows a shared ancestor at both Sosa positions while stopping cycles on each branch', () => {
  const ancestors = buildAncestorLayout(tree, 5);
  assert.deepEqual(ancestors.map(({ id, ahnen }) => [id, ahnen]), [
    ['root', 1], ['father', 2], ['mother', 3], ['shared', 5], ['shared', 7],
  ]);
});

test('applies the requested depth even when additional relatives are in the graph', () => {
  assert.deepEqual(buildAncestorLayout(tree, 1).map(node => node.ahnen), [1, 2, 3]);
});

test('keeps a mother with no recorded co-parent in the maternal position', () => {
  const withOneParent = { ...tree, links: [tree.links[0]] };
  assert.deepEqual(buildAncestorLayout(withOneParent, 1).map(node => node.ahnen), [1, 3]);
});
