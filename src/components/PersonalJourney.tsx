'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { TreeIcon, MapIcon } from './NavRail';
type Reference = { id: string; name: string };
function subscribe(callback: () => void) { window.addEventListener('storage', callback); window.addEventListener('geo-preference', callback); return () => { window.removeEventListener('storage', callback); window.removeEventListener('geo-preference', callback); }; }
function usePreference<T>(key: string): T | null {
  const raw = useSyncExternalStore(subscribe, () => { try { return localStorage.getItem(key); } catch { return null; } }, () => null);
  try { return raw ? JSON.parse(raw) as T : null; } catch { return null; }
}
function save(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new Event('geo-preference')); return true; } catch { return false; } }
export function useReference() { return usePreference<Reference>('geo-reference'); }
export function ExplorationTracker() {
  const pathname = usePathname(); const params = useSearchParams();
  useEffect(() => { if (/^\/(tree|person\/[^/]+|map|timeline)$/.test(pathname)) save('geo-last', pathname + (params.size ? `?${params}` : '')); }, [pathname, params]);
  return null;
}
export function PersonalJourney() {
  const reference = usePreference<Reference>('geo-reference');
  const value = usePreference<string>('geo-last');
  const last = typeof value === 'string' && /^\/(tree|person\/|map|timeline)/.test(value) ? value : null;
  return (
    <section className="continue" aria-labelledby="journey-title">
      <h2 id="journey-title">{last ? 'Au fil de mes recherches' : reference ? 'Explorer ma famille' : 'Retrouvez votre place dans la famille'}</h2>
      <div className="continue-links">
        <Link aria-label={last ? "Reprendre mon exploration" : undefined} href={last || (reference ? '/person/' + encodeURIComponent(reference.id) : '/search?choose=me')}>
          <span className="round-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span>
          <span><strong>{last ? 'Reprendre mon exploration' : reference ? reference.name : 'Me retrouver'}</strong>
          <small>{last ? 'Dernière page consultée' : reference ? 'Ma fiche' : 'Choisir ma fiche'}</small></span>
        </Link>
        <Link aria-label={reference ? "Explorer mes ancêtres" : undefined} href={reference ? '/tree?focus=' + encodeURIComponent(reference.id) : '/tree'}>
          <span className="round-icon"><TreeIcon /></span>
          <span><strong>{reference ? 'Explorer mes ancêtres' : 'Mon arbre'}</strong>
          <small>{reference ? reference.name : 'Parcourir les générations'}</small></span>
        </Link>
        <Link href="/map"><span className="round-icon"><MapIcon /></span>
          <span><strong>Mes origines</strong><small>Voir la carte</small></span>
        </Link>
      </div>
      {(last || reference) && <Link className="change-root" href="/search?choose=me">{reference ? 'Changer de personne de référence' : 'Choisir ma fiche'}</Link>}
    </section>
  );
}
export function PersonJourney({ id, name }: Reference) {
  const reference = usePreference<Reference>('geo-reference');
  const [message, setMessage] = useState('');

  const handleCestMoi = async () => {
    const savedLocally = save('geo-reference', { id, name });
    let serverSaved = false;
    try {
      const res = await fetch('/api/persons/me', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personId: id }),
      });
      serverSaved = res.ok;
    } catch { /* non-bloquant */ }
    if (serverSaved) setMessage('Mémorisé sur tous vos appareils.');
    else if (savedLocally) setMessage('Mémorisé sur cet appareil.');
    else setMessage('Impossible de mémoriser votre point de départ.');
  };

  const isMe = reference?.id === id;
  return (
    <div className="person-journey action-row">
      <button type="button" className="secondary-action" onClick={handleCestMoi}>
        {isMe ? 'Ma personne de référence' : "C'est moi / choisir comme point de départ"}
      </button>
      {reference && reference.id !== id && (
        <Link
          className="primary-action"
          href={`/relation?from=${encodeURIComponent(reference.id)}&to=${encodeURIComponent(id)}`}
        >
          Quel est mon lien avec cette personne ?
        </Link>
      )}
      <span role="status">{message}</span>
    </div>
  );
}
