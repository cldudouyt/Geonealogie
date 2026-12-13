import { getDefaultPersonId, getStore } from '@/lib/gedcom-store';
import { audit, familyLeads } from '@/lib/discoveries';
import { fingerprint, readBook } from '@/lib/discovery-book';
import { references } from '@/lib/discovery-sources';
import { getSession } from '@/lib/session';
import { notFound, redirect } from 'next/navigation';
import Discoveries from './Discoveries';
import './discoveries.css';

export const dynamic = 'force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{root?:string; scope?:string}>}) {
  const session = await getSession();
  if (!session || session.role === 'reader') redirect('/tree');
  const graph = await getStore();
  const params = await searchParams;
  const root = params.root || await getDefaultPersonId();
  const start = graph.persons.get(root);
  if (!start) notFound();
  const whole = params.scope === 'all';
  const report = audit(graph,root,whole);
  const book = await readBook(session);
  const entries = report.rows.map(p => {
    const token = fingerprint(p);
    const local = [...references(p),...familyLeads(graph,p.id)];
    const scan = book.scans[token];
    const reviews = Object.fromEntries([...local,...(scan?.leads ?? [])].map(l=>[l.key,book.reviews[token+'-'+l.key] || '']));
    const known=(graph.childToParents.get(p.id) ?? []).flatMap(id=>graph.persons.get(id)?.displayName || []);
    return { ...p, token, local, scan, reviews, known };
  });
  return <Discoveries key={root+String(whole)} start={{id:root,name:start.displayName}} whole={whole}
    web={session.role!=='admin' ? 'hidden' : process.env.GEMINI_API_KEY ? 'available' : 'unconfigured'}
    counts={{total:report.total,one:report.one,none:report.none}} entries={entries}/>;
}
