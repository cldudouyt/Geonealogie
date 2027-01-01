// Release migration for one reviewed family tree. Never run on previews, local
// builds, forks, or a fresh database. No names or credentials in build output.
import { hasDb, kvReadVersion } from '../src/lib/db';
import type { Overrides } from '../src/lib/overrides-store';
import { integrateReviewed } from '../src/lib/reviewed-january';

async function main() {
  const env = process.env;
  if (env.VERCEL_ENV !== 'production' || env.VERCEL_GIT_COMMIT_REF !== 'master' ||
      env.VERCEL_GIT_REPO_OWNER?.toLowerCase() !== 'cldudouyt' ||
      env.VERCEL_GIT_REPO_SLUG?.toLowerCase() !== 'geonealogie' || !hasDb()) {
    console.log('[family-review] skipped outside production release');
    return;
  }
  const state = (await kvReadVersion<Overrides>('overrides'))?.data;
  if (!state || state.reviewedJanuary2027) {
    console.log('[family-review] no outstanding migration on existing tree');
    return;
  }
  const result = await integrateReviewed(state);
  if (!result) { console.log('[family-review] revision changed, deferred'); return; }
  const saved = (await kvReadVersion<Overrides>('overrides'))?.data.reviewedJanuary2027;
  if (!saved || saved==='reverted') { console.log('[family-review] could not verify'); return; }
  console.log('[family-review] verified',saved.pairs.length,'pairs',saved.keys.length,'proposals',saved.occupations.length,'occupations');
}
main().catch((error:unknown)=>{
  // The protected admin page retries after a database outage. The app itself
  // must still be deployable. Do not log SQL errors containing family records.
  const quota = error instanceof Error && /HTTP status 402|exceeded the quota/i.test(error.message);
  console.warn('[family-review] deferred',quota ? 'database quota exceeded' : 'database update unavailable');
});
