import { getStore, clearStore } from './gedcom-store';
import { changeOverrides } from './overrides-store';

// Local evidence only. Do not select a date merely because it is the second one.
export function robinReview(g: Awaited<ReturnType<typeof getStore>>) {
  const family = g.families.get('1304');
  const events = family?.marriages;
  if (!family || family.husbandId !== '76' || family.wifeId !== '637' ||
      g.persons.get('76')?.birthYear !== '1958' || g.persons.get('637')?.birthYear !== '1964' ||
      events?.length !== 2 || events[0].dateRaw !== '9 NOV 1962' || events[1].dateRaw !== '1 SEP 1990' ||
      !events[0].placeRaw?.startsWith('Paris Xivème,') || !events[1].placeRaw?.startsWith('Great and Little Tew,')) return;
  return { familyId:family.id, husband:family.husbandId, wife:family.wifeId, date:events[0].dateRaw,
    signature:JSON.stringify(events.map(m=>[m.dateRaw,m.placeRaw])) };
}

export async function reviewRobinMarriage(revision: number, actor: string) {
  const decision = robinReview(await getStore());
  if (!decision) throw new Error('Données modifiées.');
  const ids = [decision.husband,decision.wife];
  await changeOverrides(actor,'Mariage Robin et Colchester · retrait de la mention de 1962',ids,state=>{
    if ((state.revision ?? 0)!==revision || state.excludedMarriages?.some(d=>d.familyId===decision.familyId)) {
      throw new Error('Révision obsolète.');
    }
    (state.excludedMarriages ??= []).push(decision);
    for(const id of ids) {
      const record = state.persons[id] ??= {};
      (record.sources ??= []).push({
        id:crypto.randomUUID(), event:'Mariage', confidence:'unverified',
        reference:'GEDCOM familial, famille 1304. Le 9 novembre 1962 à Paris précède la naissance de la conjointe. Cette mention est écartée. La seconde mention, le 1er septembre 1990 à Great and Little Tew, est conservée sous réserve de vérification de l’acte.',
      });
    }
  });
  clearStore();
}
