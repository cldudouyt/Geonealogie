import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogQuality } from '../src/lib/catalog-quality';
test('quality indicators distinguish missing places from unlocated ones', () => {
  const metrics = catalogQuality([
    { id: 'a', birthYear: '1900', birthPlace: 'Paris', birthLat: 0, birthLon: 0 },
    { id: 'b', birthYear: 'unknown', birthPlace: 'Nantes', birthLat: 95, birthLon: 0 },
    { id: 'c', birthPlace: ' ' },
  ], new Set(['a', 'unknown']));
  assert.deepEqual(metrics.map(m => [m.count, m.total]), [[1,3],[2,3],[1,3],[1,2]]);
});
test('empty catalogs have zero denominators without division', () => {
  assert.ok(catalogQuality([], new Set()).every(m => m.count === 0 && m.total === 0));
});
