'use client';

import { useMemo, useRef, useState } from 'react';
import type { ReviewTree } from '../lib/review-copy';
import './reference-tree.css';

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
type Person = ReviewTree['people'][number];
type Entry = ReviewTree['entries'][number];
type View = 'tree' | 'review' | 'jobs' | 'pairs';
type Props = { data: ReviewTree; focus?: string; start?: View; offline?: boolean };

function Source({ url, label }: { url?: string; label: string }) {
  return url && /^https?:\/\//i.test(url)
    ? <a href={url} target="_blank" rel="noopener noreferrer">{label}</a> : <span>{label}</span>;
}

export default function ReferenceTree({ data, focus, start = 'tree', offline = false }: Props) {
  const { people, entries, pairs, addedJobs } = data;
  const index = useMemo(() => new Map(people.map(p => [p.id, p])), [people]);
  const first = (focus && (index.get(focus) ?? index.get(pairs.find(([,old]) => old === focus)?.[0] ?? '')))
    || index.get('79') || people[0];
  const [trail, setTrail] = useState([first.id]);
  const person = index.get(trail.at(-1)!)!;
  const [view, setView] = useState<View>(start);
  const [level, setLevel] = useState('all');
  const [query, setQuery] = useState('');
  const top = useRef<HTMLDivElement>(null);
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const matches = (p: Person, extra = '') => {
    const s = normalize([p.name,p.job,p.born,p.died,extra].filter(Boolean).join(' '));
    return words.every(w => s.includes(w));
  };
  const jobs = people.filter(p => p.job);
  const found = (view === 'jobs' ? jobs : people).filter(p => matches(p))
    .sort((a,b) => Number(addedJobs.includes(b.id))-Number(addedJobs.includes(a.id)) || a.name.localeCompare(b.name,'fr'));
  const probable = entries.filter(e => e.probable).length;
  const filtered = entries.filter(e => (level === 'all' || (level === 'probable') === e.probable)
    && matches(index.get(e.target)!, e.title+' '+e.detail));
  const sources = entries.filter(e => e.target === person.id || e.linked === person.id);
  const siblings = [...new Set(person.parents.flatMap(id => index.get(id)!.children))].filter(id => id !== person.id);
  function open(next: View) {
    setView(next);
    setQuery('');
    top.current?.scrollIntoView({ block: 'start' });
  }
  function show(id: string) {
    if (person.id !== id) setTrail(prev => [...prev.slice(-49),id]);
    open('tree');
  }
  function card(id: string, label?: string) {
    const p = index.get(id)!;
    return <button type="button" className="rc-card" key={id} onClick={() => show(id)}>
      {label && <small>{label}</small>}
      <strong>{p.name}</strong>
      {p.years && <span>{p.years}</span>}
      {p.job && <em>{p.job}{p.jobSource?.probable && ' (probable)'}</em>}
    </button>;
  }
  function proof(e: Entry, i: number) {
    return <details key={i} className="rc-proof">
      <summary><span className={e.probable ? 'rc-probable' : 'rc-certain'}>{e.probable ? 'Probable' : 'Certaine'}</span>
        {view === 'review' && <strong>{index.get(e.target)!.name} · </strong>}{e.title}
      </summary>
      <p>{e.detail}</p>
      {e.locator && <p><strong>{e.locator}</strong></p>}
      {e.caution && <p className="rc-note">{e.caution}</p>}
      {e.refs.map(([label,url],n) => <p key={n}><Source url={url} label={label}/></p>)}
      {[e.target,e.linked].filter(id => id && (view === 'review' || id !== person.id)).map(id =>
        <button key={id} type="button" className="rc-link" onClick={() => show(id)}>Voir {index.get(id)?.name} →</button>)}
    </details>;
  }
  const tabs: [View,string,number][] = [['tree','Arbre',people.length],['jobs','Métiers',jobs.length],
    ['review','Propositions',entries.length],['pairs','Doublons',pairs.length]];
  return <div className="rc" ref={top}>
    <header className="rc-head">
      <div>
        <span className="rc-overline">Famille Dudouyt · 1ᵉʳ janvier 2027</span>
        <h1>Arbre généalogique</h1>
      </div>
      <span className="rc-tag">{offline ? 'Copie privée' : 'Lecture seule'}</span>
    </header>
    <div className="rc-banner" role="status">
      <span><strong>{offline ? 'Consultation hors ligne.' : 'Base familiale indisponible.'}</strong>{' '}
      Cette copie de l’export Heredis comprend les propositions retenues. Les dernières modifications du site peuvent manquer.</span>
      {!offline && <button type="button" onClick={() => window.location.reload()}>Réessayer</button>}
    </div>
    <nav aria-label="Explorer la copie">{tabs.map(([v,label,count]) =>
      <button key={v} type="button" aria-pressed={v===view} onClick={() => open(v)}>{label} <span>{count}</span></button>)}</nav>
    {view !== 'pairs' && <div className="rc-tools">
      {view === 'tree' && trail.length > 1 && <button type="button" onClick={()=>{
        setQuery(''); setTrail(prev=>prev.slice(0,-1));
      }}>← Retour</button>}
      <label>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Rechercher" placeholder={view === 'review' ? 'Nom ou proposition' : 'Nom, métier, année ou commune'}
          value={query} onChange={e => setQuery(e.currentTarget.value)}/>
      </label>
      {view === 'review' && <select aria-label="Niveau de confiance" value={level} onChange={e=>setLevel(e.target.value)}>
        <option value="all">Tous les niveaux</option><option value="certain">Certaines ({entries.length-probable})</option>
        <option value="probable">Probables ({probable})</option>
      </select>}
    </div>}
    {view === 'tree' && !words.length && <>
      <section className="rc-graph" aria-label="Liens familiaux">
        {!!person.parents.length && <div className="rc-row rc-up">
          <h2>Parents</h2>
          <div className="rc-grid">{person.parents.map(id => card(id))}</div>
        </div>}
        <div className="rc-center" aria-live="polite">
          <h2>{person.name}</h2>
          {person.job && <em>{person.job}{person.jobSource?.probable && ' (probable)'}</em>}
          {person.born && <p>Naissance · {person.born}</p>}
          {person.died && <p>Décès · {person.died}</p>}
        </div>
        {!!person.children.length && <div className="rc-row rc-down">
          <h2>Enfants</h2>
          <div className="rc-grid">{person.children.map(id => card(id))}</div>
        </div>}
      </section>
      {(!!person.jobSource || !!sources.length) && <section className="rc-section">
        <h2>Sources et propositions</h2>
        {person.jobSource && <p>Métier{person.jobSource.probable ? ' probable' : ''} · <Source {...person.jobSource}/></p>}
        {sources.map(proof)}
      </section>}
      {!!person.partners.length && <section className="rc-section">
        <h2>Unions et relations</h2><div className="rc-grid">{person.partners.map(p => card(p.id,p.label))}</div>
      </section>}
      {!!siblings.length && <section className="rc-section">
        <h2>Frères et sœurs</h2><div className="rc-grid">{siblings.map(id => card(id))}</div>
      </section>}
      {!!(person.adoptive.length+person.adopted.length) && <section className="rc-section"><h2>Adoption</h2>
        <div className="rc-grid">{person.adoptive.map(id=>card(id,'Parent adoptif'))}{person.adopted.map(id=>card(id,'Enfant adopté'))}</div>
      </section>}
    </>}
    {((view === 'tree' && !!words.length) || view === 'jobs') && <section className="rc-section">
      <h2 aria-live="polite">{found.length} fiche{found.length === 1 ? '' : 's'}{view==='jobs' && !words.length && ' · '+addedJobs.length+' métiers renseignés'}</h2>
      {view === 'jobs' && <p>Le métier le plus récent est retenu. Sans date, le dernier saisi est affiché. Une correction familiale reste prioritaire.</p>}
      <div className="rc-grid">{found.map(p=>card(p.id,addedJobs.includes(p.id) ? 'Métier ajouté' : undefined))}</div>
    </section>}
    {view === 'review' && <section className="rc-section">
      <h2 aria-live="polite">{filtered.length} proposition{filtered.length === 1 ? '' : 's'}</h2>
      <p>Le niveau de confiance concerne le fait ou le document indiqué. Ouvre une ligne pour voir les sources et les réserves.</p>
      {filtered.map(proof)}
    </section>}
    {view === 'pairs' && <section className="rc-section">
      <h2>Doublons probables regroupés</h2>
      <div className="rc-grid">{pairs.map(([keep,drop])=>card(keep,'Fiches '+keep+' et '+drop))}</div>
    </section>}
  </div>;
}
