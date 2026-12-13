import { getStore } from '@/lib/gedcom-store';
import { boundedJSON } from '@/lib/ai-request';
import { requireRole } from '@/lib/session';
import { consumeLimit, limitKey } from '@/lib/request-limits';
import { mutateState } from '@/lib/state-store';
import { familyLeads, target, type Review, type Scan } from '@/lib/discoveries';
import { emptyBook, fingerprint, notebookKey } from '@/lib/discovery-book';
import { references } from '@/lib/discovery-sources';
import { searchWiki } from '@/lib/discovery-search';

export const maxDuration = 30;
const fail = (error:string,status=400) => Response.json({error},{status});
export async function POST(request:Request) {
  const session = await requireRole('contributor');
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail('Format attendu JSON.');
  let body;
  try { body = await boundedJSON(request,2048) as { id:string; token:string; action:string; key:string; review:Review }; }
  catch { return fail('Requête invalide.'); }
  if (!body || typeof body.id !== 'string') return fail('Fiche invalide.');
  const graph = await getStore();
  const person = target(graph,body.id);
  if (!person || fingerprint(person) !== body.token) return fail('Fiche modifiée ou non éligible. Actualisez la page.',409);
  const local = [...references(person), ...familyLeads(graph,person.id)];
  const key = notebookKey(session);
  if (body.action === 'review') {
    if (!['kept','later','dismissed',''].includes(body.review)) return fail('Choix invalide.');
    try {
      const updated = await mutateState(key,emptyBook,book => {
        if (![...local,...(book.scans[body.token]?.leads ?? [])].some(l=>l.key===body.key)) return false;
        const id = body.token+'-'+body.key;
        if (body.review) book.reviews[id] = body.review;
        else delete book.reviews[id];
        return true;
      });
      return updated ? Response.json({ok:true}) : fail('Cette piste a changé. Actualisez la page.',409);
    } catch { return fail('Impossible de sauvegarder votre choix.',503); }
  }
  if (body.action !== 'search') return fail('Action invalide.');
  try {
    if (!await consumeLimit(limitKey('discovery',session.credential),30,300000)) return fail('Limite atteinte. Réessayez dans cinq minutes.',429);
  } catch { return fail('Stockage temporairement indisponible.',503); }
  const scan: Scan = { checked:new Date().toISOString(),leads:[],partial:false };
  try { scan.leads = await searchWiki(person,AbortSignal.any([request.signal,AbortSignal.timeout(10000)])); }
  catch { scan.partial = true; }
  if (request.signal.aborted) return fail('Recherche interrompue.',408);
  try {
    const saved = await mutateState(key,emptyBook,book => {
      const old = book.scans[body.token];
      if (old && old.checked > scan.checked) return old;
      if (scan.partial && old) return old;
      book.scans[body.token] = scan;
      return scan;
    });
    return Response.json({ scan:saved, unavailable:scan.partial });
  } catch { return fail('Impossible d’enregistrer la recherche. Réessayez.',503); }
}
