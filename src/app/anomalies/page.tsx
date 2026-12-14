import { robinReview } from '@/lib/marriage-review';
import { excludeRobinDate } from './actions';
import { auditLinks, categories } from '@/lib/link-audit';
import Link from 'next/link';
import { getSession } from '@/lib/session';
import { permits } from '@/lib/auth';
import { loadOverrides } from '@/lib/overrides-store';
import { getAllPersons, getStore } from '@/lib/gedcom-store';
import type { PersonRecord } from '@/lib/gedcom-store';
import {
  COMPLETION_KINDS,
  computeAnomalies,
  groupByPerson,
  paginate,
  searchAnomalies,
  type Anomaly,
  type AnomalyKind,
} from '@/lib/anomalies';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import './anomalies.css';

export const metadata = { title: 'Rapport d\'anomalies — Géonéalogie' };

const PAGE_SIZE = 25;
const PREVIEW_SIZE = 10;
const SEARCH_LIMIT = 30;

const SEVERITY_TONE: Record<Anomaly['severity'], BadgeTone> = { err: 'danger', warn: 'warn', info: 'neutral' };
const BADGE_LABEL: Record<Anomaly['severity'], string> = { err: 'Erreur', warn: 'Attention', info: 'Info' };

type Scope = 'verify' | AnomalyKind;
type PersonDetails = Pick<PersonRecord, 'birthYear' | 'deathYear' | 'birthPlace'>;

interface Params {
  robin?: string;
  type?: string;
  q?: string;
  page?: string;
  severity?: string;
}

function href(next: { type?: string | null; q?: string; page?: number }) {
  const params = new URLSearchParams();
  if (next.type) params.set('type', next.type);
  if (next.q) params.set('q', next.q);
  if (next.page && next.page > 1) params.set('page', String(next.page));
  const query = params.toString();
  return '/anomalies' + (query ? `?${query}` : '');
}

function SearchForm({ scope, query }: { scope: Scope | null; query: string }) {
  return (
    <form className="an-search" action="/anomalies" role="search">
      {scope && <input type="hidden" name="type" value={scope} />}
      <label className="sr-only" htmlFor="an-q">Rechercher une personne</label>
      <input id="an-q" name="q" type="search" defaultValue={query} placeholder="Rechercher une personne…" maxLength={100} />
      <button className="secondary-action" type="submit">Rechercher</button>
    </form>
  );
}

function VerifyRow({ a, canEdit }: { a: Anomaly; canEdit: boolean }) {
  return (
    <li className={`an-row an-row--${a.severity}`}>
      <Badge tone={SEVERITY_TONE[a.severity]} style={{ flexShrink: 0, marginTop: 1 }}>{BADGE_LABEL[a.severity]}</Badge>
      <div className="an-body">
        <Link className="an-name" href={`/person/${a.personId}`} prefetch={false}>{a.name}</Link>
        <p className="an-msg">{a.message}</p>
        <p className="an-actions">
          {canEdit && <Link href={`/person/${a.personId}/edit`} prefetch={false}>Corriger la fiche</Link>}
          <Link href={`/person/${a.personId}?tab=sources`} prefetch={false}>Vérifier les sources</Link>
        </p>
      </div>
    </li>
  );
}

function PersonRow({ a, kind, person, canEdit }: { a: Anomaly; kind: AnomalyKind; person?: PersonDetails; canEdit: boolean }) {
  const years = [person?.birthYear, person?.deathYear].filter(Boolean).join(' – ');
  const meta = [years, person?.birthPlace].filter(Boolean).join(' · ');
  const action =
    kind === 'no-source' && canEdit
      ? { href: `/person/${a.personId}?tab=sources`, label: 'Ajouter une source' }
      : canEdit
        ? { href: `/person/${a.personId}/edit`, label: 'Compléter la fiche' }
        : { href: `/person/${a.personId}`, label: 'Voir la fiche' };
  return (
    <li className="an-row an-row--plain">
      <div className="an-body">
        <Link className="an-name" href={`/person/${a.personId}`} prefetch={false}>{a.name}</Link>
        {meta && <p className="an-meta">{meta}</p>}
        {kind === 'homonym' && <p className="an-msg">{a.message}</p>}
      </div>
      <Link className="an-go" href={action.href} prefetch={false}>{action.label}</Link>
    </li>
  );
}

