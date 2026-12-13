'use server';
import { readEditSource } from '@/lib/edit-source';

import { requireRole } from '@/lib/session';
import { savePersonEdit, type PersonEdit, type EventOverride } from '@/lib/overrides-store';
import { clearStore } from '@/lib/gedcom-store';
import { getCached, geocodeSingle } from '@/lib/geocoder';
import { redirect } from 'next/navigation';

export interface EditState {
  error?: string;
  success?: boolean;
}

export async function saveEdit(
  id: string,
  _prev: EditState | null,
  formData: FormData,
): Promise<EditState> {
  const session = await requireRole('contributor');
  const source = readEditSource(formData);
  if (source.error) return { error: source.error };
  const version = Number(formData.get('version'));
  if (!Number.isInteger(version) || version < 0) return { error: 'Rechargez la fiche avant de la modifier.' };
  const get = (k: string) => formData.get(k)?.toString().trim() || undefined;

  const isAdoptedRaw = formData.get('isAdopted')?.toString();

  let events: EventOverride[] | undefined;
  const eventsJson = formData.get('events')?.toString();
  if (eventsJson) {
    try {
      const parsed = JSON.parse(eventsJson) as EventOverride[];
      events = parsed.filter(e => e.type?.trim());
    } catch { /* ignore malformed JSON */ }
  }

  const getFloat = (k: string) => {
    const v = formData.get(k)?.toString().trim();
    const n = v ? parseFloat(v) : NaN;
    return isNaN(n) ? undefined : n;
  };

  const edit: PersonEdit = {
    givenNames:     get('givenNames'),
    surname:        get('surname'),
    nickname:       get('nickname'),
    sex:            (get('sex') as 'M' | 'F' | 'U') || undefined,
    birthDateRaw:   get('birthDateRaw'),
    birthPlace:     get('birthPlace'),
    birthLat:       getFloat('birthLat'),
    birthLon:       getFloat('birthLon'),
    deathDateRaw:   get('deathDateRaw'),
    deathPlace:     get('deathPlace'),
    deathLat:       getFloat('deathLat'),
    deathLon:       getFloat('deathLon'),
    burialDateRaw:  get('burialDateRaw'),
    burialPlace:    get('burialPlace'),
    chrDateRaw:     get('chrDateRaw'),
    chrPlace:       get('chrPlace'),
    occupation:     get('occupation'),
    nationality:    get('nationality'),
    isAdopted:      isAdoptedRaw !== undefined ? isAdoptedRaw === 'yes' : undefined,
    notes:          get('notes'),
    events,
    // photoUrl: empty string means "cleared", undefined means "field absent"
    photoUrl:       formData.has('photoUrl') ? (formData.get('photoUrl')?.toString().trim() || '') : undefined,
  };

  // Remove undefined keys
  for (const key of Object.keys(edit) as (keyof PersonEdit)[]) {
    if (edit[key] === undefined) delete edit[key];
  }

  // Geocode event places so they appear on the migration map
  if (edit.events) {
    for (const evt of edit.events) {
      if (!evt.place) continue;
      // Skip if coords already stored in this override
      if (evt.lat != null) continue;
      const cached = getCached(evt.place);
      if (cached) {
        evt.lat = cached.lat;
        evt.lon = cached.lon;
      } else {
        // Call Nominatim for unknown places (≤1 sec per place)
        try {
          const pt = await geocodeSingle(evt.place);
          if (pt) { evt.lat = pt.lat; evt.lon = pt.lon; }
        } catch (err) {
          console.error(`[saveEdit] geocodeSingle failed for "${evt.place}":`, err);
          // Continue without coords — save must not fail due to geocoding errors
        }
      }
    }
  }

  try { await savePersonEdit(id, edit, session.name, version, source.evidence); }
  catch (error) { return { error: error instanceof Error ? error.message : 'La sauvegarde a échoué. Vos saisies sont conservées.' }; }
  clearStore();

  redirect(`/person/${id}`);
}
