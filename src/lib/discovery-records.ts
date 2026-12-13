import type { Lead, Target } from './discoveries';
import { parseBnfRecords } from '@/app/api/research/_parse';
import { setTimeout as delay } from 'node:timers/promises';

const headers = {'User-Agent':'Geonealogie/1.0 (https://geonealogie.vercel.app)'};
const words = (s:string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
const name = (p:Target) => (p.given+' '+p.surname).replace(/[^\p{L}\p{M} ’'-]/gu,' ').trim().slice(0,160);
function sameName(p:Target, text:string) {
  const tokens = words(text);
  return tokens.includes(words(p.given)[0]) && words(p.surname).every(t=>tokens.includes(t));
}
async function get(url:string, signal:AbortSignal) {
  const res = await fetch(url,{headers,signal,cache:'no-store',redirect:'error'});
  if (!res.ok) throw new Error('Source indisponible');
  return res;
}
export async function searchBnf(p:Target, signal:AbortSignal):Promise<Lead[]> {
  const query = new URLSearchParams({operation:'searchRetrieve',version:'1.2',query:'bib.anywhere all "'+name(p)+'"',
    recordSchema:'dublincore',maximumRecords:'15'});
  const xml = await (await get('https://catalogue.bnf.fr/api/SRU?'+query,signal)).text();
  if (!/numberOfRecords>\s*\d+/.test(xml) || /<\w*:diagnostic\b/i.test(xml)) throw new Error('Réponse SRU invalide');
  const leads:Lead[] = [];
  for (const r of parseBnfRecords(xml,15)) {
    if (!sameName(p,r.title) && !sameName(p,r.creator)) continue;
    const id = r.url.match(/^https?:\/\/catalogue\.bnf\.fr\/ark:\/12148\/([a-z0-9]+)$/i)?.[1];
    if (!id || leads.some(l=>l.key==='bnf-'+id)) continue;
    const dates = r.title.match(/\b(\d{4})\s*[-–]\s*(\d{4})\b/);
    if (dates && (dates[2]!==p.death || (p.birth && dates[1]!==p.birth))) continue;
    leads.push({key:'bnf-'+id,title:r.title.slice(0,240),
      detail:[r.creator.slice(0,120), r.date && 'Publication · '+r.date.slice(0,32)].filter(Boolean).join(' · ') || 'Notice du catalogue général',
      caution:dates?'Dates concordantes dans le titre. Vérifier la personne concernée.':'Même nom dans le catalogue. Ni l’identité ni la filiation ne sont établies.',
      links:[{label:'Notice BnF',href:'https://catalogue.bnf.fr/ark:/12148/'+id}]});
    if (leads.length===3) break;
  }
  return leads;
}

type RecordHit = {
  personname:string; archive_code:string; identifier:string; archive_org?:string;
  eventdate?:{year?:number}; eventplace?:string; _relationtype?:string;
};
type Act = {
  Person?:{'@pid':string; PersonName?:{PersonNameFirstName?:string;PersonNamePrefixLastName?:string;PersonNameLastName?:string}}[];
  RelationEP?:{PersonKeyRef:string;EventKeyRef:string;RelationType:string}[];
  Event?:{'@eid':string;EventDate?:{Year?:string}};
};
export function extractParents(act:Act,p:Target, role:string,year:number) {
  if (!Array.isArray(act.Person) || !Array.isArray(act.RelationEP) || !act.Event?.['@eid'] ||
      Number(act.Event.EventDate?.Year)!==year) return [];
  const names = new Map(act.Person.map(person=>{
    const n=person.PersonName;
    return [person['@pid'],[n?.PersonNameFirstName,n?.PersonNamePrefixLastName,n?.PersonNameLastName].filter(Boolean).join(' ').slice(0,150)];
  }));
  const participants = act.RelationEP.filter(rel=>rel.EventKeyRef===act.Event?.['@eid']);
  const subjects = participants.filter(rel=>rel.RelationType===role);
  if (subjects.length!==1 || !sameName(p,names.get(subjects[0].PersonKeyRef) || '')) return [];
  const suffix = ['Bruid','Bruidegom'].includes(role) ? ' van de '+role.toLowerCase() : '';
  return [...new Set(participants.filter(rel=>['Vader'+suffix,'Moeder'+suffix].includes(rel.RelationType))
    .map(rel=>names.get(rel.PersonKeyRef)).filter((n):n is string=>!!n))];
}

// Space calls across concurrent requests on this instance. The provider allows 4 per second.
let nextSlot = 0;
async function archive(method:'search'|'show', params:Record<string,string>,signal:AbortSignal) {
  signal.throwIfAborted();
  const slot = Math.max(Date.now(),nextSlot);
  nextSlot = slot+300;
  if (slot>Date.now()) await delay(slot-Date.now(),undefined,{signal});
  const url = 'https://api.openarchieven.nl/1.1/records/'+method+'.json?'+new URLSearchParams({...params,lang:'nl'});
  const data = await (await get(url,signal)).json();
  if (!data || data.error_code) throw new Error('Archives indisponibles');
  return data;
}

export async function searchArchives(p:Target,signal:AbortSignal,marriages:string[]=[]):Promise<Lead[]> {
  const data = await archive('search',{name:name(p),number_show:'50'},signal);
  const hits:RecordHit[] = data.response?.docs;
  if (data.response?.number_found===0) return [];
  if (!Array.isArray(hits)) throw new Error('Réponse archives invalide');
  const leads:Lead[]=[];
  for (const h of hits) {
    if (typeof h.personname!=='string' || !sameName(p,h.personname) ||
        !/^[a-z0-9_-]+$/i.test(h.archive_code || '') || !/^[a-z0-9_-]{1,120}$/i.test(h.identifier || '')) continue;
    const role=h._relationtype || '';
    const year=Number(h.eventdate?.year);
    const event=role==='Kind' && year===Number(p.birth) ? 'Naissance' :
      role==='Overledene' && year===Number(p.death) ? 'Décès' :
      ['Bruid','Bruidegom'].includes(role) && marriages.includes(String(year)) ? 'Mariage' : '';
    if (!event || !Number.isInteger(year) || year<1000 || year>+p.death || (p.birth && year<+p.birth)) continue;
    const key='oa-'+h.archive_code+'-'+h.identifier;
    if (leads.some(l=>l.key===key)) continue;
    const act = await archive('show',{archive:h.archive_code,identifier:h.identifier},signal);
    const parents = extractParents(act,p,role,year);
    leads.push({key,parents,title:[event,year,h.eventplace].filter(Boolean).join(' · '),
      detail:h.personname+' · '+(parents.length?'Le relevé cite comme parents '+parents.join(' et ')+'.':'Nom et année concordants. Aucun parent identifié dans le relevé.'),
      caution:'Vérifier la commune et l’acte original pour écarter un homonyme.',
      links:[{label:h.archive_org || 'Open Archives',href:'https://www.openarchieven.nl/'+h.archive_code+':'+h.identifier+'/fr'}]});
    if (leads.length===3) break;
  }
  return leads;
}
