'use client';
import { useEffect, useRef, useState, Suspense } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import NavRail, { HomeIcon, TreeIcon, MapIcon, AlbumIcon, SearchIcon } from './NavRail';
import GlobalHeader from './GlobalHeader';
import { ExplorationTracker } from './PersonalJourney';
import { ResearchBookmarks } from './ResearchBookmarks';
import { useSession } from './SessionContext';

const pages = [
  ['/', 'Accueil', HomeIcon], ['/tree', 'Arbre', TreeIcon],
  ['/map', 'Carte', MapIcon], ['/album', 'Album', AlbumIcon],
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { name } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const saved = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.location.hash) scroller.current?.scrollTo(0, 0);
    dialog.current?.close();
    saved.current?.close();
    search.current?.close();
  }, [pathname]);
  if (pathname === '/login' || pathname.startsWith('/reset') || pathname.startsWith('/invite/')) return <>{children}</>;
  const initials = name.trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase();
  const openMenu = () => { dialog.current?.showModal(); setMenuOpen(true); };
  const nav = <>
    {pages.map(([href, label, Icon]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}><Icon />{label}</Link>)}
    <button aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={openMenu}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        {[3,10,17].map(x => <circle key={x} cx={x} cy="10" r="1.6"/>)}
      </svg>Plus
    </button>
  </>;
  function dismiss(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget || (e.target as Element).closest('a')) e.currentTarget.close();
  }
  return <div className="app-shell">
    <a href="#main-content" className="skip-link">Aller au contenu</a>
    <Suspense fallback={null}><ExplorationTracker /></Suspense>
    <header className="folio-top">
      <Link href="/" className="folio-logo">
        <svg width="36" height="38" viewBox="0 0 40 42" fill="currentColor" aria-hidden="true">
          <path d="M20 20C12 13 18 6 22 1Q30 12 20 20M16 28Q3 28 2 13Q16 14 16 28M24 28Q25 16 39 15Q36 28 24 28"/>
          <path d="M20 17V39M12 40Q20 36 28 40M20 33L9 21M20 33L31 22" fill="none" stroke="currentColor" strokeWidth="2"/>
        </svg>Géonéalogie
      </Link>
      <nav className="folio-nav" aria-label="Navigation principale">{nav}</nav>
      <div className="folio-tools">
        {pathname !== '/' && <button aria-label="Recherche rapide" onClick={() => { search.current?.showModal(); search.current?.querySelector('input')?.focus(); }}><SearchIcon /></button>}
        <button aria-label="Mes fiches enregistrées" onClick={() => saved.current?.showModal()}>
          <svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 2H17V20L10 15L3 20Z" strokeLinejoin="round"/></svg>
        </button>
        <button className="folio-profile" aria-label={`Compte de ${name} et rubriques`} onClick={openMenu}>{initials}</button>
      </div>
    </header>
    <div id="main-content" tabIndex={-1} ref={scroller} className="app-scroller">{children}</div>
    <nav aria-label="Navigation principale mobile" className="folio-nav folio-bottom">{nav}</nav>
    <dialog id="mobile-menu" ref={dialog} className="mobile-menu" aria-label="Toutes les rubriques" onClose={() => setMenuOpen(false)} onClick={dismiss}>
      <button className="menu-close" onClick={() => dialog.current?.close()}>Fermer ×</button><NavRail />
    </dialog>
    <dialog ref={saved} className="folio-dialog" aria-label="Mes fiches enregistrées" onClick={dismiss}>
      <button className="menu-close" onClick={() => saved.current?.close()}>Fermer ×</button>
      <ResearchBookmarks />
    </dialog>
    <dialog ref={search} className="folio-dialog quick-search" aria-label="Recherche rapide" onClick={dismiss}>
      <button className="menu-close" onClick={() => search.current?.close()}>Fermer ×</button>
      <GlobalHeader onNavigate={() => search.current?.close()} />
    </dialog>
  </div>;
}
