'use server';
import { requireRole } from '@/lib/session';
import { decide, researchQueue, type Decision, ReviewConflict } from '@/lib/research-review';
import { revalidatePath } from 'next/cache';

export async function reviewProposal(key:string, action:Decision, revision:number, evidence?:string) {
  const session = await requireRole('admin');
  try {
    await decide(key,action,revision,session.name,evidence);
  } catch (error) {
    return { error:error instanceof ReviewConflict ? error.message : 'Enregistrement impossible. Vérifie la liste avant de réessayer.' };
  }
  revalidatePath('/', 'layout');
  return { queue:await researchQueue() };
}
