import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeAnomalies, type AnomalyPerson } from '../src/lib/anomalies';

const YEAR = 2026;

function person(id: string, over: Partial<AnomalyPerson> = {}): AnomalyPerson {
  return { id, displayName: `P${id}`, givenNames: `Given${id}`, surname: `Name${id}`, birthYear: '1950', birthDateRaw: '1950', birthPlace: 'Lyon', ...over };
}

function run(persons: AnomalyPerson[], parents: Record<string, string[]> = {}, sourced = true) {
  return computeAnomalies({
    persons,
    personsById: new Map(persons.map(p => [p.id, p])),
    childToParents: new Map(Object.entries(parents)),
    spouseRelations: new Map(),
    hasSources: () => sourced,
    currentYear: YEAR,
  });
}

const messages = (r: ReturnType<typeof run>, prefix: string) => r.anomalies.filter(a => a.message.startsWith(prefix));

test('homonyms are information, never errors, and a parent is not its child’s homonym', () => {
  const charles = (id: string, birthYear: string) => person(id, { givenNames: 'Charles Louis', surname: 'DUDOUYT', birthYear });
  const result = run([charles('1', '1844'), charles('2', '1885'), charles('3', '1920')], { '2': ['1'] });
  const homonyms = messages(result, 'Homonyme');
  assert.equal(homonyms.length, 3);
  assert.ok(homonyms.every(a => a.severity === 'info'));
  assert.ok(!homonyms.find(a => a.personId === '1')!.message.includes('P2'));
  assert.ok(homonyms.find(a => a.personId === '3')!.message.includes('P1') && homonyms.find(a => a.personId === '3')!.message.includes('P2'));
  assert.equal(result.homonymGroups, 1);
  assert.equal(result.anomalies.filter(a => a.severity === 'err').length, 0);
});

test('a lone parent and child sharing a name raise nothing', () => {
  const charles = (id: string) => person(id, { givenNames: 'Charles', surname: 'DUDOUYT' });
  const result = run([charles('1'), charles('2')], { '2': ['1'] });
  assert.equal(messages(result, 'Homonyme').length, 0);
  assert.equal(result.homonymGroups, 0);
});

test('a person born long ago without death date yields one information item, not a warning', () => {
  const old = run([person('1', { birthYear: '1700', birthDateRaw: '1700' })]);
  const death = messages(old, 'Aucune date de décès');
  assert.equal(death.length, 1);
  assert.equal(death[0].severity, 'info');
  assert.match(death[0].message, /certainement décédé/);
  assert.equal(messages(old, 'Potentiellement vivante').length, 0);
  assert.equal(old.anomalies.filter(a => a.severity === 'warn').length, 0);

  const recent = run([person('2', { birthYear: '1960', birthDateRaw: '1960' })]);
  assert.equal(messages(recent, 'Aucune date de décès')[0].message, 'Aucune date de décès — statut inconnu');
});

test('genuine inconsistencies remain errors', () => {
  const result = run(
    [
      person('1', { birthYear: '1900', birthDateRaw: '1900' }),
      person('2', { birthYear: '1905', birthDateRaw: '1905' }),
      person('3', { birthYear: '1890', birthDateRaw: '1890' }),
      person('4', { birthYear: '1900', birthDateRaw: '1900', deathYear: '1890', deathDateRaw: '1890' }),
    ],
    { '2': ['1'], '3': ['1'] },
  );
  const errors = result.anomalies.filter(a => a.severity === 'err').map(a => a.message);
  assert.ok(errors.some(m => m.startsWith('Seulement 5 ans de différence')));
  assert.ok(errors.some(m => m.startsWith('Né(e) avant son parent')));
  assert.ok(errors.includes('Décès (1890) avant la naissance (1900)'));
});

test('implausible parent age and estimated dates are warnings', () => {
  const result = run(
    [
      person('1', { birthYear: '1785', birthDateRaw: '1785' }),
      person('2', { birthYear: '1920', birthDateRaw: '8 NOV 1920' }),
      person('3', { birthYear: '32', birthDateRaw: 'CAL 32' }),
    ],
    { '2': ['1'] },
  );
  const warnings = result.anomalies.filter(a => a.severity === 'warn').map(a => a.message);
  assert.ok(warnings.some(m => m.includes('avait 135 ans')));
  assert.ok(warnings.includes('Date de naissance estimée : CAL 32'));
});

test('errors sort before warnings, which sort before information', () => {
  const result = run([
    person('1', { birthYear: '1900', birthDateRaw: '1900', deathYear: '1890', deathDateRaw: '1890' }),
    person('2', { birthYear: '1700', birthDateRaw: 'EST 1700' }),
  ]);
  const order = result.anomalies.map(a => a.severity);
  assert.deepEqual(order, [...order].sort((a, b) => ['err', 'warn', 'info'].indexOf(a) - ['err', 'warn', 'info'].indexOf(b)));
  assert.equal(order[0], 'err');
});

test('sources are reported only when missing', () => {
  assert.equal(messages(run([person('1')], {}, true), 'Aucune source').length, 0);
  assert.equal(messages(run([person('1')], {}, false), 'Aucune source').length, 1);
});
