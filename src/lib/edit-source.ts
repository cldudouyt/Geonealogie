import type { SourceEvidence } from './overrides-store';

export function readEditSource(data: FormData): { error?: string; evidence?: SourceEvidence } {
  const field = (key: string) => String(data.get(key) ?? '').trim();
  const reference = field('sourceReference');
  const url = field('sourceUrl');
  const event = field('sourceEvent');
  const confidence = field('sourceConfidence') || 'unverified';
  if (!reference && !url && !event) return {};
  if (!reference || reference.length > 2000 || event.length > 200) {
    return { error: 'Ajoute une référence pour la source (2 000 caractères maximum).' };
  }
  if (url) {
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || url.length > 2048) throw Error();
    } catch { return { error: 'Vérifie le lien de la source (http ou https).' }; }
  }
  if (confidence !== 'unverified' && confidence !== 'approximate' && confidence !== 'confirmed') {
    return { error: 'Niveau de certitude invalide.' };
  }
  return { evidence: { id: crypto.randomUUID(), event: event || 'Fiche', reference, url: url || undefined, confidence } };
}
