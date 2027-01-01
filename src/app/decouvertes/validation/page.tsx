import { requireRole } from '@/lib/session';
import { researchQueue } from '@/lib/research-review';
import QuotaTree from '@/components/QuotaTree';
import QueueView from './QueueView';
import '../discoveries.css';

export const dynamic = 'force-dynamic';
export default async function ValidationPage() {
  await requireRole('admin');
  let queue;
  try {
    queue = await researchQueue();
  } catch (error) {
    return <QuotaTree error={error} review />;
  }
  return <QueueView {...queue}/>;
}