function Pager({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav className="an-pager" aria-label="Pagination">
      {page > 1 ? <Link href={hrefFor(page - 1)} prefetch={false}>← Précédent</Link> : <span aria-disabled="true">← Précédent</span>}
      <span>Page {page} sur {pages}</span>
      {page < pages ? <Link href={hrefFor(page + 1)} prefetch={false}>Suivant →</Link> : <span aria-disabled="true">Suivant →</span>}
    </nav>
  );
}

function SummaryView({
  toVerify,
  counts,
  homonymGroups,
  canEdit,
}: {
  toVerify: Anomaly[];
  counts: Map<AnomalyKind, number>;
  homonymGroups: number;
  canEdit: boolean;
}) {
  const categories = COMPLETION_KINDS.filter(c => (counts.get(c.kind) ?? 0) > 0);
  return (
    <>
      <section className="an-section" aria-labelledby="an-verify">
        <h2 id="an-verify">À vérifier maintenant <span className="an-count">{toVerify.length}</span></h2>
        {toVerify.length === 0 ? (
          <p className="an-empty">Aucune alerte dans cette sélection. Consultez aussi le contrôle des liens.</p>
        ) : (
          <>
            <ul className="an-list">
              {toVerify.slice(0, PREVIEW_SIZE).map(a => <VerifyRow key={a.id} a={a} canEdit={canEdit} />)}
            </ul>
            {toVerify.length > PREVIEW_SIZE && (
              <p className="an-more"><Link href={href({ type: 'verify' })}>Voir les {toVerify.length} points →</Link></p>
            )}
          </>
        )}
      </section>

      <section className="an-section" aria-labelledby="an-complete">
        <h2 id="an-complete">À compléter</h2>
        <p className="an-lead">Informations manquantes, à renseigner au fil de vos recherches. Ce ne sont pas des erreurs.</p>
        {categories.length === 0 ? (
          <p className="an-empty">Rien à compléter pour le moment.</p>
        ) : (
          <ul className="an-list">
            {categories.map(c => (
              <li key={c.kind}>
                <Link className="an-cat" href={href({ type: c.kind })} prefetch={false}>
                  <span className="an-cat-text">
                    <span className="an-cat-label">{c.label}</span>
                    <span className="an-cat-hint">
                      {c.hint}{c.kind === 'homonym' && homonymGroups > 0 ? ` (${homonymGroups} groupes)` : ''}
                    </span>
                  </span>
                  <span className="an-cat-count">{counts.get(c.kind)}</span>
                  <span className="an-cat-arrow" aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function ScopeView({
  scope,
  query,
  page,
  pool,
  personById,
  canEdit,
  isAdmin,
}: {
  scope: Scope;
  query: string;
  page: number;
  pool: Anomaly[];
  personById: Map<string, PersonDetails>;
  canEdit: boolean;
  isAdmin: boolean;
}) {
  const meta =
    scope === 'verify'
      ? { label: 'À vérifier maintenant', hint: 'Dates incohérentes ou peu probables, estimations à confirmer.' }
      : COMPLETION_KINDS.find(c => c.kind === scope)!;
  const results = paginate(searchAnomalies(pool, query), page, PAGE_SIZE);
  return (
    <section className="an-view" aria-labelledby="an-title">
      <p className="an-back"><Link href={href({})}>← Retour au résumé</Link></p>
      <h2 id="an-title">{meta.label}</h2>
      <p className="an-lead">{meta.hint}</p>
      {scope === 'homonym' && isAdmin && <p className="an-more"><Link href="/doublons">Examiner les doublons possibles →</Link></p>}
      <p className="an-total">
        {results.total} {results.total > 1 ? 'résultats' : 'résultat'}
        {query && <> pour « {query} » · <Link href={href({ type: scope })}>Effacer la recherche</Link></>}
      </p>
      {results.total === 0 ? (
        <p className="an-empty">Aucun résultat.</p>
      ) : (
        <ul className="an-list">
          {results.items.map(a =>
            scope === 'verify'
              ? <VerifyRow key={a.id} a={a} canEdit={canEdit} />
              : <PersonRow key={a.id} a={a} kind={scope} person={personById.get(a.personId)} canEdit={canEdit} />,
          )}
        </ul>
      )}
      <Pager page={results.page} pages={results.pages} hrefFor={p => href({ type: scope, q: query, page: p })} />
    </section>
  );
}

function SearchView({ query, anomalies, canEdit }: { query: string; anomalies: Anomaly[]; canEdit: boolean }) {
  const groups = groupByPerson(searchAnomalies(anomalies, query));
  return (
    <section className="an-view" aria-labelledby="an-title">
      <p className="an-back"><Link href={href({})}>← Retour au résumé</Link></p>
      <h2 id="an-title">Résultats pour « {query} »</h2>
      {groups.length === 0 ? (
        <p className="an-empty">Aucune personne ne correspond, ou aucun point à signaler pour elle.</p>
      ) : (
        <>
          <ul className="an-list">
            {groups.slice(0, SEARCH_LIMIT).map(g => (
              <li key={g.personId} className="an-row an-row--plain">
                <div className="an-body">
                  <Link className="an-name" href={`/person/${g.personId}`} prefetch={false}>{g.name}</Link>
                  <ul className="an-points">
                    {g.items.map(a => (
                      <li key={a.id}>
                        <Badge tone={SEVERITY_TONE[a.severity]} style={{ flexShrink: 0 }}>{BADGE_LABEL[a.severity]}</Badge>
                        <span>{a.message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link className="an-go" href={canEdit ? `/person/${g.personId}/edit` : `/person/${g.personId}`} prefetch={false}>
                  {canEdit ? 'Corriger la fiche' : 'Voir la fiche'}
                </Link>
              </li>
            ))}
          </ul>
          {groups.length > SEARCH_LIMIT && (
            <p className="an-total">Seules les {SEARCH_LIMIT} premières personnes sur {groups.length} sont affichées : précisez la recherche.</p>
          )}
        </>
      )}
    </section>
  );
}

export default async function AnomaliesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const session = await getSession();
  const canEdit = Boolean(session && permits(session.role, 'contributor'));
  const isAdmin = session?.role === 'admin';
  const overrides = await loadOverrides();
  const persons = await getAllPersons();
  const store = await getStore();
  const { anomalies, homonymGroups } = computeAnomalies({
    persons,
    personsById: store.persons,
    childToParents: store.childToParents,
    spouseRelations: store.spouseRelations,
    hasSources: id => ((overrides.newPersons.find(n => n.id === id) ?? overrides.persons[id])?.sources ?? []).length > 0,
    currentYear: new Date().getFullYear(),
  });

  const audit = auditLinks(store);
  if (params.type === 'liens') {
    return <main className="content-page">
      <p className="an-back"><Link href="/anomalies">← À vérifier</Link></p>
      <h1>Liens de l’arbre</h1>
      <p className="an-lead">Ce contrôle porte sur les {audit.people} fiches actuelles. Il se recalcule à chaque ouverture et ne modifie aucune donnée.</p>
      <p className="an-lead">{audit.filiations} liens parent-enfant · {audit.adoptions} {audit.adoptions === 1 ? 'lien adoptif' : 'liens adoptifs'} · {audit.couples} couples · {audit.siblings} paires de frères et sœurs, demi-fratries comprises.</p>
      {!audit.groups.broken.length && <p className="an-lead">Les liens de parenté et de couple sont réciproques. Les dates et les identités restent à vérifier dans les actes.</p>}
      {isAdmin && <nav className="an-actions" aria-label="Propositions de correction">
        <Link href="/decouvertes/validation?lot=erreurs">Examiner les corrections des liens et des dates</Link>
        <Link href="/decouvertes/validation?lot=copies">Fiches en double</Link>
        <Link href="/decouvertes/validation?lot=web">Recherches sur les dates</Link>
      </nav>}
      {isAdmin && params.robin==='conflit' && <p role="alert">Enregistrement impossible. Recharge la page et vérifie les dates avant de réessayer.</p>}
      {isAdmin && params.robin==='ok' && overrides.excludedMarriages?.some(d=>d.familyId==='1304') && <p role="status">La mention de 1962 a été écartée. <Link href="/history">Voir l’historique</Link></p>}
      {Object.entries(audit.groups).map(([key, findings]) => findings.length>0 && (
        <section className="an-section" key={key}>
          <h2>{categories[key as keyof typeof categories]} <span className="an-count">{findings.length}</span></h2>
          <ul className="an-list">
            {findings.map(({ids, message},i) => <li key={i} className={'an-row an-row--'+(['broken','loops','chronology'].includes(key)?'err':(key==='isolated'||key==='mentioned')?'plain':'warn')}>
              <div className="an-body">
                <p className="an-name">{store.persons.get(ids[0])?.displayName}</p>
                <p className="an-msg">{message}</p>
                <div className="an-actions" style={{overflowWrap:'anywhere'}}>
                  {ids.map(id=>store.persons.has(id) && <Link prefetch={false} key={id} href={`/person/${encodeURIComponent(id)}?tab=famille`}>
                    {store.persons.get(id)?.displayName} · n° {id}
                  </Link>)}
                  <Link prefetch={false} href={`/tree?focus=${encodeURIComponent(ids[0])}`}>Voir la branche</Link>
                </div>
                {isAdmin && key==='chronology' && ids.includes('76') && ids.includes('637') && robinReview(store) && (
                  <details style={{marginTop:12}}>
                    <summary style={{cursor:'pointer',color:'var(--green-700)'}}>Examiner les deux dates de mariage</summary>
                    <p className="an-msg">Le fichier familial contient deux mentions pour le couple Robin et Colchester (famille 1304). Le 9 novembre 1962 à Paris précède la naissance de Chloé. Le 1er septembre 1990 à Great and Little Tew est plausible et reste à confirmer par un acte.</p>
                    <p className="an-msg">La validation écarte uniquement la date impossible pour ce couple. Les deux fiches garderont une note sur les dates d’origine. La dernière modification est annulable depuis l’historique.</p>
                    <form action={excludeRobinDate.bind(null,overrides.revision ?? 0)}>
                      <button className="primary-action" style={{marginTop:10}}>Confirmer le retrait de 1962</button>
                    </form>
                  </details>)}

              </div>
            </li>)}
          </ul>
        </section>
      ))}
    </main>;
  }

  const query = (params.q ?? '').trim().slice(0, 100);
  const requested = params.type ?? (params.severity === 'err' || params.severity === 'warn' ? 'verify' : '');
  const scope: Scope | null = requested === 'verify' ? 'verify' : COMPLETION_KINDS.find(c => c.kind === requested)?.kind ?? null;
  const page = parseInt(params.page ?? '1', 10);

  const toVerify = anomalies.filter(a => a.severity !== 'info');
  const counts = new Map<AnomalyKind, number>();
  for (const a of anomalies) counts.set(a.kind, (counts.get(a.kind) ?? 0) + 1);
  const personById = new Map<string, PersonDetails>(persons.map(p => [p.id, p]));

  return (
    <main className="content-page">
      <header>
        <h1>À vérifier</h1>
        <p className="an-lead">
          Incohérences détectées dans les données et informations à compléter. Une alerte ne prouve pas une erreur :
          vérifiez dans les sources avant de corriger.
        </p>
      </header>
      <p className="an-actions"><Link href="/anomalies?type=liens">Contrôler les liens des {audit.people} fiches →</Link>
        {isAdmin && <Link href="/decouvertes/validation?lot=erreurs">Examiner les corrections proposées →</Link>}</p>
      <SearchForm scope={scope} query={query} />
      {scope ? (
        <ScopeView
          scope={scope}
          query={query}
          page={page}
          pool={scope === 'verify' ? toVerify : anomalies.filter(a => a.kind === scope)}
          personById={personById}
          canEdit={canEdit}
          isAdmin={isAdmin}
        />
      ) : query ? (
        <SearchView query={query} anomalies={anomalies} canEdit={canEdit} />
      ) : (
        <SummaryView toVerify={toVerify} counts={counts} homonymGroups={homonymGroups} canEdit={canEdit} />
      )}
    </main>
  );
}
