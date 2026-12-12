'use client';
import { useSyncExternalStore, useState } from 'react';
import Link from 'next/link';
import { useSession } from './SessionContext';

type Bookmark = { id: string; name: string };
const EVENT = 'geo-bookmarks';
function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}
function useBookmarks() {
  const { name, role } = useSession();
  const key = 'geo-bookmarks:' + JSON.stringify([name, role]);
  const raw = useSyncExternalStore(subscribe, () => {
    try { return sessionStorage.getItem(key) ?? '[]'; } catch { return '[]'; }
  }, () => '[]');
  let items: Bookmark[] = [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) items = parsed.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string').slice(0, 30);
  } catch { /* tolerate unavailable storage */ }
  function update(next: Bookmark[]) {
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(EVENT));
      return true;
    } catch { return false; }
  }
  return { items, update };
}
export function BookmarkPerson({ id, name }: Bookmark) {
  const { items, update } = useBookmarks();
  const [message, setMessage] = useState('');
  const saved = items.some(p => p.id === id);
  return <div className="action-row">
    <button className="secondary-action" type="button" aria-pressed={saved} onClick={() => {
      if (!saved && items.length >= 30) { setMessage('Liste pleine : retirez une fiche depuis l’accueil.'); return; }
      setMessage(update(saved ? items.filter(p => p.id !== id) : [...items, { id, name }]) ? (saved ? 'Fiche retirée.' : 'Fiche ajoutée à vos recherches.') : 'Impossible de mémoriser cette fiche.');
    }}>{saved ? '★ Retirer de mes recherches' : '☆ Garder pour mes recherches'}</button>
    <span role="status">{message}</span>
  </div>;
}
export function ResearchBookmarks() {
  const { items, update } = useBookmarks();
  const [message, setMessage] = useState('');
  return <section className="journey-card" aria-labelledby="bookmarks-title">
    <div><p className="eyebrow">Mon espace de recherche</p><h2 id="bookmarks-title">Fiches à retrouver <small>({items.length}/30)</small></h2>
    <p>Gardez les personnes à étudier dans cet onglet, sans modifier l’arbre. La liste n’est pas synchronisée.</p></div>
    {items.length ? <ul className="research-bookmarks">{items.map(p => <li key={p.id}><Link href={'/person/' + encodeURIComponent(p.id)}>{p.name}</Link><button type="button" className="secondary-action" aria-label={'Retirer ' + p.name} onClick={() => setMessage(update(items.filter(x => x.id !== p.id)) ? 'Fiche retirée.' : 'Impossible de retirer la fiche.')}>Retirer</button></li>)}</ul> : <Link className="secondary-action" href="/search">Trouver une fiche à étudier</Link>}
    <span role="status">{message}</span>
  </section>;
}
