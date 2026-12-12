import Link from 'next/link';
import { requireRole } from '@/lib/session';
import { getAllPersons } from '@/lib/gedcom-store';
import { loadOverrides } from '@/lib/overrides-store';
import { catalogQuality } from '@/lib/catalog-quality';

export default async function AdminPage() {
  await requireRole('admin');
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  const [people, overrides] = await Promise.all([getAllPersons(), loadOverrides()]);
  const sourced = new Set(people.filter(p => ((overrides.newPersons.find(n => n.id === p.id) ?? overrides.persons[p.id])?.sources?.length ?? 0) > 0).map(p => p.id));
  const indicators = catalogQuality(people, sourced);
  return <main className="content-page">
    <h1>Administration</h1>
    <p>Suivez la qualité du patrimoine familial et préparez les prochaines contributions.</p>
    <section className="source-item" aria-labelledby="quality-title">
      <h2 id="quality-title">Qualité des données</h2>
      <p>Sur {people.length} fiches. Ces indicateurs mesurent la présence de données, pas leur exactitude historique.</p>
      <div className="quality-grid">{indicators.map(i => {
        const percent = i.total ? Math.round(i.count / i.total * 100) : null;
        return <article className="quality-indicator" key={i.label}>
          <h3>{i.label}</h3><strong>{percent === null ? 'Non applicable' : percent + ' %'}</strong>
          <p>{i.count} / {i.total} fiches</p>
          {percent !== null && <progress aria-label={i.label} value={i.count} max={i.total} />}
          <Link href={i.href}>Voir les pistes de correction →</Link>
        </article>;
      })}</div>
    </section>
    <section className="source-item"><h2>Opérations et gouvernance</h2>
      <ul className="admin-operations">
        <li><Link href="/admin/privacy">Confidentialité des documents</Link> — vérifier les médias publics.</li>
        <li><Link href="/history">Historique et sauvegardes</Link> — inspecter les modifications et préparer une sauvegarde.</li>
        <li><Link href="/doublons">Doublons potentiels</Link> — examiner avant de fusionner.</li>
        <li><Link href="/admin/invitations">Invitations</Link> — gérer les accès familiaux.</li>
        <li><Link href="/admin/feedback">Suggestions</Link> — prioriser les retours.</li>
      </ul>
    </section>
    <section className="source-item"><h2>Version du site</h2><p>Environnement : {process.env.VERCEL_ENV || 'Local'}</p><p>Branche : {process.env.VERCEL_GIT_COMMIT_REF || 'Non renseignée'}</p><p>Version : {sha ? <a href={`https://github.com/cldudouyt/Geonealogie/commit/${sha}`}>{sha.slice(0, 7)}</a> : 'Non renseignée'}</p><a href="https://vercel.com/cldudouyts-projects/genealogie">Voir les déploiements Vercel</a></section>
  </main>;
}
