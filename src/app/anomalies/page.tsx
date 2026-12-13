import Link from 'next/link';
import { getSession } from '@/lib/session';
import { permits } from '@/lib/auth';
import { loadOverrides } from '@/lib/overrides-store';
import { getAllPersons, getStore } from '@/lib/gedcom-store';
import { computeAnomalies, normalizeName, type Anomaly } from '@/lib/anomalies';
import { Badge, type BadgeTone } from '@/components/ui/Badge';

export const metadata = { title: 'Rapport d\'anomalies — Géonéalogie' };

const ACCENT: Record<Anomaly['severity'], string> = {
  err:  '#d98b82',
  warn: '#e3c685',
  info: '#d8d0bd',
};

const SEVERITY_TONE: Record<Anomaly['severity'], BadgeTone> = {
  err:  'danger',
  warn: 'warn',
  info: 'neutral',
};

const BADGE_LABEL: Record<Anomaly['severity'], string> = {
  err:  'Erreur',
  warn: 'Attention',
  info: 'Info',
};

export default async function AnomaliesPage({ searchParams }: { searchParams: Promise<{ severity?: string; q?: string }> }) {
  const filters = await searchParams;
  const session = await getSession();
  const canEdit = session && permits(session.role, 'contributor');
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

  const errors = anomalies.filter(a => a.severity === 'err');
  const warnings = anomalies.filter(a => a.severity === 'warn');
  const infos = anomalies.filter(a => a.severity === 'info');

  const visible = anomalies.filter(a => (!filters.severity || a.severity === filters.severity) && (!filters.q || normalizeName(a.name).includes(normalizeName(filters.q))));
  const statsCards = [
    { label: 'Erreurs',        count: errors.length,   color: '#c0392b' },
    { label: 'Avertissements', count: warnings.length, color: '#b8860b' },
    { label: 'Informations',   count: infos.length,    color: '#8a8474' },
    { label: 'Homonymes',      count: homonymGroups,   color: '#b07d57' },
  ];

  return (
    <div className="min-h-full" style={{ background: '#f4f1ea' }}>
      <main className="mx-auto px-6 py-10" style={{ maxWidth: 820 }}>

        {/* En-tête */}
        <div className="mb-7">
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 30,
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: '#1c1f1c',
              margin: 0,
              lineHeight: 1.2,
            }}
          >
            À vérifier
          </h1>
          <p style={{ fontSize: 13.5, color: '#8a8474', marginTop: 6, marginBottom: 0 }}>
            Points à vérifier dans les données : une alerte ne prouve pas une erreur.
          </p>
        </div>

        <form className="action-row" action="/anomalies"><label>Personne <input name="q" defaultValue={filters.q} /></label><label>Priorité <select name="severity" defaultValue={filters.severity || ''}><option value="">Toutes</option><option value="err">Erreurs</option><option value="warn">À confirmer</option><option value="info">À compléter</option></select></label><button className="secondary-action">Filtrer</button>{session?.role === 'admin' && <Link href="/doublons">Examiner les doublons possibles</Link>}</form><p>{visible.length} point(s) correspondent aux filtres.</p>
        {/* Grille de stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 14,
            marginBottom: 26,
          }}
        >
          {statsCards.map(({ label, count, color }) => (
            <div
              key={label}
              style={{
                background: '#fffdf9',
                border: '1px solid #e7e0d0',
                borderRadius: 16,
                padding: 18,
                textAlign: 'center',
              }}
            >
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 30,
                  fontWeight: 500,
                  color,
                  margin: 0,
                  lineHeight: 1,
                }}
              >
                {count}
              </p>
              <p
                style={{
                  fontSize: 12,
                  color: '#8a8474',
                  marginTop: 6,
                  marginBottom: 0,
                }}
              >
                {label}
              </p>
            </div>
          ))}
        </div>

        {visible.length > 150 && <p>Les 150 premiers points sont affichés. Filtrez par personne ou priorité pour préciser la liste.</p>}
        {/* Liste des anomalies */}
        {visible.length === 0 ? (
          <div
            style={{
              background: '#fffdf9',
              border: '1px solid #e9e2d2',
              borderRadius: 16,
              padding: '48px 24px',
              textAlign: 'center',
              color: '#8a8474',
              fontSize: 14,
            }}
          >
            Aucune anomalie détectée.
          </div>
        ) : (
          <div
            style={{
              background: '#fffdf9',
              border: '1px solid #e9e2d2',
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            {visible.slice(0, 150).map((a, i) => (
              <div
                key={a.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 13,
                  padding: '13px 18px',
                  borderBottom: i < anomalies.length - 1 ? '1px solid #f1ebdd' : 'none',
                  borderLeft: `4px solid ${ACCENT[a.severity]}`,
                }}
              >
                {/* Badge sévérité */}
                <Badge tone={SEVERITY_TONE[a.severity]} style={{ flexShrink: 0, marginTop: 1 }}>
                  {BADGE_LABEL[a.severity]}
                </Badge>

                {/* Contenu */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    href={`/person/${a.personId}?highlight=anomaly`}
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: '#1c1f1c',
                      textDecoration: 'none',
                      transition: 'color 0.15s',
                    }}
                    className="anomaly-name"
                  >
                    {a.name}
                  </Link>
                  <p
                    style={{
                      fontSize: 12.5,
                      color: '#7c7666',
                      margin: '2px 0 0',
                    }}
                  >
                    {a.message}
                  </p>{canEdit && <><Link href={`/person/${a.personId}/edit`}>Corriger la fiche</Link>{' · '}</>}<Link href={`/person/${a.personId}?tab=sources`}>Vérifier les sources</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <style>{`.anomaly-name:hover { color: #2f5142 !important; }`}</style>
    </div>
  );
}
