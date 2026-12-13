import { providers, type Lead, type Provider, type Scan, type Target } from './discoveries';
import { searchWiki } from './discovery-search';
import { searchArchives, searchBnf } from './discovery-records';

export async function searchSources(person:Target,signal:AbortSignal,marriages:string[]):Promise<Scan> {
  const checked = new Date().toISOString();
  const queries: Record<Provider, () => Promise<Lead[]>> = {
    Wikidata:()=>searchWiki(person,signal),
    'Open Archives':()=>searchArchives(person,signal,marriages),
    BnF:()=>searchBnf(person,signal),
  };
  const results = await Promise.allSettled(providers.map(p=>queries[p]()));
  const sources = results.map((r,i)=>({name:providers[i],count:r.status==='fulfilled'?r.value.length:0,failed:r.status==='rejected'}));
  const leads = results.flatMap((r,i)=>r.status==='fulfilled'?r.value.map(l=>({...l,source:providers[i]})):[]);
  return {checked,sources,leads,partial:sources.some(s=>s.failed)};
}

// Preserve previous findings when a provider fails and any evidence already reviewed.
export function combineScans(current:Scan, previous:Scan|undefined, reviewed:(key:string)=>boolean):Scan {
  if (!previous) return current;
  if (previous.checked>current.checked) return previous;
  const failed = new Set(current.sources?.filter(s=>s.failed).map(s=>s.name));
  const older = previous.leads.filter(l=>!current.leads.some(hit=>hit.key===l.key) &&
    (reviewed(l.key) || failed.has(l.source || 'Wikidata')));
  return {...current, leads:[...current.leads,...older.map(l=>({...l,previous:true}))]};
}
