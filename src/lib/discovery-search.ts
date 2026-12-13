import type { Lead, Target } from './discoveries';

type Value = { id?: string; time?: string; precision?: number };
type Entity = {
  id: string;
  labels?: Record<string, {value:string}>;
  claims?: Record<string, {rank?:string; mainsnak?:{datavalue?:{value?:Value}}}[]>;
};
const valid = (id?: string): id is string => !!id && /^Q\d+$/.test(id);
function values(entity: Entity, property: string) {
  return (entity.claims?.[property] ?? []).flatMap(claim => {
    const value = claim.mainsnak?.datavalue?.value;
    return claim.rank !== 'deprecated' && value ? [value] : [];
  });
}
function years(entity: Entity, property: string) {
  return values(entity,property).flatMap(v => {
    const y = v.time?.match(/^\+(\d{4})-/)?.[1];
    return y && (v.precision ?? 0) >= 9 ? [y] : [];
  });
}
const label = (entity?: Entity) => Object.values(entity?.labels ?? {})[0]?.value;
const normalize = (s:string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);

export function matches(person: Target, entity: Entity) {
  if (!valid(entity.id) || !values(entity,'P31').some(v => v.id === 'Q5')) return false;
  const born = years(entity,'P569'), died = years(entity,'P570');
  const tokens = normalize(person.surname);
  const given = normalize(person.given)[0];
  const sameName = Object.values(entity.labels ?? {}).some(l => {
    const words = normalize(l.value);
    return words.includes(given) && tokens.every(t => words.includes(t));
  });
  return sameName && died.includes(person.death) && (!person.birth || !born.length || born.includes(person.birth));
}
export async function searchWiki(person: Target, signal: AbortSignal): Promise<Lead[]> {
  async function query(opts: Record<string,string>) {
    const params = new URLSearchParams({format:'json', ...opts});
    const response = await fetch('https://www.wikidata.org/w/api.php?'+params, {
      signal, cache:'no-store', headers:{'User-Agent':'Geonealogie/1.0 (https://geonealogie.vercel.app)'}
    });
    if (!response.ok) throw new Error('Wikidata indisponible');
    const data = await response.json();
    if (data.error) throw new Error('Erreur Wikidata');
    return data;
  }
  async function entities(ids: string[], props: string): Promise<Record<string, Entity>> {
    if (!ids.length) return {};
    const data = await query({action:'wbgetentities',ids:ids.join('|'),props,languages:'fr|en|de|es|ca'});
    if (!data.entities) throw new Error('Fiches indisponibles');
    return data.entities;
  }
  const res = await query({action:'wbsearchentities',language:'fr',type:'item',limit:'5',search:person.given+' '+person.surname});
  if (!Array.isArray(res.search)) throw new Error('Réponse incomplète');
  const ids = res.search.map((s:{id:string})=>s.id).filter(valid).slice(0,5);
  const found = Object.values(await entities(ids,'labels|claims')).filter(e => matches(person,e));
  const relatives = (e:Entity) => ['P22','P25'].flatMap(prop => values(e,prop).map(v=>v.id).filter(valid));
  const parents = await entities([...new Set(found.flatMap(relatives))].slice(0,30),'labels');
  return found.map(e => {
    const names = relatives(e).map(id => label(parents[id])).filter(Boolean);
    return {key:e.id,parents:names.filter((n): n is string => !!n),title:label(e) || person.name, detail:'Nom et année de décès concordants ('+person.death+'). '+
      (names.length ? 'Parents cités par Wikidata · '+names.join(' et ')+'.' : 'Aucun parent identifié dans cette notice.'),
      caution:'Vérifier l’identité et les actes avant de conclure.',
      links:[{label:'Voir sur Wikidata',href:'https://www.wikidata.org/wiki/'+e.id}]};
  });
}
