'use client';

import { useEffect, useState, useRef, Fragment } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from '@/components/SessionContext';
import { useReference } from '@/components/PersonalJourney';
import type { TreeData, TreeNode } from '@/lib/types';
import TreeVertical from '@/components/tree/TreeVertical';
import TreeRadial from '@/components/tree/TreeRadial';
import TreeListeSosa from '@/components/tree/TreeListeSosa';

import { unionColors, unionLabels } from '@/lib/unions';
import { useAncestorLayout } from '@/components/tree/useAncestorLayout';
import { spousesOutsideLine } from '@/components/tree/ancestor-spouses';

function OtherPartners({ data, generations, select }: {
  data: TreeData; generations: number; select: (id: string) => void;
}) {
  const ancestors = useAncestorLayout(data, generations);
  const partners = spousesOutsideLine(data, new Set(ancestors.map(p => p.id)));
  if (!partners.size) return null;
  const names = new Map(ancestors.map(p => [p.id, p.displayName]));
  return <section style={{ padding: 16, borderTop: '1px solid #e9e2d2', overflowWrap: 'anywhere' }}>
    <h3 style={{ fontSize: 16, marginBottom: 8 }}>Unions et relations hors de la lignée directe</h3>
    {[...partners].map(([id, others]) => <div key={id} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 6 }}>
      <strong>{names.get(id)}</strong>
      {others.map(partner => <button key={partner.id} type="button" className="secondary-action" aria-label={partner.displayName}
        style={{ minHeight: 44, whiteSpace: 'normal' }} onClick={() => select(partner.id)}>
        <span style={{ ...unionColors(partner.kind), borderRadius: 6, padding: '2px 6px', fontSize: 12 }}>{unionLabels[partner.kind]}</span> {partner.displayName}{partner.occupation && <small> · {partner.occupation}</small>}
      </button>)}
    </div>)}
  </section>;
}

interface PersonSuggestion {
  id: string;
  displayName: string;
  birthYear?: string;
  birthPlace?: string;
}

