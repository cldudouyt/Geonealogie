import { getStore } from '@/lib/gedcom-store';
import { boundedJSON } from '@/lib/ai-request';
import { requireRole } from '@/lib/session';
import { consumeLimit, limitKey } from '@/lib/request-limits';
import { mutateState } from '@/lib/state-store';
import { familyLeads, target, type Review } from '@/lib/discoveries';
import { emptyBook, fingerprint, notebookKey } from '@/lib/discovery-book';
import { references } from '@/lib/discovery-sources';
import { combineScans, searchSources } from '@/lib/discovery-multi';
import { publicPages } from '@/lib/discovery-web';
import { extractYear } from '@/lib/gedcom/date-normalizer';

export const maxDuration = 40;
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
  if (body.action === 'public-pages') {
    if (session.role !== 'admin') return fail('Option réservée aux administrateurs.',403);
    if (!process.env.GEMINI_API_KEY) return fail('Recherche web non configurée.',503);
    try {
      if (!await consumeLimit(limitKey('discovery-web',session.credential),10,300000)) return fail('Limite web atteinte. Réessayez dans cinq minutes.',429);
      const answer = await publicPages(person,AbortSignal.any([request.signal,AbortSignal.timeout(26000)]));
      return Response.json({answer},{headers:{'Cache-Control':'private, no-store'}});
    } catch { return fail('Recherche Google indisponible. Les autres sources restent accessibles.',503); }
  }
  if (body.action !== 'search') return fail('Action invalide.');
  try {
    if (!await consumeLimit(limitKey('discovery',session.credential),30,300000)) return fail('Limite atteinte. Réessayez dans cinq minutes.',429);
  } catch { return fail('Stockage temporairement indisponible.',503); }
  const marriages = (graph.spouseRelations.get(person.id) ?? [])
    .map(r=>extractYear(r.marriageDateRaw ?? r.marriageDate)).filter((y):y is string=>!!y);
  const scan = await searchSources(person,AbortSignal.any([request.signal,AbortSignal.timeout(10000)]),marriages);
  if (request.signal.aborted) return fail('Recherche interrompue.',408);
  try {
    const saved = await mutateState(key,emptyBook,book => {
      const combined = combineScans(scan,book.scans[body.token],id=>!!book.reviews[body.token+'-'+id]);
      book.scans[body.token] = combined;
      return combined;
    });
    return Response.json({ scan:saved, unavailable:scan.partial });
  } catch { return fail('Impossible d’enregistrer la recherche. Réessayez.',503); }
}
