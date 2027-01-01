'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { reviewProposal } from './actions';
import type { Queue, Decision } from '@/lib/research-review';
import ArchiveVisual from '@/components/ArchiveVisual';

const tabs = {pending:'À valider',blocked:'En attente',accepted:'Validées',dismissed:'Écartées'};
const searchable = (s:string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const batches = [
  {id:'noms', title:'Recherche par nom de famille'},
  {id:'familles', title:'Recherche sur tout l’arbre'},
  {id:'patrimoine', title:'Photos, biographies et actes'},
  {id:'branches', title:'Actes et références de décès'},
  {id:'eure', title:'Familles de l’Eure'},
  {id:'registres', title:'De Remiremont à Strasbourg'},
  {id:'copies', title:'Copies de fiches · fusions à valider'},
  {id:'fratries', title:'Parents et fratries'},
  {id:'metz', title:'Metz, Francfort et Paris'},
  {id:'alsace', title:'Alsace et Worms'},
  {id:'web', title:'Recherche en ligne · arbres publics'},
  {id:'web2', title:'Recherche en ligne · décédés avant 2000'},
];
const types = {place:'Lieu',sibling:'Fratrie',parent:'Filiation',date:'Date',archive:'Document',merge:'Fusion'};
export default function QueueView(initial:Queue) {
  const [{items,revision,coverage,people,surnames,integration},setQueue] = useState(initial);
  const params=useSearchParams();
  const [tab,setTab] = useState<keyof typeof tabs>(params.get('etat')==='attente'?'blocked':params.get('etat')==='validees'?'accepted':'pending');
  const [evidence,setEvidence]=useState<Record<string,string>>({});
  const [query,setQuery]=useState('');
  const [blockFilter,setBlockFilter]=useState('all');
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
  const terms=searchable(query).split(' ').filter(Boolean);
  const matches=selection.filter(p=>{
    if (kind==='photo') {
      if (p.kind!=='archive' || !p.image) return false;
    } else if (kind==='insee') {
      if (p.kind!=='archive' || !p.indexEntry) return false;
    } else if (kind==='civil' ? p.kind!=='archive' || !p.civilEvent : kind && p.kind!==kind) return false;
    if (!terms.length) return true;
    const words=searchable([p.title,p.name,p.locator,p.detail,p.current,...p.refs.map(([label])=>label)].join(' '));
    return terms.every(t=>words.includes(t));
  });
  const held=matches.filter(p=>p.status==='blocked');
  const sources=held.filter(p=>p.canDocument).length;
  const rows = matches.filter(p=>p.status===tab && (tab!=='blocked' || blockFilter==='all' || p.canDocument===(blockFilter==='source')));
  function clearFilters() { setKind('');setQuery('');setBlockFilter('all');setConfirmation(''); }
  function changeTab(t:keyof typeof tabs) {
    setTab(t);setBlockFilter('all');setConfirmation('');setMessage('');setError('');
    const url=new URL(window.location.href);
    if(t==='blocked') url.searchParams.set('etat','attente');
    else if(t==='accepted') url.searchParams.set('etat','validees');
    else url.searchParams.delete('etat');
    window.history.replaceState(null,'',url);
  }
  const prerequisites = (target:string) => target.startsWith('research-') ?
    items.find(item=>item.key===target.slice(9) && (item.kind==='parent' || item.kind==='sibling') && item.status==='pending') : undefined;
  function seePending(target:string) {
    clearFilters();changeTab('pending');
    const before=prerequisites(target);
    requestAnimationFrame(()=>{
      const card=before && document.getElementById('proposition-'+before.key);
      if (card) {card.focus({preventScroll:true});card.scrollIntoView({block:'center'});}
      else window.scrollTo(0,0);
    });
  }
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
    <header className="review-top"><Link href="/decouvertes">← Découvertes</Link><Link href="/history">Historique et annulation</Link></header>
    <p className="folio-kicker">Recherche familiale</p>
    <h1>{batch?.title ?? 'Propositions'}</h1>
    {integration && !lot && <div className="register-promo">
      <span><small>Intégration du 1er janvier 2027</small>
        <strong>{integration.count} propositions intégrées · {integration.pairs} doublons regroupés · {integration.occupations} métiers renseignés</strong>
        <span>Les actes, les relevés et les rapprochements probables restent distingués sur chaque fiche.</span>
      </span>
      <Link href="/history">Historique et annulation</Link>
    </div>}
    {batch ? <Link className="review-back" href="/decouvertes/validation">Toutes les propositions →</Link> :
      <p>Compare les sources avant d’ajouter une personne, une date, un lieu ou un document à l’arbre.</p>}
    {!batch && <Link className="register-promo" href="/decouvertes/validation?lot=noms">
      <span><small>Répertoires et actes</small><strong>Recherche par nom de famille</strong>
        <span>{surnames.rows.length} noms · {items.filter(p=>p.batch==='noms' && p.status==='pending').length} à valider · {items.filter(p=>p.batch==='noms' && p.status==='blocked').length} en attente</span></span><span aria-hidden="true">→</span>
    </Link>}
    {lot==='noms' && <SurnameDirectory surnames={surnames} people={people} items={items}/>}
    {!batch && <Link className="register-promo" href="/decouvertes/validation?lot=familles">
      <span><small>Toutes les branches</small><strong>Recherche sur tout l’arbre</strong>
        <span>{people.length} fiches · {items.filter(p=>p.batch==='familles' && p.status==='pending').length} propositions à valider · {items.filter(p=>p.batch==='familles' && p.status==='blocked').length} en attente</span></span><span aria-hidden="true">→</span>
    </Link>}
    {lot==='familles' && <>
      <p>Les 836 fiches de l’export ont été comparées localement aux <a href="https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees" target="_blank" rel="noreferrer">61 fichiers de décès de l’Insee</a> de 1970 à novembre 2026 et aux <a href="https://www.data.gouv.fr/datasets/dossiers-individuels-de-la-legion-dhonneur-conserves-aux-archives-nationales-base-leonore" target="_blank" rel="noreferrer">381 156 notices Léonore</a>. Les actes de l’Eure ont fait l’objet de recherches ciblées dans les registres.</p>
      <p>Ce lot concerne {new Set(selection.map(p=>p.target)).size} fiches. Chaque document, date ou lieu se valide séparément. Consulte « En attente » pour les identités à confirmer et les photos du général Bosquet.</p>
      <ActDirectory items={items} people={people} allSources/>
    </>}
    {!batch && <Link className="register-promo" href="/decouvertes/validation?lot=patrimoine">
      <span><small>Archives familiales</small><strong>Photos, biographies et actes</strong>
        <span>{items.filter(p=>p.batch==='patrimoine' && p.status==='pending').length} à valider · {items.filter(p=>p.batch==='patrimoine' && p.status==='blocked').length} en attente</span></span><span aria-hidden="true">→</span>
    </Link>}
    {lot==='patrimoine' && <p>Les photos validées rejoignent la fiche et l’album. Chaque acte ouvre le registre à la bonne page. Les changements de date se valident séparément. Consulte « En attente » pour les identités à vérifier.</p>}
    {!batch && <Link className="register-promo" href="/decouvertes/validation?lot=branches">
      <span><small>Toutes les branches</small><strong>Actes et références de décès</strong>
        Registres et fichier Insee · {items.filter(p=>p.batch==='branches' && p.status==='pending').length} à valider</span>
      <span aria-hidden="true">→</span></Link>}
    {lot==='branches' && <>
      <p>Les actes ouvrent une page de registre. Les références Insee indiquent où demander une copie. Les ajouter à une fiche ne change ni les dates ni les filiations.</p>
      <ActDirectory items={items} people={people}/>
    </>}
    {!batch && <Link className="register-promo" href="/decouvertes/validation?lot=eure">
      <span><small>Archives départementales · Actes numérisés</small><strong>Familles de l’Eure</strong>
        Houdet, Gaillard, Rouland et Lédos · {items.filter(p=>p.batch==='eure' && p.status==='pending').length} à valider</span>
      <span aria-hidden="true">→</span></Link>}
    {lot==='eure' && <p>Pour consulter uniquement les originaux, sélectionne « Actes d’état civil ». Chaque acte peut être ajouté à la fiche sans accepter les corrections proposées.</p>}
    {lot==='eure' && <details className="register-notes">
      <summary>Comment vérifier les actes et remonter la branche ?</summary>
      <p>Les liens AD 27 ouvrent les pages des registres de l’Eure. Pour un acte sur deux vues, ouvre aussi la suite. Les dates, lieux et liens de parenté se valident séparément.</p>
      <p>Commence par les parents de Rose Gaillard et d’Eugénie Rouland pour accéder aux générations précédentes. Dans « En attente », le bouton « Voir la filiation à valider » te ramène au lien nécessaire.</p>
    </details>}
    {!batch && <Link className="register-promo" href="/decouvertes/validation?lot=registres">
      <span><small>Dossier de recherche · Vosges et Bas-Rhin</small><strong>De Remiremont à Strasbourg</strong>
        Kinsbourg, Weill et Haguenauer · {items.filter(p=>p.batch==='registres' && p.status==='pending').length} à valider</span>
      <span aria-hidden="true">→</span></Link>}
    {lot==='registres' && <details className="register-notes">
      <summary>Quels documents ont été consultés ?</summary>
      <p>Les photos de la ville de Remiremont et les transcriptions de Wolfisheim et de Strasbourg permettent de comparer plusieurs générations. Les liens vers les registres des Vosges et du Bas-Rhin servent à retrouver les actes originaux. Les images de ces actes restent à contrôler.</p>
      <p>Pour Roger Kinsbourg, les listes du fonds Gounand et l’extrait numérisé de la cote 6 J 63 en Côte-d’Or n’ont pas permis d’identifier une fiche à son nom. Cette piste reste ouverte.</p>
      <div className="ds-links">
        <a target="_blank" rel="noreferrer" href="https://www.archinoe.net/console/filemanager/stream.php?path=/mnt/lustre/ad21/ir/archives_d_origine_privee/achats_dons_legs_ou_depots_d_archives_d_origine_privee_serie_f_close_et_serie_j_/frad021_000000011_liste_6j61.pdf">AD 21 · liste 6 J 61 (PDF) ↗</a>
        <a target="_blank" rel="noreferrer" href="https://www.archinoe.net/console/filemanager/stream.php?path=/mnt/lustre/ad21/ir/archives_d_origine_privee/achats_dons_legs_ou_depots_d_archives_d_origine_privee_serie_f_close_et_serie_j_/frad021_000000011_liste_6j62.pdf">AD 21 · liste 6 J 62 (PDF) ↗</a>
        <a target="_blank" rel="noreferrer" href="https://archives.cotedor.fr/v2/ad21/visualiseur/ir_ead_visu_lien.html?ir=23442&amp;id=853078559">AD 21 · extrait 6 J 63 ↗</a>
      </div>
    </details>}
    {!batch && <details className="register-notes">
      <summary>Piste ouverte · Germaine Luciani en Côte-d’Or</summary>
      <p>Son nom n’a pas été retrouvé parmi les 27 naissances de la table de Meursault en 1911. Ce seul constat ne suffit pas pour modifier sa fiche.</p>
      <div className="ds-links"><a target="_blank" rel="noreferrer" href="https://archives.cotedor.fr/v2/ad21/visualiseur/ir_ead_visu_lien.html?ir=26564&amp;id=845520092">AD 21 · Meursault · 2 E 411/031, vue 42 ↗</a></div>
    </details>}
    {!batch && <details className="register-notes"><summary>Parcourir les dossiers de recherche</summary>
      <div className="dossier-menu">{batches.map(b=><Link key={b.id} href={'/decouvertes/validation?lot='+b.id}>{b.title}<span>{items.filter(p=>p.batch===b.id).length} →</span></Link>)}</div>
    </details>}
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
    <div className="review-filters">
      <div className="ds-fields">
        <input type="search" aria-label="Rechercher dans les propositions" placeholder="Nom, lieu ou cote d’archives" value={query} disabled={busy}
          onChange={e=>{setQuery(e.target.value);setConfirmation('');setBlockFilter('all')}}/>
        <select aria-label="Type de proposition" value={kind} disabled={busy} onChange={e=>{setKind(e.target.value);setBlockFilter('all');setConfirmation('')}}>
          <option value="">Tous les types</option><option value="parent">Filiations</option><option value="sibling">Frères et sœurs</option><option value="date">Dates</option><option value="place">Lieux de naissance</option><option value="civil">Actes d’état civil</option><option value="insee">Références Insee</option><option value="photo">Photographies</option><option value="archive">Documents et images</option><option value="merge">Copies de fiches</option>
        </select>
      </div>
      <nav aria-label="État des propositions">
        {(Object.keys(tabs) as (keyof typeof tabs)[]).map(t=><button key={t} aria-pressed={tab===t} disabled={busy} onClick={()=>changeTab(t)}>
          {tabs[t]} <span>({matches.filter(p=>p.status===t).length})</span></button>)}
      </nav>
      {tab==='blocked' && held.length>0 && <div className="review-blocks">
        <button disabled={busy} aria-pressed={blockFilter==='all'} onClick={()=>{setBlockFilter('all');setConfirmation('')}}>Tout ({held.length})</button>
        <button disabled={busy} aria-pressed={blockFilter==='source'} onClick={()=>{setBlockFilter('source');setConfirmation('')}}>Source à fournir ({sources})</button>
        <button disabled={busy} aria-pressed={blockFilter==='check'} onClick={()=>{setBlockFilter('check');setConfirmation('')}}>Prérequis ({held.length-sources})</button>
      </div>}
      {(query || kind || blockFilter!=='all') && <button className="review-clear" disabled={busy} onClick={clearFilters}>Effacer les filtres</button>}
    </div>
    <p className="review-guide">{tab==='blocked' ? 'Ajoute une référence pour les dossiers en attente de source. Les autres indiquent le lien ou la fiche à vérifier.' :
      tab==='accepted' ? 'Les sources et leur degré de certitude sont consultables sur chaque fiche.' :
      'Chaque proposition se traite séparément. Compare les références et les dates avant de valider.'}</p>
    <p role="status" className="review-result">{message}</p>
    {!rows.length && (query || kind || blockFilter!=='all') ?
      <p>Aucun résultat dans « {tabs[tab]} ». Change d’onglet ou efface les filtres.</p> :
      !rows.length && lot==='rita' && tab==='pending' && selection[0] && selection[0].status!=='pending' ?
      <p>Cette proposition figure dans « {tabs[selection[0].status as keyof typeof tabs]} ».</p> :
      !rows.length && (priority && tab==='pending' && selection.every(p=>p.status==='accepted') ?
      <p>Les deux corrections sont validées. <Link href="/history">Consulter l’historique</Link></p> : <p>Aucune proposition dans cette sélection.</p>)}
    {rows.map(p=><article tabIndex={-1} id={'proposition-'+p.key} key={p.key} aria-label={p.name+' · '+p.title}>
      <div className="ds-origin">{p.kind==='merge' ? (p.separate?.length ? 'Séparation de fiches' : types.merge) : <>{p.kind==='archive' && p.indexEntry ? 'Référence Insee' : p.kind==='archive' && p.civilEvent ? 'Acte · '+p.civilEvent : p.kind==='archive' && p.image ? 'Photographie' : types[p.kind]} · {p.hasTarget ? <Link href={'/person/'+p.target}>{p.name}</Link> : p.name}</>}</div>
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
        p.kind==='place' ? 'Lieu de naissance actuel · '+p.current : p.kind==='date' ? 'Date avant modification · '+p.current : p.indexEntry ? 'Ajouter la référence de l’index aux sources de la fiche.' : p.image ? 'Afficher cette image depuis Wikimedia sur la fiche et dans l’album.' : 'Ajouter le lien au document sur la fiche.'}</p>}
      {p.locator && <p className="review-locator"><strong>Repère documentaire</strong>{p.locator}</p>}
      <p>{p.detail}</p><p className="ds-warning">{p.caution}</p>
      <div className="ds-links">{p.refs.map(([label,href])=><a target="_blank" rel="noreferrer" key={href} href={href}>{label} ↗</a>)}</div>
      {tab==='blocked' && <>
        <p className="review-change"><strong>{p.canDocument?'Source à vérifier':'Vérification préalable'}</strong><br/>{p.reason}</p>
        {!p.canDocument && <div className="ds-review">
          {p.hasTarget && <Link href={'/person/'+p.target+'?tab=famille'}>Comparer la fiche</Link>}
          {p.hasTarget && <Link href={'/person/'+p.target+'?tab=sources'}>Consulter les sources</Link>}
          {(p.target.startsWith('research-') || (p.kind==='merge' && p.after) || p.kind==='sibling') &&
            <button disabled={busy} onClick={()=>seePending(p.target)}>{prerequisites(p.target) ? 'Voir la filiation à valider' : 'Voir les propositions à valider'}</button>}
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
            <p>Ce changement et ses références seront enregistrés {p.kind==='sibling'?'sur les quatre fiches':p.kind==='parent' || (p.kind==='date' && p.field==='marriageDateRaw')?'sur les deux fiches':'sur la fiche'} et visibles par la famille.</p>}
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

function ActDirectory({people,items,allSources=false}:Pick<Queue,'people'|'items'> & {allSources?:boolean}) {
  const [query,setQuery]=useState('');
  const [scope,setScope]=useState('');
  const [limit,setLimit]=useState(12);
  const documents=useMemo(()=>{
    const map=new Map<string,Queue['items']>();
    for(const p of items) {
      if(p.status==='dismissed' || p.kind==='merge') continue;
      if(!allSources && (p.kind!=='archive' || !(p.indexEntry || p.civilEvent))) continue;
      const list=map.get(p.target) ?? [];
      list.push(p);
      map.set(p.target,list);
    }
    return map;
  },[items,allSources]);
  const terms=searchable(query).split(' ').filter(Boolean);
  const rows=people.filter(p=>{
    const docs=documents.get(p.id) ?? [];
    const has=(event:string)=>docs.some(d=>d.status!=='blocked' && d.kind==='archive' && d.civilEvent===event);
    if(scope==='birth' && has('Naissance')) return false;
    if(scope==='death' && (!p.death || has('Décès'))) return false;
    if(scope==='any' && !docs.length) return false;
    if(scope==='batch' && !docs.some(d=>d.batch==='familles')) return false;
    if(scope==='missing' && docs.some(d=>d.batch==='familles')) return false;
    if(scope==='none' && docs.length) return false;
    if(scope==='unknown' && (p.birth || p.death)) return false;
    const label=searchable([p.name,p.born,p.birth,p.died,p.death,allSources?p.id:''].join(' '));
    return terms.every(t=>label.includes(t));
  });
  return <details className="register-notes">
    <summary>{allSources?'Suivi des recherches':'Suivi des actes'} · {people.length} fiches</summary>
    {allSources ? <p>Ce suivi reprend toutes les fiches actuelles et leurs propositions, hors fusions et pistes écartées. Les documents ajoutés manuellement restent sur chaque fiche. Sans résultat, commence par les actes des proches. L’absence de date de décès peut aussi concerner une personne en vie.</p> :
      <p>Ce suivi recense les propositions de registres et de l’Insee, y compris celles déjà validées. Les documents ajoutés manuellement sont à consulter sur la fiche.</p>}
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
      <input type="search" aria-label="Chercher une fiche" placeholder="Nom, commune ou année" style={{padding:8,maxWidth:'100%'}}
        value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}}/>
      <select aria-label={allSources?'Filtrer les fiches par résultat':'Filtrer les fiches par acte'} value={scope} style={{padding:8,maxWidth:'100%'}} onChange={e=>{setScope(e.target.value);setLimit(12)}}>
        <option value="">Toutes les fiches</option>
        {allSources && <>
          <option value="batch">Avec piste dans ce lot</option>
          <option value="missing">Sans piste dans ce lot</option>
          <option value="none">Sans proposition, tous lots</option>
        </>}
        <option value="any">{allSources?'Avec proposition, tous lots':'Avec acte ou référence'}</option>
        <option value="birth">Naissance à rechercher</option>
        <option value="death">Décès daté, acte à rechercher</option>
        <option value="unknown">Sans date de naissance ni de décès</option>
      </select>
    </div>
    <p aria-live="polite">{rows.length} fiche{rows.length===1?'':'s'}</p>
    <ul>{rows.slice(0,limit).map(p=><li key={p.id} style={{marginBottom:12,overflowWrap:'anywhere'}}>
      <Link href={'/person/'+p.id}><strong>{p.name}</strong> ↗</Link>
      <div>{[[p.birth,p.born].filter(Boolean).join(' · ') || 'Naissance à préciser',[p.death,p.died].filter(Boolean).join(' · ')].filter(Boolean).join(' — ')}</div>
      {allSources && !documents.get(p.id)?.some(d=>d.batch==='familles') &&
        <div>Sans piste dans ce lot · {p.relative ?
          <Link href={'/person/'+p.relative.id}>{p.relative.label} · {p.relative.name} ↗</Link> :
          p.born && p.birth ? 'Consulter les tables décennales de '+p.born :
          p.died && p.death ? 'Rechercher le décès à '+p.died : 'Rechercher une commune ou une date dans les documents familiaux.'}</div>}
      {(documents.get(p.id)??[]).map(d=>
        <div key={d.key}>{d.status==='accepted' ? <Link href={'/person/'+p.id}>{d.title} · Validée</Link> :
          <a href={'/decouvertes/validation?'+[d.batch?'lot='+d.batch:'',d.status==='blocked'?'etat=attente':''].filter(Boolean).join('&')+'#proposition-'+d.key}>{d.title} · {tabs[d.status as keyof typeof tabs]} →</a>}</div>)}
    </li>)}</ul>
    {rows.length>limit && <button type="button" onClick={()=>setLimit(n=>n+20)}>Afficher la suite</button>}
  </details>;
}

function SurnameDirectory({surnames,people,items}:Pick<Queue,'surnames'|'people'|'items'>) {
  const [query,setQuery]=useState('');
  const [scope,setScope]=useState('');
  const [limit,setLimit]=useState(10);
  const {rows,unknown}=surnames;
  const byId=useMemo(()=>new Map(people.map(p=>[p.id,p])),[people]);
  const proposals=useMemo(()=>{
    const map=new Map<string,Queue['items']>();
    for (const p of items) {
      if (p.batch!=='noms' || p.status==='dismissed') continue;
      const list=map.get(p.target) ?? [];
      list.push(p);
      map.set(p.target,list);
    }
    return map;
  },[items]);
  const found=rows.filter(r=>r.result?.found).length;
  const empty=rows.filter(r=>r.result && !r.result.found).length;
  const terms=searchable(query).split(' ').filter(Boolean);
  const hasProposal=(r:typeof rows[number])=>r.ids.some(id=>proposals.has(id));
  const visible=rows.filter(r=>{
    if (scope==='new' && !hasProposal(r)) return false;
    if (scope==='found' && !r.result?.found) return false;
    if (scope==='empty' && (!r.result || r.result.found)) return false;
    if (scope==='areas' && !r.result?.areas.length) return false;
    if (scope==='other' && r.result) return false;
    const label=searchable([...r.names,...r.ids.map(id=>byId.get(id)?.name),
      ...(r.result?.areas.map(a=>a.code+' '+a.name) ?? [])].join(' '));
    return terms.every(t=>label.includes(t));
  }).sort((a,b)=>Number(hasProposal(b))-Number(hasProposal(a)));
  function profile(id:string) {
    const p=byId.get(id);
    if (!p) return null;
    return <li key={id} style={{marginBottom:8}}>
      <Link href={'/person/'+id} prefetch={false}>{p.name} {p.birth && '· '+p.birth} ↗</Link>
      {proposals.get(id)?.map(d=><div key={d.key}>{d.status==='accepted' ?
        <Link href={'/person/'+id+'?tab=sources'}>{d.title} · Validée</Link> :
        <a href={'/decouvertes/validation?lot=noms'+(d.status==='blocked'?'&etat=attente':'')+'#proposition-'+d.key}>
          {d.title} · {d.status==='blocked'?'En attente':'À valider'} →</a>}</div>)}
      {!proposals.has(id) && !p.birth && p.relative &&
        <div><Link prefetch={false} href={'/person/'+p.relative.id}>{p.relative.label} · {p.relative.name} ↗</Link></div>}
    </li>;
  }
  return <>
    <p>Sur {rows.length} noms, <strong>{found}</strong> ont une occurrence ou une piste géographique et <strong>{empty}</strong> n’ont pas donné de résultat sous cette forme.
      {' '}Un nom commun à deux fiches ne prouve aucune parenté. Les propositions individuelles se valident séparément plus bas.</p>
    <details className="register-notes">
      <summary>Explorer les {rows.length} noms et les archives départementales</summary>
      <p>Les graphies qui diffèrent par un accent sont affichées ensemble. Clique sur un nom pour voir les fiches et les propositions associées.</p>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <input type="search" aria-label="Chercher un nom de famille" placeholder="Nom, prénom, département" style={{padding:8,maxWidth:'100%'}}
          value={query} onChange={e=>{setQuery(e.target.value);setLimit(10)}}/>
        <select aria-label="Filtrer les noms de famille" style={{padding:8,maxWidth:'100%'}} value={scope} onChange={e=>{setScope(e.target.value);setLimit(10)}}>
          <option value="">Tous les noms</option>
          <option value="new">Avec proposition dans ce lot</option>
          <option value="found">Avec occurrence ou piste</option>
          <option value="areas">Avec département</option>
          <option value="empty">Sans résultat sous ce nom</option>
          {rows.some(r=>!r.result) && <option value="other">Hors du relevé initial</option>}
        </select>
      </div>
      <p aria-live="polite">{visible.length} nom{visible.length===1?'':'s'} · {visible.reduce((n,r)=>n+r.ids.length,0)} fiche(s)</p>
      {!visible.length && <p>Essaie un seul prénom ou une partie du nom composé, sans filtre.</p>}
      {visible.slice(0,limit).map(r=>{
        const result=r.result;
        const count=r.ids.reduce((n,id)=>n+(proposals.get(id)?.length ?? 0),0);
        const counts=result && [
          ['Défense',result.shd],['Sûreté nationale',result.central],['Léonore',result.leonore],['Noms Insee',result.national],
        ].filter(([,n])=>n).map(([label,n])=>label+' '+n.toLocaleString('fr-FR'));
        return <details key={r.ids[0]} style={{padding:'9px 0',overflowWrap:'anywhere'}}>
          <summary><strong>{r.names.join(' / ')}</strong> · {r.ids.length} fiche{r.ids.length===1?'':'s'}
            {count>0 && ' · '+count+' proposition'+(count===1?'':'s')}</summary>
          {!result ? <p>Ce nom ne figurait pas dans le relevé du 1er janvier 2027.</p> :
            !result.found ? <p>Aucune occurrence retenue pour le nom complet. Rechercher aussi les variantes et les actes des proches.</p> : <>
              {!!counts?.length && <p>Occurrences du nom · {counts.join(' · ')}</p>}
              {result.areas.length>0 && <>
                <p>Départements à explorer d’après {result.byBirth?'le fichier des noms (1891–2000)':'les lieux de naissance du fichier des décès'}.</p>
                {result.areas.map(a=><div key={a.code}><a href={a.url} target="_blank" rel="noreferrer">{a.code} · {a.name} ↗</a></div>)}
              </>}
            </>}
          <ul>{r.ids.map(profile)}</ul>
        </details>;
      })}
      {visible.length>limit && <button type="button" onClick={()=>setLimit(n=>n+20)}>Afficher la suite</button>}
    </details>
    {unknown.length>0 && <details className="register-notes">
      <summary>{unknown.length} fiches sans nom exploitable</summary>
      <p>Les noms manquants ou provisoires ont été écartés du décompte. Les fiches des proches peuvent aider à les identifier.</p>
      <ul>{unknown.map(profile)}</ul>
    </details>}
    <details className="register-notes">
      <summary>Sources et limites de la recherche</summary>
      <p>Au 1er janvier 2027, 826 des 836 fiches avaient un nom exploitable, avec 285 graphies pour 283 noms. Les décomptes portent sur le nom entier, sans accents, espaces ni ponctuation. Des recherches complémentaires sur les variantes et les prénoms ont servi aux propositions individuelles.</p>
      <p>Les chiffres correspondent à des entrées dans le <a target="_blank" rel="noreferrer" href="https://www.museedelaresistanceenligne.org/musee/salleconsultation/sources_fonds_archives_fiche.php?id_source=195">répertoire de la Défense GR 16 P</a>, le <a target="_blank" rel="noreferrer" href="https://www.data.gouv.fr/datasets/dossiers-nominatifs-du-fichier-central-de-la-surete-nationale-1870-1940">fichier central de la Sûreté nationale</a> et la <a target="_blank" rel="noreferrer" href="https://www.data.gouv.fr/datasets/dossiers-individuels-de-la-legion-dhonneur-conserves-aux-archives-nationales-base-leonore">base Léonore</a>. Ils incluent des homonymes. Une entrée ne précise à elle seule ni le motif d’un dossier ni l’homologation d’un service.</p>
      <p>Le <a target="_blank" rel="noreferrer" href="https://www.insee.fr/fr/statistiques/3536630">fichier des noms de l’Insee</a> publie des effectifs à partir de 30 occurrences et exclut notamment les personnes nées avant 1946 et décédées avant 1972. Jusqu’à trois départements de naissance sont indiqués par fréquence. À défaut, les départements proviennent des lieux de naissance relevés au moins trois fois dans les <a target="_blank" rel="noreferrer" href="https://www.data.gouv.fr/datasets/fichier-des-personnes-decedees">fichiers de décès de 1970 à novembre 2026</a>. Les liens ouvrent l’annuaire FranceArchives. Ces résultats orientent la recherche sans établir l’origine d’une famille.</p>
    </details>
  </>;
}
