import { requireRole } from '@/lib/session';
import { researchQueue } from '@/lib/research-review';
import QueueView from './QueueView';
import '../discoveries.css';

export const dynamic = 'force-dynamic';
export default async function ValidationPage() {
  await requireRole('admin');
  const queue = await researchQueue();
  return <QueueView {...queue}/>;
}
