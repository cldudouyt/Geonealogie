import type { SelectionAny } from 'read-gedcom';
import type { PersonRecord } from '../gedcom-store';
import { parseStrictFullDate } from './date-normalizer';

const descriptions = {
  'Brother/sister':'Fratrie signalée',
  'Uncle/aunt':'Lien oncle ou tante signalé',
  Witness:'Témoin',
  Informant:'Déclarant',
} as const;
type Role=keyof typeof descriptions;
export type Mention = {
  record:string; subjects:string[]; person:string; role:Role;
  event:string; date?:string; place?:string; source?:string;
};
const value=(n:SelectionAny)=>n.value()[0]?.replace(/@/g,'') || undefined;
export function readAssociations(node:SelectionAny,record:string,subjects:string[],family=false) {
  const links:Mention[]=[];
  const collect=(event:SelectionAny,label:string)=>{
    for (const a of event.get('ASSO').arraySelect()){
      const person=value(a), role=value(a.get('RELA')) ?? value(a.get('ROLE'));
      if (!person || !role || !Object.hasOwn(descriptions,role)) continue;
      links.push({record,subjects,person,role:role as Role,event:label,date:value(event.get('DATE')),
        place:value(event.get('PLAC'))?.split(',')[0],source:value(event.get('SOUR'))});
    }
  };
  if(!family) collect(node,'');
  const events=family ? {MARR:'Mariage'} : {BIRT:'Naissance', DEAT:'Décès', CHR:'Baptême', BURI:'Inhumation'};
  for (const [tag,label] of Object.entries(events)) {
    for(const ev of node.get(tag).arraySelect()) collect(ev,label);
  }
  return links;
}

export function resolveMentions(mentions:Mention[],resolve:(id:string)=>string|undefined) {
  return mentions.flatMap(m=>{
    const person=resolve(m.person);
    const subjects=[...new Set(m.subjects.map(resolve).filter((id):id is string=>!!id))];
    if(!person || !subjects.length || subjects.includes(person)) return [];
    return [{...m,subjects,person}];
  });
}
export function notesFor(g:{persons:Map<string,PersonRecord>;mentions?:Mention[]},id:string){
  const name=(key:string)=>g.persons.get(key)?.displayName;
  return (g.mentions ?? []).flatMap((m,i)=>{
    if (m.person!==id && !m.subjects.includes(id)) return [];
    const peers=m.person===id ? m.subjects : [m.person];
    const role=descriptions[m.role];
    const exact=m.date && parseStrictFullDate(m.date);
    const date=exact ? new Date(exact.iso).toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'UTC'}) : m.date;
    const context=[m.event, date, m.place].filter(Boolean).join(' · ');
    const who=m.subjects.map(name).join(' et ');
    const reference='GEDCOM familial · '+m.record+(m.source?' · source n° '+m.source:'')+'. ';
    const note=m.event ? context+' — '+who+'. '+role+' dans le fichier familial · '+name(m.person)+'. Ce rôle ne prouve pas une parenté.' :
      role+' entre '+who+' et '+name(m.person)+'. '+(m.role==='Brother/sister'?'Aucun parent déduit de cette mention.':'Sens et degré de parenté à confirmer.');
    return [{id:'ged-association-'+i,event:role,reference:reference+note,confidence:'unverified' as const,peers,note}];
  });
}
