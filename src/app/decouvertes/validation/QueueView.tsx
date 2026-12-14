'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { reviewProposal } from './actions';
import type { Queue, Decision } from '@/lib/research-review';
import ArchiveVisual from '@/components/ArchiveVisual';

const tabs = {pending:'À valider',blocked:'En attente',accepted:'Validées',dismissed:'Écartées'};
const batches = [
  {id:'copies', title:'Copies de fiches · fusions à valider'},
  {id:'fratries', title:'Parents et fratries'},
  {id:'metz', title:'Metz, Francfort et Paris'},
  {id:'alsace', title:'Alsace et Worms'},
  {id:'web', title:'Recherche en ligne · arbres publics'},
  {id:'web2', title:'Recherche en ligne · décédés avant 2000'},
];
const types = {sibling:'Fratrie',parent:'Filiation',date:'Date',archive:'Document',merge:'Fusion'};
export default function QueueView(initial:Queue) {
  const [{items,revision,coverage},setQueue] = useState(initial);
  const params=useSearchParams();
  const [tab,setTab] = useState<keyof typeof tabs>(params.get('etat')==='attente'?'blocked':'pending');
  const [evidence,setEvidence]=useState<Record<string,string>>({});
  const [kind,setKind] = useState('');
  const [confirmation,setConfirmation] = useState('');
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const lot = params.get('lot');
  const priority = lot==='gros-mercader';
  const checks = ['cycle-weill','cycle-levy','cycle-trenel','parents-charlotte','parents-lyon','parents-haguenauer','parents-daniel','copies-gros','copies-ramon','jeanne-1977','henriette-1820','pimor-deces-1866'];
  const batch = lot==='erreurs' ? {id:lot, title:'Corrections à vérifier'} : lot==='rita' ? {id:lot, title:'Rita Marina et Pablo Mercader Marina'} : priority ? {id:lot, title:'Gros et Mercader'} : batches.find(b=>b.id===lot);
  const selection = lot==='erreurs' ? checks.flatMap(key=>items.filter(p=>p.key===key)) : lot==='rita' ? items.filter(p=>p.key==='rita') : priority ? ['copies-gros','copies-ramon'].flatMap(key=>items.filter(p=>p.key===key)) : batch ? items.filter(p=>p.batch===batch.id) : items;
  const rows = selection.filter(p=>p.status===tab && (!kind || p.kind===kind));
  async function submit(p:Queue['items'][number],action:Decision) {
    setError(''); setMessage('');
    setBusy(true);
    try {
      const response = await reviewProposal(p.key,action,revision,action==='accept' && p.canDocument ? evidence[p.key] : undefined);
      if (!response.queue) { setError(response.error); return; }
      setQueue(response.queue);
      setEvidence(old=>({...old,[p.key]:''}));
      setMessage((p.kind==='merge' ? p.title : p.name)+' · '+(action==='accept' ? (p.kind==='merge' ? 'Correction appliquée. Elle reste annulable depuis l’historique tant qu’aucune autre modification n’a été faite.' : 'Modification appliquée avec ses sources.') : action==='reopen' ? 'Proposition rouverte.' : 'Proposition écartée. Arbre inchangé.'));
      setConfirmation('');
    } catch { setError('La réponse n’est pas arrivée. Recharge la page pour vérifier le résultat.'); }
    finally { setBusy(false); }
  }
  return <main className="discover review-list">
    <Link href="/decouvertes">← Découvertes</Link>
    <p className="folio-kicker">Recherche familiale</p>
    <h1>Propositions</h1>
    <p>Vérifie chaque changement avant de l’appliquer. Les références restent marquées « À vérifier » tant que les actes originaux n’ont pas été contrôlés.</p>
    <div className="ds-links">
      {batch ? <><strong>{batch.title} · {selection.length} proposition{selection.length===1?'':'s'}</strong>
        <Link href="/decouvertes/validation">Tout afficher</Link></> :
        batches.map(b=><Link key={b.id} href={'/decouvertes/validation?lot='+b.id}>{b.title} · {items.filter(p=>p.batch===b.id).length} propositions →</Link>)}
    </div>
    {lot==='erreurs' && <p>Chaque proposition se valide séparément. Les corrections de dates citent des arbres publiés. <Link href="/anomalies?type=liens">Revoir les incohérences →</Link></p>}
    {lot==='rita' && <p>Rita Marina est déjà reliée à Narciso Mercader comme épouse. Cette proposition concerne uniquement son lien de mère avec Pablo. <Link href="/tree?focus=67">Voir la branche de Pablo →</Link></p>}
    {priority && <p>Chaque correction est indépendante. Les deux hypothèses sur la famille Hauser restent en dehors de cette sélection.</p>}
    {batch?.id==='copies' && <div className="ds-links"><Link href="/decouvertes/validation?lot=gros-mercader">Examiner séparément Gros et Mercader →</Link></div>}
    {batch?.id==='copies' && <details className="review-change" open>
      <summary>Pourquoi ces propositions ?</summary>
      <p>Le fichier d’origine contient plusieurs exemplaires de mêmes familles. D’anciennes fusions ont regroupé des enfants sans toujours regrouper leurs parents : {coverage.ambiguous.length} fiches ont aujourd’hui plus de deux parents.</p>
      <p>Chaque proposition corrige un groupe de fiches d’un seul bloc, après avoir vérifié que le résultat reste cohérent. Une proposition qui dépend d’une autre reste en attente jusqu’à sa validation. La dernière correction s’annule depuis l’historique.</p>
    </details>}
    {batch?.id==='fratries' && <details className="review-change">
      <summary>Bilan des {coverage.total} fiches de l’arbre actuel</summary>
      <p>{coverage.noParents} sans parent relié, {coverage.oneParent} avec un seul parent et {coverage.twoParents} avec deux parents.</p>
      <p>{coverage.noSiblings} sans frère ou sœur identifié par un parent commun. Cela peut simplement venir d’une filiation manquante.</p>
      <p>Dates non renseignées · {coverage.noBirth} naissances et {coverage.noDeath} décès, personnes potentiellement en vie comprises.</p>
      <p>{coverage.ambiguous.length} fiches avec plus de deux parents. Vérifie les liens et les éventuels doublons avant toute fusion.</p>
      <div className="ds-links">{coverage.ambiguous.map(row=><Link key={row.id} href={'/person/'+row.id}>{row.name} ({row.count})</Link>)}</div>
    </details>}
    <nav aria-label="État des propositions">
      {(Object.keys(tabs) as (keyof typeof tabs)[]).map(t=><button key={t} aria-pressed={tab===t} disabled={busy}
        onClick={()=>{setTab(t);setKind('');setConfirmation('');setMessage('');setError('')}}>
        {tabs[t]} ({selection.filter(p=>p.status===t).length})</button>)}
    </nav>
    <div className="ds-fields">
      <select aria-label="Type de proposition" value={kind} disabled={busy} onChange={e=>{setKind(e.target.value);setConfirmation('')}}>
        <option value="">Tous les types</option><option value="parent">Filiations</option><option value="sibling">Frères et sœurs</option><option value="date">Dates</option><option value="archive">Documents et images</option><option value="merge">Copies de fiches</option>
      </select>
      <Link href="/history">Historique et annulation</Link>
    </div>
    {tab==='blocked' && rows.length>0 && <p className="review-change">Si tu as vérifié une source, indique sa référence pour valider la proposition. Si la fiche a changé ou dépend d’une autre, règle d’abord le problème indiqué. Tu peux aussi écarter une proposition sans modifier l’arbre.</p>}
    <p role="status" className="review-result">{message}</p>
    {!rows.length && lot==='rita' && tab==='pending' && selection[0] && selection[0].status!=='pending' ?
      <p>Cette proposition figure dans « {tabs[selection[0].status as keyof typeof tabs]} ».</p> :
      !rows.length && (priority && tab==='pending' && selection.every(p=>p.status==='accepted') ?
      <p>Les deux corrections sont validées. <Link href="/history">Consulter l’historique</Link></p> : <p>Aucune proposition dans cette sélection.</p>)}
    {rows.map(p=><article id={'proposition-'+p.key} key={p.key} aria-label={p.name+' · '+p.title}>
      <div className="ds-origin">{p.kind==='merge' ? (p.separate?.length ? 'Séparation de fiches' : types.merge) : <>{p.kind==='archive' && p.image ? 'Photographie' : types[p.kind]} · {p.hasTarget ? <Link href={'/person/'+p.target}>{p.name}</Link> : p.name}</>}</div>
      <h3>{p.title}</h3>
      {p.kind==='archive' && p.image && <ArchiveVisual title={p.title} image={p.image} url={p.refs[0][1]} credit={p.refs[0][0]} license={p.license}/>}
      {p.kind==='merge' && p.merge && tab!=='accepted' && tab!=='dismissed' && <div className="review-merge">
        {p.merge.separations.map(s=><p key={s.absorbed.id} className="review-change">Défaire l’ancienne fusion : la fiche n° {s.absorbed.id} ({s.absorbed.name}) redevient une personne distincte de <Link href={'/person/'+s.keeper.id}>{s.keeper.name}</Link> n° {s.keeper.id}{s.keeper.facts && ' · '+s.keeper.facts}.</p>)}
        {p.merge.unlinks.map(u=><p key={u.child.id+'-'+u.parent.id} className="review-change">Retirer le lien de parenté : <Link href={'/person/'+u.parent.id}>{u.parent.name}</Link> n° {u.parent.id} n’est plus parent de <Link href={'/person/'+u.child.id}>{u.child.name}</Link> n° {u.child.id}. Les deux fiches sont conservées.</p>)}
        {p.merge.sections.map(section=><section key={section.title} aria-label={section.title}>
          <h4>{section.title}</h4>
          <ul>{section.groups.map(group=><li key={group.keep.id}>
            <strong>Garder <Link href={'/person/'+group.keep.id}>{group.keep.name}</Link></strong> <span className="merge-facts">n° {group.keep.id}{group.keep.facts && ' · '+group.keep.facts}</span>
            <div className="merge-facts">Fusionner {group.drops.map((d,i)=><span key={d.id}>{i>0 && ', '}<Link href={'/person/'+d.id}>{d.name}</Link> n° {d.id}{d.facts && ' ('+d.facts+')'}</span>)}</div>
            {group.conflicts.length>0 && <ul>{group.conflicts.map(c=><li key={c.text} className={c.variant ? 'merge-variant' : 'merge-conflict'}>{c.text}</li>)}</ul>}
          </li>)}</ul>
        </section>)}
      </div>}
      {p.kind==='sibling' && <p className="review-change">Parents communs · {p.current}
        {(tab==='pending'||p.canDocument) && <><br/>Créer une fiche et la relier à ces deux parents. Les sources seront ajoutées aux quatre fiches.</>}</p>}
      {(tab==='pending'||p.canDocument) && p.kind!=='sibling' && p.kind!=='merge' && <p className="review-change">{p.kind==='parent' ?
        <>Parents actuels · {p.current}<br/>{p.existing?'Relier la fiche existante':'Créer et relier une fiche avec cette identité'}. Aucune union ajoutée.</> :
        p.kind==='date' ? 'Date avant modification · '+p.current : p.image ? 'Afficher cette image depuis Wikimedia sur la fiche et dans l’album.' : 'Ajouter le lien au document sur la fiche.'}</p>}
      <p>{p.detail}</p><p className="ds-warning">{p.caution}</p>
      <div className="ds-links">{p.refs.map(([label,href])=><a target="_blank" rel="noreferrer" key={href} href={href}>{label} ↗</a>)}</div>
      {tab==='blocked' && <>
        <p className="review-change"><strong>{p.canDocument?'Source à vérifier':'Vérification préalable'}</strong><br/>{p.reason}</p>
        {!p.canDocument && <div className="ds-review">
          {p.hasTarget && <Link href={'/person/'+p.target+'?tab=famille'}>Comparer la fiche</Link>}
          {p.hasTarget && <Link href={'/person/'+p.target+'?tab=sources'}>Consulter les sources</Link>}
          {(p.target.startsWith('research-') || (p.kind==='merge' && p.after) || p.kind==='sibling') &&
            <button disabled={busy} onClick={()=>{setKind('');setTab('pending');setConfirmation('');window.scrollTo(0,0)}}>Voir les propositions à valider</button>}
          <button disabled={busy} onClick={()=>submit(p,'dismiss')}>Écarter</button>
        </div>}
      </>}
      {tab==='accepted' && <div className="ds-links"><Link href={'/person/'+p.target+(p.kind==='merge' ? '' : '?tab=sources')}>{p.kind==='merge' ? 'Voir la fiche conservée' : 'Voir les sources'}</Link>
        {p.linkedId && <Link href={'/person/'+p.linkedId}>Voir la fiche</Link>}</div>}
      {tab==='dismissed' && <button disabled={busy} onClick={()=>submit(p,'reopen')}>Réexaminer</button>}
      {(tab==='pending'||p.canDocument) && (confirmation===p.key ?
        <div className="ds-controls">
          <strong>{p.title}</strong>
          {p.kind==='merge' ?
            <p>{p.merge?.extra ? (p.merge.extra===1?'Une fiche en double sera regroupée avec la fiche indiquée. ':p.merge.extra+' fiches en double seront regroupées avec les fiches indiquées. ') : ''}Tout est appliqué d’un seul bloc, visible par la famille, et annulable depuis l’historique tant qu’aucune autre modification n’a été faite.</p> :
            <p>Ce changement et ses références seront enregistrés {p.kind==='sibling'?'sur les quatre fiches':p.kind==='parent'?'sur les deux fiches':'sur la fiche'} et visibles par la famille.</p>}
          {p.canDocument && <label className="review-evidence">Source consultée et fait vérifié
            <textarea required maxLength={1500} rows={3} disabled={busy} value={evidence[p.key]??''}
              placeholder="Ex. commune, année, numéro d’acte et information qui confirme la proposition"
              onChange={e=>setEvidence({...evidence,[p.key]:e.target.value})}/>
            <small>1 500 caractères maximum. Cette note sera visible dans les sources de la famille.</small>
          </label>}
          <div className="ds-review"><button className="primary-action" disabled={busy || (p.canDocument && !evidence[p.key]?.trim())} onClick={()=>submit(p,'accept')}>{busy?'Enregistrement…':'Confirmer et appliquer'}</button>
            <button disabled={busy} onClick={()=>setConfirmation('')}>Annuler</button></div>
        </div> :
        <div className="ds-review"><button className="primary-action" disabled={busy} onClick={()=>{setConfirmation(p.key);setError('')}}>{p.canDocument?'Valider avec une source':'Valider'}</button>
          <button disabled={busy} onClick={()=>submit(p,'dismiss')}>Écarter</button>
          {p.linkedId && <Link href={'/person/'+p.linkedId}>Voir la fiche</Link>}
        </div>)}
    </article>)}
    {error && <div role="alert" className="review-result ds-warning">{error} <button onClick={()=>window.location.reload()}>Recharger</button></div>}
  </main>;
}
