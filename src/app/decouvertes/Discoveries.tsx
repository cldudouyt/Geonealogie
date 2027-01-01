'use client';
import Link from 'next/link';
import { useSession } from '@/components/SessionContext';
import { useState, useRef, useEffect } from 'react';
import { PublicResult, SourceResults } from './SourceResults';
import { researchLinks, type Lead, type Scan, type Target, type WebResult } from '@/lib/discoveries';

type Entry = Target & {known:string[];token:string; local:Lead[]; scan?:Scan; reviews:Record<string,string>};
type Props = {web:'hidden'|'available'|'unconfigured';start:{id:string;name:string};whole:boolean;counts:{total:number;none:number;one:number};entries:Entry[]};
const choices = [['kept','Retenir'],['later','À revoir'],['dismissed','Écarter']];
const allLeads = (p:Entry) => [...p.local,...(p.scan?.leads ?? [])];
const norm = (s:string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
async function request(p:Entry, action:Record<string,string>, signal?:AbortSignal) {
  const res = await fetch('/api/discoveries',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:p.id,token:p.token,...action}),signal});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Recherche impossible.');
  return data;
}

export default function Discoveries({start,whole,counts,entries,web}:Props) {
  const { isAdmin } = useSession();
  const [rows,setRows] = useState(entries);
  const [q,setQ] = useState('');
  const [filter,setFilter] = useState('');
  const [status,setStatus] = useState('');
  const [busy,setBusy] = useState('');
  const [recent,setRecent] = useState<string[]>([]);
  const [includeWeb,setIncludeWeb]=useState(false);
  const [answers,setAnswers]=useState<Record<string,WebResult|string>>({});
  const [saving,setSaving] = useState(false);
  const [limit,setLimit] = useState(10);
  const controller = useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  const filtered = rows.filter(p => norm(p.name+' '+(p.place||'')).includes(norm(q.trim())) &&
    (!filter || (filter==='new' ? !p.scan?.sources || p.scan.partial : allLeads(p).some(l=>filter==='leads' || p.reviews[l.key]===filter))));
  const pending = filtered.filter(p=>!p.scan?.sources);
  const batch = (pending.length ? pending : [...filtered].sort((a,b)=>
    (a.scan?.checked || '').localeCompare(b.scan?.checked || ''))).slice(0,10);
  const base = '/decouvertes?root='+encodeURIComponent(start.id);
  const disabled = !!busy || saving;
  function patch(id:string, update:(row:Entry)=>Entry) {
    setRows(prev => prev.map(p=>p.id===id ? update(p) : p));
  }
  async function search(list:Entry[]) {
    if (disabled || controller.current || !list.length) return;
    const c = new AbortController();
    controller.current = c;
    if (list === batch) setRecent(list.map(p=>p.id));
    if (filter==='new' || (includeWeb && filter)) { setFilter(''); setLimit(rows.length); setRecent(list.map(p=>p.id)); }
    let done=0, failed=0, hits=0, webHits=0;
    const runWeb = web==='available' && includeWeb;
    setAnswers(old=>Object.fromEntries(Object.entries(old).filter(([id])=>!list.some(p=>p.id===id))));
    setIncludeWeb(false);
    try {
      for (const p of list) {
        if (c.signal.aborted) break;
        setBusy(p.id);
        setStatus('Recherche '+(done+1)+' sur '+list.length+' · '+p.name);
        const data = await request(p,{action:'search'},c.signal);
        patch(p.id,row=>({...row,scan:data.scan}));
        if (data.unavailable) failed++;
        hits += (data.scan as Scan).leads.filter(l=>!l.previous).length;
        done++;
        if (runWeb && !c.signal.aborted) {
          setStatus('Google Search · '+done+' sur '+list.length+' · '+p.name);
          try {
            const {answer}=await request(p,{action:'public-pages'},c.signal);
            if (answer) webHits++;
            setAnswers(old=>({...old,[p.id]:answer || 'Aucune réponse accompagnée de sources vérifiables.'}));
          } catch (error) {
            if (c.signal.aborted) break;
            const message=error instanceof Error ? error.message : 'Recherche web indisponible.';
            setAnswers(old=>({...old,[p.id]:message}));
          }
        }
      }
      setStatus(c.signal.aborted ? 'Recherche arrêtée. Les pistes enregistrées sont conservées.' :
        done+(done>1?' fiches consultées':' fiche consultée')+' · '+hits+(hits>1?' pistes':' piste')+' dans les trois catalogues.'+
        (runWeb ? ' Réponses web avec sources · '+webHits+' sur '+done+'.' : '')+
        (failed ? ' Résultats partiels pour '+failed+(failed>1?' fiches.':' fiche.')+' Les pistes antérieures sont conservées.' : ''));
    } catch (e) {
      setStatus(c.signal.aborted ? 'Recherche arrêtée. Les résultats obtenus sont conservés.' :
        (e instanceof Error ? e.message : 'Recherche interrompue.')+' Fiches traitées · '+done);
    } finally { controller.current=null; setBusy(''); }
  }
  async function review(p:Entry,key:string,review:string) {
    setSaving(true);
    try {
      await request(p,{action:'review',key,review});
      patch(p.id,row=>({...row,reviews:{...row.reviews,[key]:review}}));
      setStatus(review ? 'Choix enregistré dans ton carnet. Arbre inchangé.' : 'Choix annulé.');
    } catch(e) { setStatus(e instanceof Error ? e.message : 'Enregistrement impossible.'); }
    finally { setSaving(false); }
  }
  return <main className="discover">
    <Link href={'/tree?focus='+encodeURIComponent(start.id)}>← Retour à l’arbre</Link>
    <div className="ds-title">
      <h1>Découvertes</h1>
      {isAdmin && <Link className="ds-proposals" href="/decouvertes/validation">Propositions <span aria-hidden="true">→</span></Link>}
    </div>
    {isAdmin && <Link className="register-promo" href="/decouvertes/validation?lot=noms">
      <span><small>Propositions</small><strong>Recherche par nom de famille</strong>
        Explorer les répertoires, retrouver les archives par département et vérifier les nouveaux actes</span><span aria-hidden="true">→</span>
    </Link>}
    {isAdmin && <Link className="register-promo" href="/decouvertes/validation?lot=familles">
      <span><small>Propositions</small><strong>Recherche sur tout l’arbre</strong>
        Suivre chaque fiche, consulter les documents et vérifier les nouvelles pistes</span><span aria-hidden="true">→</span>
    </Link>}
    {isAdmin && <Link className="register-promo" href="/decouvertes/validation?lot=patrimoine">
      <span><small>Archives familiales</small><strong>Photos, biographies et actes</strong>
        Parcourir les portraits de famille et les registres de l’Eure</span><span aria-hidden="true">→</span>
    </Link>}
    {isAdmin && <Link className="register-promo" href="/decouvertes/validation?lot=branches">
      <span><small>Toutes les branches</small><strong>Actes et références de décès</strong>
        Rechercher une fiche, ouvrir un registre et vérifier les propositions</span><span aria-hidden="true">→</span>
    </Link>}
    {isAdmin && <Link className="register-promo" href="/decouvertes/validation?lot=eure">
      <span><small>Archives départementales · Eure</small><strong>Familles de l’Eure</strong>
        Houdet, Gaillard, Rouland et Lédos · actes et filiations à vérifier</span><span aria-hidden="true">→</span>
    </Link>}
    {isAdmin ? <Link className="register-promo" href="/decouvertes/validation?lot=registres">
      <span><small>Dossier de recherche</small><strong>De Remiremont à Strasbourg</strong>
      Kinsbourg, Weill et Haguenauer · filiations, actes et photos</span><span aria-hidden="true">→</span>
    </Link> :
      <p>La rubrique <strong>Propositions</strong> est réservée aux administrateurs. Tu peux conserver des pistes dans ton carnet de recherche.</p>}
    <h2>Carnet de recherche</h2>
    <p>Retrouve les parents manquants. Les pistes que tu retiens restent dans ton carnet, sans modifier l’arbre.</p>
    <nav aria-label="Périmètre">
      <Link aria-current={!whole?'page':undefined} href={base}>Ancêtres de {start.name}</Link>
      <Link aria-current={whole?'page':undefined} href={base+'&scope=all'}>Tout l’arbre</Link>
    </nav>
    <dl>{[[counts.total,whole?'Fiches':'Ancêtres'],[counts.none,'Sans parent connu'],[counts.one,'Un parent connu'],[entries.length,'À explorer']].map(([n,label])=>
      <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}</dl>
    <section className="ds-controls" aria-label="Recherche manuelle">
      <div className="ds-fields">
        <input type="search" aria-label="Nom ou commune" placeholder="Nom ou commune…" value={q} disabled={disabled}
          onChange={e=>{setQ(e.target.value);setRecent([]);setLimit(10)}}/>
        <select value={filter} disabled={disabled} aria-label="Filtrer les pistes" onChange={e=>{setFilter(e.target.value);setRecent([]);setLimit(10)}}>
          <option value="">Toutes les fiches</option><option value="new">À interroger</option><option value="leads">Avec des pistes</option>
          <option value="kept">Retenues</option><option value="later">À revoir</option><option value="dismissed">Écartées</option>
        </select>
        {busy ? <button onClick={()=>controller.current?.abort()}>Arrêter la recherche</button> :
          <button className="primary-action" disabled={!batch.length || saving} onClick={()=>search(batch)}>{includeWeb?'Rechercher avec Google':'Rechercher des pistes'} ({batch.length})</button>}
      </div>
      <p>Au clic, Wikidata, Open Archives et la BnF reçoivent uniquement les noms et prénoms des personnes dont le décès est renseigné. Dix fiches maximum par recherche.</p>
      {web==='unconfigured' && <p>La recherche des pages publiques de Geneanet et FamilySearch via Google n’est pas configurée dans cet environnement. Les liens directs restent disponibles sur chaque fiche.</p>}
      {web==='available' && <div className="ds-web-option">
        <label><input type="checkbox" checked={includeWeb} disabled={disabled} onChange={e=>setIncludeWeb(e.target.checked)}/>
          Inclure les pages publiques de Geneanet et FamilySearch via Google</label>
        <p>Pour la prochaine recherche uniquement. Gemini reçoit aussi les années et la commune. Le service peut être facturé par Google pour chaque fiche. Les réponses web sont temporaires et la couverture dépend de l’index Google.</p>
      </div>}
      <p role="status">{status}</p>
    </section>
    <h2>{filtered.length} {filtered.length===1?'fiche':'fiches'} à explorer</h2>
    {!filtered.length && <p>Aucune fiche éligible pour cette sélection. Essaie un autre filtre ou élargis à tout l’arbre.</p>}
    {[...filtered].sort((a,b)=>Number(recent.includes(b.id))-Number(recent.includes(a.id))).slice(0,limit).map(p=>{
      const leads=allLeads(p).filter(l=>!filter || filter==='new' || filter==='leads' || p.reviews[l.key]===filter);
      return <article key={p.id} aria-label={p.name}>
        <header><div>
          <h3><Link href={'/person/'+encodeURIComponent(p.id)}>{p.name}</Link></h3>
          <p>{p.birth || '?'} – {p.death}{p.place && ' · '+p.place} · {p.missing===2?'Parents inconnus':'Un parent à retrouver'}</p>
        </div><button disabled={disabled} onClick={()=>search([p])}>{busy===p.id?'Recherche…':includeWeb?'Rechercher avec Google':p.scan?'Relancer':'Rechercher'}</button></header>
        {p.scan && <SourceResults scan={p.scan} known={p.known}/>}
        {answers[p.id] && <PublicResult result={answers[p.id]}/>}
        {leads.map(l=><section className="ds-lead" key={l.key}>
          <div className="ds-origin">{l.key.startsWith('tree-')?'Dans ton arbre':l.key.startsWith('note-')?'Recherche initiale':l.source || 'Wikidata'}{l.previous && ' · résultat antérieur'}</div>
          <h4>{l.title}</h4>
          <p>{l.detail}</p>
          {l.caution && <p className="ds-warning">{l.caution}</p>}
          <div className="ds-links">{l.links.map(a=><a key={a.href} href={a.href} target="_blank" rel="noreferrer">{a.label} ↗</a>)}</div>
          <div className="ds-review" role="group" aria-label={'Avis sur '+l.title}>{choices.map(([value,label])=>
            <button type="button" disabled={disabled} key={value} aria-pressed={p.reviews[l.key]===value}
              onClick={()=>review(p,l.key,p.reviews[l.key]===value?'':value)}>{label}</button>)}</div>
        </section>)}
        <details><summary>Consulter d’autres archives</summary>
          <p>Chaque lien ouvre une recherche nominative sur le site choisi. Certains actes nécessitent un compte.</p>
          <div className="ds-links">{researchLinks(p).map(a=><a key={a.label} target="_blank" rel="noreferrer" href={a.href}>{a.label} ↗</a>)}
          <Link href={'/person/'+encodeURIComponent(p.id)+'?tab=sources'}>Sources de la fiche</Link></div>
        </details>
      </article>
    })}
    {filtered.length>limit && <button onClick={()=>setLimit(n=>n+10)}>Afficher la suite</button>}
  </main>;
}
