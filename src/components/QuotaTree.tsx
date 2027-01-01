import { getSession } from '@/lib/session';
import { databaseOverQuota } from '@/lib/quota';
import { referenceTree } from '@/lib/review-copy';
import ReferenceTree from './ReferenceTree';

export default async function QuotaTree({ error, focus, review }: {
  error: unknown; focus?: string; review?: boolean;
}) {
  if (!databaseOverQuota(error)) throw error;
  if ((await getSession())?.role !== 'admin') {
    return <p className="journey-card" role="status">La base familiale est momentanément indisponible. Réessayez plus tard.</p>;
  }
  return <ReferenceTree data={await referenceTree()} focus={focus} start={review ? 'review' : 'tree'} />;
}
