'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/session';
import { reviewRobinMarriage } from '@/lib/marriage-review';

export async function excludeRobinDate(revision: number) {
  const session = await requireRole('admin');
  try {
    await reviewRobinMarriage(revision,session.name);
  } catch {
    redirect('/anomalies?type=liens&robin=conflit');
  }
  revalidatePath('/', 'layout');
  redirect('/anomalies?type=liens&robin=ok');
}
