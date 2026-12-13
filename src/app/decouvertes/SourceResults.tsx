import { useEffect, useRef } from 'react';
import type { Scan, WebResult } from '@/lib/discoveries';

function Suggestions({html}:{html:string}) {
  const box=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=box.current;
    if (!el) return;
    const root=el.shadowRoot || el.attachShadow({mode:'open'});
    const template=document.createElement('template');
    template.innerHTML=html;
    // Keep the search widget isolated from the application and reject active content.
    for (const node of template.content.querySelectorAll('*')) {
      if (!/^(style|div|span|a|svg|path|circle|g|rect|defs|clippath|title|p|b|strong|br)$/i.test(node.localName)) {
        node.remove();
        continue;
      }
      if (node.localName==='style' && /@import|url\s*\(|\\/i.test(node.textContent || '')) node.remove();
      for (const attr of Array.from(node.attributes)) {
        if (!/^(class|id|viewBox|fill|d|width|height|xmlns|role|aria-label|aria-hidden|x|y|cx|cy|r|transform|stroke|stroke-width|href)$/i.test(attr.name) ||
            /url\s*\(/i.test(attr.value)) node.removeAttributeNode(attr);
      }
      if (node.hasAttribute('href')) {
        try {
          const url=new URL(node.getAttribute('href')!);
          if (node.localName!=='a' || url.protocol!=='https:' || !/(^|\.)google\.com$/.test(url.hostname)) throw new Error();
          node.setAttribute('target','_blank');
          node.setAttribute('rel','noopener noreferrer');
        } catch { node.removeAttribute('href'); }
      }
    }
    root.replaceChildren(template.content);
  },[html]);
  return <div ref={box} className="ds-suggestions" />;
}

export function PublicResult({result}:{result:WebResult|string}) {
  return <section className="ds-lead ds-online">
    <div className="ds-origin">Google Search · Gemini · Non enregistré</div>
    {typeof result==='string'? <p>{result}</p> : <>
      <p style={{whiteSpace:'pre-line'}}>{result.text}</p>
      <div className="ds-links">{result.links.map((link,i)=>
        <a key={i} href={link.href} target="_blank" rel="noreferrer">{link.label} ↗</a>)}</div>
      <Suggestions html={result.suggestions}/>
    </>}
  </section>;
}

export function SourceResults({scan,known}:{scan:Scan;known:string[]}) {
  const key=(name:string)=>name.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}]+/gu,' ').trim();
  const names=new Map<string,Set<string>>();
  const conflicts=new Set<string>();
  const sources=new Map<string,Set<string>>();
  for (const lead of scan.leads) {
    if (lead.previous) continue;
    const source=lead.source || 'Wikidata';
    for (const parent of lead.parents ?? []) {
      const id=key(parent);
      if (!id || known.some(n=>key(n)===id)) continue;
      if (!names.has(id)) names.set(id,new Set());
      names.get(id)!.add(source);
      if (!sources.has(source)) sources.set(source,new Set());
      sources.get(source)!.add(id);
    }
  }
  if (sources.size>1) for (const [id,origins] of names) if (origins.size<sources.size) conflicts.add(id);
  const repeated=[...names.values()].some(s=>s.size>1);
  return <div className="ds-comparison">
    <small>Recherche du {new Date(scan.checked).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'})}</small>
    <ul className="ds-sources">{(scan.sources || [{name:'Wikidata',count:scan.leads.length,failed:scan.partial}]).map(s=>
      <li key={s.name} className={s.failed?'ds-failed':''}>{s.name} · {s.failed?'indisponible':s.count===0?'aucune piste':s.count+(s.count>1?' pistes':' piste')}</li>)}</ul>
    {!!names.size && <p><strong>Parents possibles</strong> · {[...names].map(([id,origins])=>{
      const display=scan.leads.flatMap(l=>l.parents || []).find(n=>key(n)===id);
      return display+' ('+[...origins].join(', ')+')';
    }).join(' · ')}</p>}
    {repeated && <p>Plusieurs sources citent le même nom. Vérifie leur indépendance et l’acte original.</p>}
    {!!conflicts.size && <p className="ds-warning">Les listes de parents diffèrent. Comparer les noms et les actes avant de conclure.</p>}
  </div>;
}
