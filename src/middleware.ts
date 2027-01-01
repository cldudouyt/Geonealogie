import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, readSessionToken, permits } from '@/lib/auth';
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/login' || pathname.startsWith('/reset') || pathname.startsWith('/invite/')) return NextResponse.next();
  const session = await readSessionToken(request.cookies.get(SESSION_COOKIE)?.value || '');
  if (!session) {
    if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Connexion requise.' }, { status: 401 });
    const login = new URL('/login', request.url);
    const lot = request.nextUrl.searchParams.get('lot');
    const focus = request.nextUrl.searchParams.get('focus');
    const person = pathname.match(/^\/person\/([a-zA-Z0-9_-]+)$/);
    const tab = request.nextUrl.searchParams.get('tab');
    if (pathname === '/anomalies' && request.nextUrl.searchParams.get('type') === 'liens') {
      login.searchParams.set('audit', 'liens');
    } else if (person) {
      login.searchParams.set('person', person[1]);
      if (tab === 'famille' || tab === 'sources') login.searchParams.set('tab', tab);
    } else if (pathname === '/decouvertes/validation' && ['attente','validees'].includes(request.nextUrl.searchParams.get('etat') || '')) {
      login.searchParams.set('etat',request.nextUrl.searchParams.get('etat')==='attente'?'attente':'validees');
      if (lot==='registres'||lot==='eure'||lot==='branches'||lot==='patrimoine'||lot==='familles'||lot==='noms') login.searchParams.set('lot',lot);
    } else if (pathname === '/decouvertes/validation' && (lot === 'noms' || lot === 'familles' || lot === 'patrimoine' || lot === 'branches' || lot === 'eure' || lot === 'registres' || lot === 'gros-mercader' || lot === 'rita' || lot === 'erreurs')) {
      login.searchParams.set('lot', lot);
    } else if (pathname === '/tree' && focus) {
      login.searchParams.set('focus', focus);
    }
    return NextResponse.redirect(login);
  }
  if (pathname === '/api/logout') return NextResponse.next();
  const admin = pathname.startsWith('/decouvertes/validation') || /^\/(api\/)?admin(\/|$)/.test(pathname) || pathname.startsWith('/doublons') || pathname.startsWith('/history') || pathname.startsWith('/api/geocode/batch') || pathname === '/api/export/backup';
  const writing = !['GET', 'HEAD', 'OPTIONS'].includes(request.method) && pathname !== '/api/persons/me';
  const editor = /\/person\/(new|[^/]+\/edit)$/.test(pathname);
  const minimum = admin ? 'admin' : (writing || editor) ? 'contributor' : 'reader';
  if (!permits(session.role, minimum)) return NextResponse.json({ error: 'Accès réservé à un rôle autorisé.' }, { status: 403 });
  return NextResponse.next();
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|manifest\\.json).*)'] };