function PersonSearch({ onSelect }: { onSelect: (id: string, name: string) => void }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PersonSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const cancelSearch = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => cancelSearch.current?.(), []);

  function handleChange(value: string) {
    cancelSearch.current?.();
    setQuery(value);
    setSuggestions([]);
    setSearchError(false);
    const term = value.trim();
    setSearching(Boolean(term));
    setShowDropdown(Boolean(term));
    if (!term) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/persons?q=${encodeURIComponent(term)}&autocomplete=true&limit=8`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Recherche indisponible');
        const data = await res.json();
        if (!controller.signal.aborted) setSuggestions(data.persons ?? []);
      } catch {
        if (!controller.signal.aborted) setSearchError(true);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 280);
    cancelSearch.current = () => {
      clearTimeout(timer);
      controller.abort();
    };
  }

  function select(person: PersonSuggestion) {
    handleChange('');
    inputRef.current?.focus();
    onSelect(person.id, person.displayName);
  }

  return (
    <div
      style={{ position: 'relative', marginBottom: 14 }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setShowDropdown(false);
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && showDropdown) {
          inputRef.current?.focus();
          setShowDropdown(false);
          event.stopPropagation();
        }
      }}
    >
      <div style={{ position: 'relative' }}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{
          position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
          color: '#6c7064', pointerEvents: 'none',
        }}>
          <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.4"/>
          <line x1="10.5" y1="10.5" x2="13.5" y2="13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
        <input
          ref={inputRef}
          type="text"
          aria-label="Centrer l’arbre sur une personne"
          placeholder="Centrer l'arbre sur une personne…"
          value={query}
          onChange={e => handleChange(e.target.value)}
          onFocus={() => { if (query.trim()) setShowDropdown(true); }}
          style={{
            width: '100%', height: 40, borderRadius: 11,
            border: '1px solid #e0d8c6', padding: '0 60px 0 34px',
            fontSize: 13.5, fontFamily: 'inherit',
            background: '#fffdf9', color: '#1c1f1c',
            outline: 'none', boxSizing: 'border-box',
            transition: 'border-color .15s, box-shadow .15s',
          }}
          onFocusCapture={e => { e.currentTarget.style.borderColor = '#2f5142'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(47,81,66,.12)'; }}
          onBlurCapture={e => { e.currentTarget.style.borderColor = '#e0d8c6'; e.currentTarget.style.boxShadow = 'none'; }}
        />
        {searching && (
          <span role="status" aria-label="Recherche en cours" style={{ position: 'absolute', right: 38, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: '#6c7064' }}>…</span>
        )}
        {query && (
          <button type="button" aria-label="Effacer la recherche" onClick={() => { inputRef.current?.focus(); handleChange(''); }}
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 3, color: '#6c7064', fontSize: 15 }}>
            ✕
          </button>
        )}
      </div>
      {showDropdown && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
          background: '#fffdf9', border: '1px solid #e0d8c6', borderRadius: 12,
          boxShadow: '0 8px 24px -8px rgba(0,0,0,.18)', zIndex: 200, overflow: 'hidden',
        }}>
          {suggestions.map((p, i) => (
            <button key={p.id} type="button" onClick={() => select(p)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                padding: '10px 14px', background: 'none', border: 'none',
                borderBottom: i < suggestions.length - 1 ? '1px solid #f0ece4' : 'none',
                cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f7f3ea')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1c1f1c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.displayName}
                </div>
                {(p.birthYear || p.birthPlace) && (
                  <div style={{ fontSize: 11.5, color: '#6c7064', marginTop: 1 }}>
                    {[p.birthYear, p.birthPlace].filter(Boolean).join(' · ')}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
      {showDropdown && suggestions.length === 0 && !searching && query.trim() && (
        <div role="status" style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
          background: '#fffdf9', border: '1px solid #e0d8c6', borderRadius: 12,
          boxShadow: '0 8px 24px -8px rgba(0,0,0,.18)', zIndex: 200, padding: '12px 14px',
          fontSize: 13, color: '#6c7064',
        }}>
          {searchError ? 'Recherche momentanément indisponible.' : 'Aucun résultat'}
        </div>
      )}
    </div>
  );
}

/* ── Types & constants ───────────────────────────────────────── */
type ViewMode = 'vertical' | 'fan' | 'wheel' | 'liste';

const TABS: { id: ViewMode; label: string }[] = [
  { id: 'vertical', label: 'Vertical' },
  { id: 'fan',      label: 'Éventail' },
  { id: 'wheel',    label: 'Roue' },
  { id: 'liste',    label: 'Liste' },
];

const GEN_OPTIONS = [1, 2, 3, 4, 5];
const DEFAULT_GENERATIONS = 4;
const DEFAULT_GENERATIONS_VERTICAL = 3;

/* ── Dot-grid background ─────────────────────────────────────── */
const DOT_GRID: React.CSSProperties = {
  backgroundImage: 'radial-gradient(#e4dcc8 1px, transparent 1px)',
  backgroundSize: '22px 22px',
  backgroundColor: '#fbf9f3',
};

/* ── Legend ──────────────────────────────────────────────────── */
function Legend() {
  const items = [
    { color: '#5b7da3', label: 'Hommes' },
    { color: '#b5736b', label: 'Femmes' },
    { color: '#1e3a2f', label: 'Personne centrale' },
  ];
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      flexWrap: 'wrap',
    }}>
      {items.map(({ color, label }) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 12,
            height: 12,
            borderRadius: 3,
            background: color,
            flexShrink: 0,
          }} />
          <span style={{ fontSize: 12, color: '#6c7064' }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Main page component ─────────────────────────────────────── */
export default function TreePage({ defaultFocusId, userPersonId }: { defaultFocusId: string; userPersonId?: string | null }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const reference = useReference();
  const explicitFocus = searchParams.get('focus')?.trim() || null;
  const [missingIds, setMissingIds] = useState<string[]>([]);
  const homeCandidates = [...new Set([reference?.id, userPersonId, defaultFocusId].filter((id): id is string => Boolean(id)))];
  const homeId = homeCandidates.find(id => !missingIds.includes(id)) ?? defaultFocusId;
  const { canEdit } = useSession();
  const focusId = explicitFocus ?? homeId;
  const referenceMissing = !explicitFocus && !!reference?.id && missingIds.includes(reference.id) && focusId !== reference.id;
  const viewParam = searchParams.get('view') as ViewMode | null;
  const view: ViewMode = TABS.some(t => t.id === viewParam) ? viewParam! : 'vertical';
  const genParam = GEN_OPTIONS.find(n => String(n) === searchParams.get('gen'));
  const defaultGenerations = view === 'vertical' ? DEFAULT_GENERATIONS_VERTICAL : DEFAULT_GENERATIONS;
  const generations = genParam ?? defaultGenerations;


  const [fullscreen, setFullscreen] = useState(false);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState<TreeNode | null>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (selected) previewDialog.current?.showModal();
  }, [selected]);

  const selectNode = (id: string) => {
    const node = treeData?.nodes.find(n => n.id === id);
    if (node) setSelected(node);
  };
  const [retry, setRetry] = useState(0);
  const requestKey = JSON.stringify([focusId, generations, retry]);
  const [result, setResult] = useState<
    { key: string; data: TreeData; error?: never } |
    { key: string; error: string; data?: never } |
    null
  >(null);
  const current = result?.key === requestKey ? result : null;
  const treeData = current?.data ?? null;
  const error = current?.error ?? null;
  const loading = Boolean(focusId && !current);
  const [names, setNames] = useState<Record<string, string>>({});
  const [trail, setTrail] = useState<{id: string; name: string}[]>([{ id: focusId, name: '' }]);
  const [trailFocus, setTrailFocus] = useState(focusId);

  if (trailFocus !== focusId) {
    setTrailFocus(focusId);
    setTrail(prev => {
      if (prev[prev.length - 1]?.id === focusId) return prev;
      const idx = prev.findIndex(t => t.id === focusId);
      return idx >= 0 ? prev.slice(0, idx + 1) : [{ id: focusId, name: '' }];
    });
  }

  const canFallBack = !explicitFocus && homeCandidates.indexOf(focusId) < homeCandidates.length - 1;

  useEffect(() => {
    if (!focusId) return;
    const controller = new AbortController();

    async function loadTree() {
      try {
        const res = await fetch(`/api/tree/${encodeURIComponent(focusId)}?generations=${generations}`, {
          signal: controller.signal,
        });
        const data: TreeData | null = res.ok ? await res.json() : null;
        if (controller.signal.aborted) return;
        const root = data?.nodes.find(node => node.id === focusId);
        if (res.status === 404 || (data && !root)) {
          if (canFallBack) {
            setMissingIds(prev => prev.includes(focusId) ? prev : [...prev, focusId]);
            return;
          }
          throw new Error('Cette personne est introuvable (fiche fusionnée ou supprimée ?).');
        }
        if (!data || !root) {
          throw new Error(res.status === 401 ? 'Session expirée, reconnectez-vous.' : 'Échec du chargement');
        }

        const defaultNode = data.nodes.find(node => node.id === defaultFocusId);
        setNames(prev => ({
          ...prev,
          ...(defaultNode ? { [defaultFocusId]: defaultNode.displayName } : {}),
          [focusId]: root.displayName,
        }));
        setResult({ key: requestKey, data });
      } catch (err) {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, error: err instanceof Error ? err.message : 'Échec du chargement' });
        }
      }
    }

    void loadTree();
    return () => controller.abort();
  }, [focusId, generations, canFallBack, requestKey, defaultFocusId]);

  const switchView = (v: ViewMode) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('view', v);
    router.push(`/tree?${params.toString()}`, { scroll: false });
  };

  const setGenerations = (n: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('gen', String(n));
    router.push(`/tree?${params.toString()}`, { scroll: false });
  };

  const recenter = () => {
    const params = new URLSearchParams();
    params.set('view', view);
    params.set('gen', String(generations));
    router.push(`/tree?${params.toString()}`, { scroll: false });
  };
  const homeName = homeId === reference?.id
    ? reference?.name ?? ''
    : (names[homeId] ?? '').trim().split(/\s+/)[0];
  const recenterLabel = `Recentrer${homeName ? ` sur ${homeName}` : ''}`;

  function onFocus(id: string, name?: string) {
    const params = new URLSearchParams();
    params.set('focus', id);
    params.set('view', view);
    params.set('gen', String(generations));
    router.push(`/tree?${params.toString()}`, { scroll: false });

    const resolvedName = name ?? '';
    setTrail(prev => {
      const idx = prev.findIndex(t => t.id === id);
      if (idx >= 0) return prev.slice(0, idx + 1);
      return [...prev, { id, name: resolvedName }];
    });
  }

  return (
    <div
      className={`tree-page ${fullscreen ? 'tree-fullscreen' : ''}`}
      style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}
      onKeyDown={event => {
        if (event.key === 'Escape' && fullscreen && !previewDialog.current?.open) {
          setFullscreen(false);
          fullscreenButton.current?.focus();
        }
      }}
    >
      <div className="tree-top-actions">
        <h1>Mon arbre</h1>
        <select aria-label="Nombre de générations" value={generations} onChange={event => setGenerations(Number(event.target.value))}>
          {GEN_OPTIONS.map(n => <option key={n} value={n}>{n} génération{n > 1 ? 's' : ''}</option>)}
        </select>
        <button ref={fullscreenButton} aria-label={fullscreen ? 'Quitter le plein écran' : 'Arbre en plein écran'} type="button" className="secondary-action" onClick={() => setFullscreen(v => !v)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={fullscreen ? 'M9 2v7H2m13-7v7h7M9 22v-7H2m13 7v-7h7' : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'}/></svg>
          <span>{fullscreen ? 'Quitter le plein écran' : 'Plein écran'}</span>
        </button>
      </div>
      <dialog
        ref={previewDialog}
        className="person-preview"
        aria-labelledby="person-preview-title"
        onClose={() => setSelected(null)}
      >
        <button type="button" className="secondary-action" onClick={() => previewDialog.current?.close()}>
          Fermer ×
        </button>
        {selected && (
          <>
            <p className="folio-kicker">Personne sélectionnée</p>
            <h2 id="person-preview-title">{selected.displayName}</h2>
            {selected.occupation && <p style={{ overflowWrap: 'anywhere' }}>{selected.occupation}</p>}
            {(selected.birthYear || selected.deathYear) && (
              <p>{[selected.birthYear, selected.deathYear].filter(Boolean).join(' – ')}</p>
            )}
            {treeData?.links.filter(l => l.type === 'spouse' && (l.source === selected.id || l.target === selected.id)).map(l => {
              const partner = treeData.nodes.find(p => p.id === (l.source === selected.id ? l.target : l.source));
              const kind = l.union ?? 'unknown';
              return partner && <p key={partner.id} style={{ margin: '8px 0', fontSize: 14 }}>
                <span style={{ ...unionColors(kind), padding: '2px 6px', borderRadius: 6 }}>{unionLabels[kind]}</span> {partner.displayName}
              </p>;
            })}
            <Link href={`/person/${encodeURIComponent(selected.id)}?tab=famille`} style={{ textDecoration: 'underline' }}>Famille et références des unions</Link>
            <div className="action-row">
              <Link className="primary-action" href={`/person/${encodeURIComponent(selected.id)}`}>Voir sa fiche</Link>
              <button type="button" className="secondary-action" onClick={() => {
                onFocus(selected.id, selected.displayName);
                previewDialog.current?.close();
              }}>
                Centrer l’arbre
              </button>
            </div>
          </>
        )}
      </dialog>
      {/* ── Page header ─────────────────────────────────────── */}
      <div className="tree-toolbar">
        <details className="tree-settings"><summary>Rechercher et régler l’arbre</summary><PersonSearch onSelect={onFocus} />

        {/* Mode selector + generations selector */}
        <div style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div style={{
            display: 'inline-flex',
            background: '#ece5d5',
            borderRadius: 12,
            padding: 4,
            gap: 2,
          }}>
            {TABS.map(tab => {
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  aria-pressed={active}
                  onClick={() => switchView(tab.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: active ? 600 : 500,
                    fontFamily: 'inherit',
                    transition: 'background .15s, color .15s',
                    background: active ? '#1e3a2f' : 'transparent',
                    color: active ? '#f1ede2' : '#6c7064',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="tree-depth-buttons" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '.1em',
              textTransform: 'uppercase',
              color: '#6c7064',
            }}>
              Générations
            </span>
            <div style={{
              display: 'inline-flex',
              background: '#fffdf9',
              border: '1px solid #e0d8c6',
              borderRadius: 10,
              padding: 3,
              gap: 2,
            }}>
              {GEN_OPTIONS.map(n => {
                const active = generations === n;
                return (
                  <button
                    key={n}
                    aria-pressed={active}
                    aria-label={`${n} génération${n > 1 ? 's' : ''}`}
                    onClick={() => setGenerations(n)}
                    style={{
                      width: 28,
                      height: 26,
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: active ? 700 : 500,
                      fontFamily: 'inherit',
                      transition: 'background .15s, color .15s',
                      background: active ? '#1e3a2f' : 'transparent',
                      color: active ? '#f1ede2' : '#6c7064',
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        </details>
      </div>

      {/* ── Focus person card ────────────────────────────────── */}
      {treeData && !loading && !error && (() => {
        const focusNode = treeData.nodes.find(n => n.id === treeData.rootId) ?? treeData.nodes.find(n => n.id === focusId);
        if (!focusNode) return null;
        const sex = focusNode.sex ?? 'U';
        const avatarBg = sex === 'M' ? '#dde7f1' : sex === 'F' ? '#f3e1de' : '#eef2ec';
        const avatarColor = sex === 'M' ? '#3f617f' : sex === 'F' ? '#9c5a52' : '#2f5142';
        const parts = focusNode.displayName.trim().split(/\s+/).filter(Boolean);
        const initials = parts.length >= 2
          ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
          : parts[0]?.slice(0, 2).toUpperCase() ?? '?';
        const meta = [
          focusNode.birthYear && focusNode.deathYear ? `${focusNode.birthYear} – ${focusNode.deathYear}` : focusNode.birthYear ?? null,
          focusNode.occupation,
        ].filter(Boolean).join(' · ');
        return (
          <div className="tree-context" style={{ padding: '0 32px 16px' }}>
            {referenceMissing && (
              <p role="status" style={{
                background: '#fbf3e2', border: '1px solid #e7d3a8', color: '#6b5426',
                borderRadius: 12, padding: '10px 14px', fontSize: 13, margin: '0 0 12px',
              }}>
                Votre personne de référence est introuvable, affichage de {focusNode.displayName}.{' '}
                <Link href="/search?choose=me" style={{ color: '#2f5142', textDecoration: 'underline' }}>Choisir une autre personne</Link>
              </p>
            )}
            <div className="tree-focus-card" style={{
              background: '#fffdf9',
              border: '1px solid #e7e0d0',
              borderRadius: 16,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 14,
            }}>
              {/* Avatar */}
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: avatarBg, color: avatarColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 600, flexShrink: 0,
              }}>
                {initials}
              </div>
              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: '#1c1f1c' }}>
                    {focusNode.displayName}
                  </span>
                  <span style={{
                    background: '#eef2ec', color: '#2f5142', borderRadius: 999,
                    padding: '2px 10px', fontSize: 11, fontWeight: 600,
                  }}>
                    Centre de l&apos;arbre
                  </span>
                </div>
                {meta && <div style={{ fontSize: 13, color: '#53665a', marginTop: 2, overflowWrap: 'anywhere' }}>{meta}</div>}
              </div>
              {/* Buttons */}
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button
                  onClick={recenter}
                  style={{
                    height: 36, padding: '0 14px', borderRadius: 10, border: '1px solid #e0d8c6',
                    background: '#fffdf9', color: '#3a4038', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 4v6h6"/><path d="M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
                  {recenterLabel}
                </button>
                <Link
                  href={`/person/${encodeURIComponent(focusId)}`}
                  style={{
                    height: 36, padding: '0 14px', borderRadius: 10, border: 'none',
                    background: '#1e3a2f', color: '#f1ede2', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                    textDecoration: 'none', whiteSpace: 'nowrap',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
                  Voir la fiche
                </Link>
              </div>
            </div>
            {canEdit && <Link style={{display:'inline-flex',alignItems:'center',minHeight:44,color:'var(--green-700)',textDecoration:'underline'}}
              href={'/decouvertes?root='+encodeURIComponent(focusId)}>Rechercher parmi ses ancêtres →</Link>}
            {/* Navigation breadcrumb trail */}
            {trail.length > 1 && <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.1em', color: '#6c7064', textTransform: 'uppercase', flexShrink: 0 }}>
                Navigation
              </span>
              {trail.map((t, i) => {
                const isLast = i === trail.length - 1;
                const label = t.name || names[t.id] || '…';
                return (
                  <Fragment key={t.id + '-' + i}>
                    {i > 0 && <span style={{ color: '#c3b89a', fontSize: 13, lineHeight: 1 }}>›</span>}
                    <button
                      type="button"
                      aria-current={isLast ? 'location' : undefined}
                      disabled={isLast}
                      onClick={() => onFocus(t.id, t.name)}
                      style={{
                        background: isLast ? '#1e3a2f' : 'transparent',
                        color: isLast ? '#f4efe3' : '#6c7064',
                        border: isLast ? 'none' : '1px solid #e0d8c6',
                        borderRadius: 999,
                        padding: '3px 12px',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: isLast ? 'default' : 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {label}
                    </button>
                  </Fragment>
                );
              })}
            </div>}
          </div>
        );
      })()}

      {/* ── Tree area ────────────────────────────────────────── */}
      <div className='tree-stage' style={{ flex: 1, padding: '0 32px 32px' }}>
        {!focusId && !loading && (
          <div style={{
            ...DOT_GRID,
            borderRadius: 20,
            border: '1px solid #e9e2d2',
            padding: 40,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 300,
            gap: 12,
          }}>
            <p style={{ fontSize: 15, color: '#6c7064', margin: 0 }}>
              Sélectionnez une personne via la{' '}
              <Link href="/search" style={{ color: '#2f5142', textDecoration: 'underline' }}>
                recherche
              </Link>{' '}
              pour centrer l&apos;arbre.
            </p>
          </div>
        )}

        {loading && (
          <div role="status" style={{
            ...DOT_GRID,
            borderRadius: 20,
            border: '1px solid #e9e2d2',
            minHeight: 300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div className="tree-loading-spinner" aria-hidden="true" style={{
                width: 32,
                height: 32,
                border: '3px solid #e9e2d2',
                borderTopColor: '#2f5142',
                borderRadius: '50%',
              }} />
              <p style={{ fontSize: 13.5, color: '#6c7064', margin: 0 }}>
                Chargement de l&apos;arbre…
              </p>
            </div>
          </div>
        )}

        {error && (
          <div role="alert" style={{
            background: '#fae6e3',
            border: '1px solid #d98b82',
            borderRadius: 16,
            padding: '24px 28px',
          }}>
            <p style={{ fontSize: 14, color: '#b03a2e', margin: '0 0 8px', fontWeight: 600 }}>
              Erreur de chargement
            </p>
            <p style={{ fontSize: 13, color: '#b03a2e', margin: '0 0 14px' }}>{error}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                onClick={() => setRetry(value => value + 1)}
                style={{
                  padding: '8px 16px',
                  background: '#1e3a2f',
                  color: '#f1ede2',
                  border: 'none',
                  borderRadius: 10,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Réessayer
              </button>
              {(explicitFocus || focusId !== homeId) && (
                <button
                  onClick={recenter}
                  style={{
                    padding: '8px 16px',
                    background: '#fffdf9',
                    color: '#3a4038',
                    border: '1px solid #e0d8c6',
                    borderRadius: 10,
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {recenterLabel}
                </button>
              )}
            </div>
          </div>
        )}

        {treeData && !loading && !error && (
          <div
            className={view === 'vertical' ? 'vertical-canvas' : undefined}
            style={{
              ...DOT_GRID,
              borderRadius: 20,
              border: '1px solid #e9e2d2',
            }}
          >
            {view === 'vertical' && (
              <TreeVertical treeData={treeData} focusId={focusId} onFocus={selectNode} />
            )}
            {(view === 'fan' || view === 'wheel') && (
              <TreeRadial treeData={treeData} generations={generations} mode={view} onFocus={selectNode} />
            )}
            {view === 'liste' && (
              <div style={{ padding: 24 }}>
                <TreeListeSosa treeData={treeData} generations={generations} />
              </div>
            )}
            {view !== 'vertical' && <OtherPartners data={treeData} generations={generations} select={selectNode} />}
          </div>
        )}
      </div>

      {/* ── Legend ───────────────────────────────────────────── */}
      {view !== 'vertical' && treeData && !loading && !error && (
        <div style={{ padding: '0 32px 28px' }}>
          <Legend />
        </div>
      )}

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .tree-loading-spinner { animation: tree-spin 0.7s linear infinite; }
        }
        @keyframes tree-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
