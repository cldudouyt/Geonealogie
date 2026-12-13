import { createHash } from 'node:crypto';
import type { Notebook, Target } from './discoveries';
import { limitKey } from './request-limits';
import type { Session } from './auth';
import { readState } from './state-store';

export const notebookKey = (s:Session) => 'discoveries-'+limitKey('research',s.id || s.credential).split(':')[1];
export const emptyBook: Notebook = { scans:{}, reviews:{} };
export const readBook = (s:Session) => readState<Notebook>(notebookKey(s),emptyBook);
export const fingerprint = (p: Target) => createHash('sha256').update(JSON.stringify(p)).digest('hex').slice(0,32);
