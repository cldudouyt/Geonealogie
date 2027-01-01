import { readAssociations, resolveMentions, type Mention } from './gedcom/associations';
/**
 * In-memory GEDCOM data store — no Neo4j needed.
 * Parses the GEDCOM file once at startup and caches all data.
 */
import fs from 'fs';
import { isRemarriage, unionKind, type UnionFields } from './unions';
import { unionReference } from './union-references';
import path from 'path';
import { readGedcom } from 'read-gedcom';
import { reconcileFamilies, type UnionFacts } from './gedcom/family-reconciliation';
import { cleanRtf } from './gedcom/rtf-cleaner';
import { normalizeDate, extractYear } from './gedcom/date-normalizer';
import { loadOverrides, clearOverridesCache, type NewPerson, type Overrides } from './overrides-store';
import { applyGeoCache } from './geocoder';
import type { TreeData, TreeNode, TreeLink } from './types/tree';

export interface LifeEvent {
  type: string;
  dateRaw?: string;
  place?: string;
  placeFull?: string;
  lat?: number;
  lon?: number;
  note?: string;
}

export interface PersonRecord {
  id: string;
  givenNames: string;
  surname: string;
  displayName: string;
  nickname?: string;
  sex: 'M' | 'F' | 'U';
  birthDate?: string;
  birthDateRaw?: string;
  birthYear?: string;
  birthPlace?: string;
  birthPlaceFull?: string;
  birthLat?: number;
  birthLon?: number;
  chrDateRaw?: string;
  chrPlace?: string;
  deathDate?: string;
  deathDateRaw?: string;
  deathYear?: string;
  deathPlace?: string;
  deathPlaceFull?: string;
  deathLat?: number;
  deathLon?: number;
  burialDateRaw?: string;
  burialPlace?: string;
  occupation?: string;
  occupationEdited?: boolean;
  occupations: string[];
  nationality?: string;
  isAdopted: boolean;
  adoptiveParentIds: string[]; // persons who legally adopted this person
  adoptedChildIds: string[];   // persons this person has adopted
  adoptionNote?: string;       // free-text note from EVEN TYPE Adopté (e.g. "Adoption simple par Jean DUDOUYT")
  events: LifeEvent[];
  notes?: string;
  photoUrl?: string;
  marriedSurnames: string[]; // reserved for explicit GEDCOM married-name records (none present in current file)
}

export interface FamilyRecord extends UnionFields {
  id: string;
  husbandId?: string;
  wifeId?: string;
  childrenIds: string[];
  marriageDate?: string;
  marriageDateRaw?: string;
  marriagePlace?: string;
  divorceDate?: string;
  divorceDateRaw?: string;
}

interface SpouseRelEntry extends UnionFields {
  alternatives?: UnionFacts[];
  spouseId: string;
  familyId: string;
  marriageDate?: string;
  marriageDateRaw?: string;
  marriagePlace?: string;
  divorceDate?: string;
  divorceDateRaw?: string;
}

interface GedcomStore {
  mentions?: Mention[];
  persons: Map<string, PersonRecord>;
  families: Map<string, FamilyRecord>;
  childToParents: Map<string, string[]>;
  parentToChildren: Map<string, string[]>;
  spouseRelations: Map<string, SpouseRelEntry[]>;
}

let storePromise: Promise<GedcomStore> | null = null;
let storeBuiltAt = 0;
let storeRevision = -1;
const STORE_TTL_MS = 60_000; // 60s — ensures cross-instance cache invalidation on Vercel

function stripXref(pointer: string | undefined): string {
  if (!pointer) return '';
  return pointer.replace(/@/g, '');
}

function getVal(node: any): string | undefined {
  try {
    const v = node?.value();
    if (Array.isArray(v)) return v[0]?.toString() || undefined;
    return v?.toString() || undefined;
  } catch { return undefined; }
}

function getAllVals(node: any): string[] {
  try {
    const nodes = node?.arraySelect() || [];
    if (nodes.length === 0) {
      const v = getVal(node);
      return v ? [v] : [];
    }
    return nodes.map((n: any) => getVal(n)).filter(Boolean) as string[];
  } catch { return []; }
}

function parsePlace(placeStr: string | undefined) {
  if (!placeStr) return null;
  const parts = placeStr.split(',').map((s: string) => s.trim());
  return {
    name: parts[0] || '',
    county: parts[2] || undefined,
    country: parts[4] || undefined,
  };
}

/**
 * Formats a raw Heredis GEDCOM place string into a human-readable label.
 * Format: city, postal, department, region, country[, street details…]
 * e.g. "Barcelone,,,Cataluña,ESPAGNE,Calle de Illas y Vidal,24, barriada de San Gervasio"
 *   → "Barcelone, Cataluña, ESPAGNE — Calle de Illas y Vidal, 24, barriada de San Gervasio"
 */
export function formatPlaceFull(placeFull: string | undefined): string {
  if (!placeFull) return '';
  const parts = placeFull.split(',').map(s => s.trim());
  const city    = parts[0] || '';
  const region  = parts[3] || '';
  const rawCountry = parts[4] || '';
  const extras  = parts.slice(5).filter(Boolean);

  const country = rawCountry
    ? rawCountry.charAt(0).toUpperCase() + rawCountry.slice(1).toLowerCase()
    : '';

  const main = [city, region, country].filter(Boolean).join(', ');
  return extras.length > 0 ? `${main} — ${extras.join(', ')}` : main;
}

/**
 * Returns the canonical 5-part prefix of a Heredis placeFull (strips street extras).
 * "Barcelone,,,Cataluña,ESPAGNE,Rue X,24" → "Barcelone,,,Cataluña,ESPAGNE,"
 * Used as geocache fallback when the full address key is null.
 */
function shortenPlace(placeFull: string): string {
  const parts = placeFull.split(',');
  if (parts.length <= 5) return placeFull;
  return parts.slice(0, 5).join(',') + ',';
}

function parseCoord(str: string | undefined): number | undefined {
  if (!str) return undefined;
  const dir = str.charAt(0);
  const val = parseFloat(str.substring(1));
  if (isNaN(val)) return undefined;
  return val * (dir === 'S' || dir === 'W' ? -1 : 1);
}

/** Reads LATI/LONG off a GEDCOM MAP node, logging (instead of silently dropping) any malformed coordinate data. */
function coordsFromMap(getMap: () => { get: (tag: string) => unknown } | undefined, personId: string, context: string): { lat?: number; lon?: number } {
  try {
    const map = getMap();
    return { lat: parseCoord(getVal(map?.get('LATI'))), lon: parseCoord(getVal(map?.get('LONG'))) };
  } catch (err) {
    console.warn(`[gedcom-store] coordonnées ${context} illisibles pour ${personId}:`, err);
    return {};
  }
}

export async function buildStore(overrides: Overrides): Promise<GedcomStore> {

  const gedcomPath = process.env.GEDCOM_PATH
    ? path.resolve(process.env.GEDCOM_PATH)
    : path.resolve(process.cwd(), 'Dudouyt Heredis 2014-Export.ged');
  const fileBuffer = fs.readFileSync(gedcomPath);
  const arrayBuffer = fileBuffer.buffer.slice(
    fileBuffer.byteOffset,
    fileBuffer.byteOffset + fileBuffer.byteLength
  ) as ArrayBuffer;
  const gedcom = readGedcom(arrayBuffer);

  const persons = new Map<string, PersonRecord>();
  const families = new Map<string, FamilyRecord>();
  const childToParents = new Map<string, string[]>();
  const parentToChildren = new Map<string, string[]>();
  const spouseRelations = new Map<string, SpouseRelEntry[]>();

  const mentions:Mention[]=[];
  // Parse individuals
  const individuals = gedcom.getIndividualRecord().arraySelect();
  for (const indi of individuals) {
    const id = stripXref(indi.pointer()[0] as string | undefined);
    if (!id) continue;
    mentions.push(...readAssociations(indi,'fiche n° '+id,[id]));

    const nameTag = indi.getName();
    const givenNames = getVal(nameTag?.getGivenName()) || '';
    const surname = getVal(nameTag?.getSurname()) || '';
    const displayName = buildDisplayName(givenNames, surname);
    const nickname = getVal(indi.get('NAME')?.get('NICK'));

    const sexVal = getVal(indi.getSex());
    const sex = sexVal === 'M' ? 'M' : sexVal === 'F' ? 'F' : 'U';

    // Birth
    const birth = indi.getEventBirth();
    const birthDateRaw = getVal(birth?.getDate());
    const birthDate = normalizeDate(birthDateRaw);
    const birthYear = extractYear(birthDateRaw);
    const birthPlaceFull = getVal(birth?.getPlace()) || undefined;
    const birthParsed = parsePlace(birthPlaceFull);
    const birthPlace = birthParsed?.name || undefined;

    const { lat: birthLat, lon: birthLon } = coordsFromMap(() => birth?.getPlace()?.get('MAP'), id, 'naissance');

    // Christening
    const chr = indi.get('CHR');
    const chrDateRaw = getVal(chr?.get('DATE')) || undefined;
    const chrPlaceFull = getVal(chr?.get('PLAC')) || undefined;
    const chrPlace = parsePlace(chrPlaceFull)?.name || undefined;

    // Death
    const death = indi.getEventDeath();
    const deathDateRaw = getVal(death?.getDate());
    const deathDate = normalizeDate(deathDateRaw);
    const deathYear = extractYear(deathDateRaw);
    const deathPlaceFull = getVal(death?.getPlace()) || undefined;
    const deathParsed = parsePlace(deathPlaceFull);
    const deathPlace = deathParsed?.name || undefined;

    const { lat: deathLat, lon: deathLon } = coordsFromMap(() => death?.getPlace()?.get('MAP'), id, 'décès');

    // Burial
    const buri = indi.get('BURI');
    const burialDateRaw = getVal(buri?.get('DATE')) || undefined;
    const burialPlaceFull = getVal(buri?.get('PLAC')) || undefined;
    const burialPlace = parsePlace(burialPlaceFull)?.name || undefined;

    // Occupations
    const occuNodes = indi.get('OCCU')?.arraySelect() || [];
    const occupations: string[] = [];
    for (const occ of occuNodes) {
      const v = getVal(occ);
      if (v) occupations.push(v);
    }

    const filVal = getVal(indi.get('_FIL'));
    const isAdopted = filVal === 'ADOPTED_CHILD';


    const natVal = getVal(indi.get('NATI'));

    // Helper to extract a standard event node into a LifeEvent
    function parseStdEvent(node: any, label: string): LifeEvent | null {
      if (!node) return null;
      const dateRaw = getVal(node.get('DATE')) || undefined;
      const placeFull = getVal(node.get('PLAC')) || undefined;
      const place = parsePlace(placeFull)?.name || undefined;
      const rawNote = node.get('NOTE')?.value()?.toString() || '';
      const note = cleanRtf(rawNote) || undefined;
      const { lat, lon } = coordsFromMap(() => node.get('PLAC')?.get('MAP'), id, label);
      if (!dateRaw && !place && !note) return null;
      return { type: label, dateRaw, place, placeFull, lat, lon, note };
    }

    // Custom events (EVEN)
    const events: LifeEvent[] = [];
    for (const evt of (indi.get('EVEN')?.arraySelect() || [])) {
      // When Heredis exports 2 TYPE lines, the last is the human-readable description
      const types = getAllVals(evt.get('TYPE'));
      const type = types[types.length - 1] || types[0];
      if (!type) continue;

      const evtDateRaw = getVal(evt.get('DATE')) || undefined;
      const evtPlaceFull = getVal(evt.get('PLAC')) || undefined;
      const evtPlace = parsePlace(evtPlaceFull)?.name || undefined;
      const rawNote = evt.get('NOTE')?.value()?.toString() || '';
      const evtNote = cleanRtf(rawNote) || undefined;

      const { lat: evtLat, lon: evtLon } = coordsFromMap(() => evt.get('PLAC')?.get('MAP'), id, type);

      events.push({ type, dateRaw: evtDateRaw, place: evtPlace, placeFull: evtPlaceFull || undefined, lat: evtLat, lon: evtLon, note: evtNote });
    }

    // Standard biographical events (GRAD, EDUC)
    const LABEL_MAP: Record<string, string> = {
      GRAD: 'Diplôme',
      EDUC: 'Éducation',
    };
    for (const tag of Object.keys(LABEL_MAP)) {
      for (const node of (indi.get(tag)?.arraySelect() || [])) {
        const evt = parseStdEvent(node, LABEL_MAP[tag]);
        if (evt) events.push(evt);
      }
    }

    // OCCU with date or note → timeline event (others stay as occupation label only)
    for (const occ of occuNodes) {
      const occName = getVal(occ);
      const occDateRaw = getVal(occ.get('DATE')) || undefined;
      const rawOccNote = occ.get('NOTE')?.value()?.toString() || '';
      const occNote = cleanRtf(rawOccNote) || undefined;
      if (occDateRaw || occNote) {
        const occPlaceFull = getVal(occ.get('PLAC')) || undefined;
        const occPlace = parsePlace(occPlaceFull)?.name || undefined;
        events.push({
          type: occName || 'Carrière',
          dateRaw: occDateRaw,
          place: occPlace,
          placeFull: occPlaceFull,
          lat: undefined,
          lon: undefined,
          note: occNote,
        });
      }
    }

    // Extract adoption note from EVEN with type containing "Adopt"
    let adoptionNote: string | undefined;
    if (isAdopted) {
      for (const evt of (indi.get('EVEN')?.arraySelect() || [])) {
        const types = getAllVals(evt.get('TYPE'));
        const type = (types[types.length - 1] || types[0] || '').toLowerCase();
        if (type.includes('adopt')) {
          const rawNote = evt.get('NOTE')?.value()?.toString() || '';
          const cleaned = cleanRtf(rawNote);
          if (cleaned) { adoptionNote = cleaned; break; }
        }
      }
    }

    // Notes: only top-level INDI NOTE tags (EVEN/GRAD/OCCU notes are in events)
    let notes = '';
    const addNote = (n: string) => { if (n) notes += (notes ? '\n\n' : '') + cleanRtf(n); };
    for (const n of (indi.get('NOTE')?.arraySelect() || [])) {
      addNote(n.value()?.toString() || '');
    }

    persons.set(id, {
      id, givenNames, surname, displayName, nickname,
      sex, birthDate, birthDateRaw, birthYear,
      birthPlace, birthPlaceFull, birthLat, birthLon,
      chrDateRaw, chrPlace,
      deathDate, deathDateRaw, deathYear,
      deathPlace, deathPlaceFull, deathLat, deathLon,
      burialDateRaw, burialPlace,
      occupation: occupations[0],
      occupations,
      nationality: natVal,
      isAdopted,
      adoptionNote,
      adoptiveParentIds: [],
      adoptedChildIds: [],
      events,
      notes: notes || undefined,
      marriedSurnames: [],
    });
  }

  // Parse families
  const fams = gedcom.getFamilyRecord().arraySelect();
  for (const fam of fams) {
    const famId = stripXref(fam.pointer()[0] as string | undefined);
    if (!famId) continue;

    const husbId = stripXref(getVal(fam.getHusband())) || undefined;
    const wifeId = stripXref(getVal(fam.getWife())) || undefined;

    mentions.push(...readAssociations(fam,'famille n° '+famId,[husbId,wifeId].filter((v):v is string=>!!v),true));
    const marriages = fam.get('MARR').arraySelect().filter(m=>getVal(m)!=='N').map(m=>{
      const placeRaw = getVal(m.get('PLAC'));
      const location = parsePlace(placeRaw);
      const place = location ? [location.name, location.county].filter(Boolean).join(', ') : undefined;
      return { dateRaw:getVal(m.get('DATE')), type:getVal(m.get('TYPE')), placeRaw, place };
    });
    const div = fam.get('DIV');
    const divorceDateRaw = getVal(div?.get('DATE')) || undefined;
    const divorceDate = normalizeDate(divorceDateRaw);

    // Keep dates paired with their own places. Multiple unclassified records
    // are not evidence that the first date is the wedding anniversary.
    const distinct = marriages.length>1;
    const knownSequence = isRemarriage(marriages,divorceDateRaw) || marriages.slice(1).every(m=>m.type==='Religious marriage');
    const main = knownSequence ? marriages[0] : undefined;
    const marriageDateRaw = main?.dateRaw;
    const marriageDate = normalizeDate(marriageDateRaw);
    const marriagePlace = main?.place;
    const other = fam.get('EVEN').arraySelect().find(event => getVal(event.get('TYPE')) === 'Autre union officielle');
    const union = {
      unionStatus: getVal(fam.get('_UST')),
      hasMarriage: marriages.length > 0,
      marriages: distinct ? marriages : undefined,
      hasDivorce: div.arraySelect().length > 0 && getVal(div) !== 'N',
      otherUnionDate: getVal(other?.get('DATE')),
      otherUnionPlace: getVal(other?.get('PLAC')),
    };
    const childrenIds: string[] = [];
    for (const childNode of (fam.getChild()?.arraySelect() || [])) {
      const childId = stripXref(getVal(childNode));
      if (childId) childrenIds.push(childId);
    }

    families.set(famId, {
      id: famId, husbandId: husbId, wifeId, childrenIds, ...union,
      marriageDate, marriageDateRaw, marriagePlace,
      divorceDate, divorceDateRaw,
    });

    // Build relationships
    if (husbId && wifeId) {
      const entry: SpouseRelEntry = { spouseId: wifeId, familyId: famId, ...union, marriageDate, marriageDateRaw, marriagePlace, divorceDate, divorceDateRaw };
      const h = spouseRelations.get(husbId) || [];
      h.push(entry);
      spouseRelations.set(husbId, h);

      const entry2: SpouseRelEntry = { spouseId: husbId, familyId: famId, ...union, marriageDate, marriageDateRaw, marriagePlace, divorceDate, divorceDateRaw };
      const w = spouseRelations.get(wifeId) || [];
      w.push(entry2);
      spouseRelations.set(wifeId, w);
    }

    for (const childId of childrenIds) {
      const parents = childToParents.get(childId) || [];
      if (husbId && !parents.includes(husbId)) parents.push(husbId);
      if (wifeId && !parents.includes(wifeId)) parents.push(wifeId);
      childToParents.set(childId, parents);

      for (const parentId of [husbId, wifeId].filter(Boolean) as string[]) {
        const children = parentToChildren.get(parentId) || [];
        if (!children.includes(childId)) children.push(childId);
        parentToChildren.set(parentId, children);
      }
    }
  }


  // Resolve adoptive parent links from adoption notes (e.g. "Adoption simple par Jean DUDOUYT")
  for (const person of persons.values()) {
    if (!person.isAdopted || !person.adoptionNote) continue;
    // Extract name(s) after "par " on the first line of the note
    const match = person.adoptionNote.match(/par\s+(.+?)(?:\n|$)/i);
    if (!match) continue;
    const adopterName = normalize(match[1].trim());
    // Find matching person: surname must match and first given name must appear in adopter string
    for (const candidate of persons.values()) {
      const candidateSurname = normalize(candidate.surname);
      const candidateFirst = normalize(candidate.givenNames.split(',')[0].trim());
      if (adopterName.includes(candidateSurname) && adopterName.includes(candidateFirst)) {
        if (!person.adoptiveParentIds.includes(candidate.id)) {
          person.adoptiveParentIds.push(candidate.id);
        }
        if (!candidate.adoptedChildIds.includes(person.id)) {
          candidate.adoptedChildIds.push(person.id);
        }
      }
    }
  }

  const s: GedcomStore = { mentions, persons, families, childToParents, parentToChildren, spouseRelations };

  // Apply geocached coordinates for places that lack MAP/LATI/LONG in GEDCOM
  const placeNames: string[] = [];
  for (const p of persons.values()) {
    if (p.birthPlaceFull && p.birthLat == null) {
      placeNames.push(p.birthPlaceFull);
      placeNames.push(shortenPlace(p.birthPlaceFull)); // fallback: city+country without street extras
    }
    if (p.deathPlaceFull && p.deathLat == null) {
      placeNames.push(p.deathPlaceFull);
      placeNames.push(shortenPlace(p.deathPlaceFull));
    }
    for (const evt of p.events) {
      if (evt.lat == null) {
        if (evt.placeFull) { placeNames.push(evt.placeFull); placeNames.push(shortenPlace(evt.placeFull)); }
        else if (evt.place) placeNames.push(evt.place);
      }
    }
  }
  const geoMap = applyGeoCache(placeNames);

  // Helper: look up coords by full key, fall back to shortened key
  const geoLookup = (placeFull: string) =>
    geoMap.get(placeFull) ?? geoMap.get(shortenPlace(placeFull)) ?? null;

  for (const p of persons.values()) {
    if (p.birthPlaceFull && p.birthLat == null) {
      const pt = geoLookup(p.birthPlaceFull);
      if (pt) { p.birthLat = pt.lat; p.birthLon = pt.lon; }
    }
    if (p.deathPlaceFull && p.deathLat == null) {
      const pt = geoLookup(p.deathPlaceFull);
      if (pt) { p.deathLat = pt.lat; p.deathLon = pt.lon; }
    }
    for (const evt of p.events) {
      if (evt.lat == null) {
        const key = evt.placeFull || evt.place;
        if (key) {
          const pt = evt.placeFull ? geoLookup(evt.placeFull) : geoMap.get(key) ?? null;
          if (pt) { evt.lat = pt.lat; evt.lon = pt.lon; }
        }
      }
    }
  }

  const rawCount = persons.size;

  // Apply manual overrides on top of GEDCOM data
  applyOverrides(s, overrides);

  const finalCount = s.persons.size;
  const dedupMsg = finalCount < rawCount ? ` (${rawCount - finalCount} doublons supprimés)` : '';
  console.log(`[GedcomStore] Loaded ${finalCount} persons, ${families.size} families${dedupMsg}`);
  return s;
}

export async function getStore(): Promise<GedcomStore> {
  const state = await loadOverrides('current-tree');
  const revision = state.revision ?? 0;
  if (revision !== storeRevision) { storePromise = null; storeRevision = revision; }
  if (storePromise && Date.now() - storeBuiltAt > STORE_TTL_MS) {
    storePromise = null;
    clearOverridesCache();
  }
  if (!storePromise) {
    storeBuiltAt = Date.now();
    storePromise = buildStore(state).catch(error => { storePromise = null; throw error; });
  }
  return storePromise;
}

function buildDisplayName(givenNames: string, surname: string): string {
  const given = givenNames.split(',').map(s => s.trim()).filter(Boolean).join(' ');
  return `${given} ${surname}`.trim();
}

function newPersonToRecord(np: NewPerson): PersonRecord {
  const displayName = buildDisplayName(np.givenNames, np.surname);
  return {
    id: np.id,
    givenNames: np.givenNames,
    surname: np.surname,
    displayName,
    nickname: np.nickname,
    sex: np.sex,
    birthDateRaw: np.birthDateRaw,
    birthDate: np.birthDateRaw ? normalizeDate(np.birthDateRaw) : undefined,
    birthYear: np.birthDateRaw ? extractYear(np.birthDateRaw) : undefined,
    birthPlace: np.birthPlace,
    birthPlaceFull: np.birthPlaceFull,
    deathDateRaw: np.deathDateRaw,
    deathDate: np.deathDateRaw ? normalizeDate(np.deathDateRaw) : undefined,
    deathYear: np.deathDateRaw ? extractYear(np.deathDateRaw) : undefined,
    deathPlace: np.deathPlace,
    deathPlaceFull: np.deathPlaceFull,
    burialDateRaw: np.burialDateRaw,
    burialPlace: np.burialPlace,
    chrDateRaw: np.chrDateRaw,
    chrPlace: np.chrPlace,
    occupation: np.occupation,
    occupations: np.occupation ? [np.occupation] : [],
    nationality: np.nationality,
    isAdopted: np.isAdopted || false,
    adoptiveParentIds: [],
    adoptedChildIds: [],
    events: [],
    notes: np.notes,
    marriedSurnames: [],
  };
}

function applyOverrides(s: GedcomStore, overrides: Overrides): void {

  // Apply edits to existing persons
  for (const [id, edit] of Object.entries(overrides.persons)) {
    const person = s.persons.get(id);
    if (!person) continue;
    if (edit.givenNames  !== undefined) person.givenNames  = edit.givenNames;
    if (edit.surname     !== undefined) person.surname     = edit.surname;
    if (edit.nickname    !== undefined) person.nickname    = edit.nickname;
    if (edit.sex         !== undefined) person.sex         = edit.sex;
    if (edit.birthDateRaw  !== undefined) { person.birthDateRaw  = edit.birthDateRaw; person.birthDate  = normalizeDate(edit.birthDateRaw); person.birthYear  = extractYear(edit.birthDateRaw); }
    if (edit.birthPlace  !== undefined) person.birthPlace  = edit.birthPlace;
    if (edit.birthPlaceFull !== undefined) person.birthPlaceFull = edit.birthPlaceFull;
    if (edit.birthLat !== undefined) person.birthLat = edit.birthLat ?? undefined;
    if (edit.birthLon !== undefined) person.birthLon = edit.birthLon ?? undefined;
    if (edit.deathDateRaw  !== undefined) { person.deathDateRaw  = edit.deathDateRaw; person.deathDate  = normalizeDate(edit.deathDateRaw); person.deathYear  = extractYear(edit.deathDateRaw); }
    if (edit.deathPlace  !== undefined) person.deathPlace  = edit.deathPlace;
    if (edit.deathPlaceFull !== undefined) person.deathPlaceFull = edit.deathPlaceFull;
    if (edit.deathLat !== undefined) person.deathLat = edit.deathLat ?? undefined;
    if (edit.deathLon !== undefined) person.deathLon = edit.deathLon ?? undefined;
    if (edit.burialDateRaw !== undefined) person.burialDateRaw   = edit.burialDateRaw;
    if (edit.burialPlace !== undefined) person.burialPlace       = edit.burialPlace;
    if (edit.chrDateRaw  !== undefined) person.chrDateRaw        = edit.chrDateRaw;
    if (edit.chrPlace    !== undefined) person.chrPlace          = edit.chrPlace;
    if (edit.occupation  !== undefined) { person.occupationEdited = true; person.occupation = edit.occupation; if (!person.occupations.includes(edit.occupation)) person.occupations = [edit.occupation, ...person.occupations]; }
    if (edit.nationality !== undefined) person.nationality       = edit.nationality;
    if (edit.isAdopted   !== undefined) person.isAdopted         = edit.isAdopted;
    if (edit.notes       !== undefined) person.notes             = edit.notes;
    if (edit.events      !== undefined) {
      const origEvents = person.events;
      // Track how many times each type has been matched to handle duplicates
      const typeMatchCount = new Map<string, number>();
      person.events = edit.events.map((e, idx) => {
        // Match by type+date first, then by type occurrence count, then by index
        const key = `${e.type}|${e.dateRaw ?? ''}`;
        const matchIdx = typeMatchCount.get(key) ?? 0;
        typeMatchCount.set(key, matchIdx + 1);
        const orig =
          origEvents.find((o, oi) => {
            if (o.type !== e.type) return false;
            if (e.dateRaw && o.dateRaw && e.dateRaw === o.dateRaw) return true;
            // Same type, no date match — pick by occurrence index
            const sameType = origEvents.filter(x => x.type === e.type);
            return sameType.indexOf(o) === matchIdx && origEvents.indexOf(o) === oi;
          }) ?? origEvents[idx];
        return {
          type: e.type, dateRaw: e.dateRaw, place: e.place, note: e.note,
          // Override-stored coords take priority; fall back to matched GEDCOM coords
          placeFull: e.place !== orig?.place ? undefined : orig?.placeFull,
          lat: e.lat ?? orig?.lat,
          lon: e.lon ?? orig?.lon,
        };
      });
    }
    if (edit.photoUrl    !== undefined) person.photoUrl    = edit.photoUrl;
    // Recompute displayName
    person.displayName = buildDisplayName(person.givenNames, person.surname);
  }

  // Add new persons and wire up relationships
  for (const np of overrides.newPersons) {
    const record = newPersonToRecord(np);
    s.persons.set(np.id, record);

    // Collect all relations (support both legacy single + new array)
    const allRelations: Array<{ relType: string; relPersonId: string }> = [];
    if (np.relations?.length) {
      allRelations.push(...np.relations);
    } else if (np.relType && np.relPersonId) {
      allRelations.push({ relType: np.relType, relPersonId: np.relPersonId });
    }

    const fakeFamily = `FAM-custom-${np.id}`;
    const addSpouse = (personId: string, spouseId: string) => {
      const rels = s.spouseRelations.get(personId) || [];
      if (!rels.find(r => r.spouseId === spouseId)) {
        rels.push({ spouseId, familyId: fakeFamily });
      }
      s.spouseRelations.set(personId, rels);
    };

    for (const { relType, relPersonId } of allRelations) {
      if (relType === 'child') {
        const parents = s.childToParents.get(np.id) || [];
        if (!parents.includes(relPersonId)) parents.push(relPersonId);
        s.childToParents.set(np.id, parents);
        const children = s.parentToChildren.get(relPersonId) || [];
        if (!children.includes(np.id)) children.push(np.id);
        s.parentToChildren.set(relPersonId, children);
      } else if (relType === 'parent') {
        const parents = s.childToParents.get(relPersonId) || [];
        if (!parents.includes(np.id)) parents.push(np.id);
        s.childToParents.set(relPersonId, parents);
        const children = s.parentToChildren.get(np.id) || [];
        if (!children.includes(relPersonId)) children.push(relPersonId);
        s.parentToChildren.set(np.id, children);
      } else if (relType === 'spouse') {
        addSpouse(np.id, relPersonId);
        addSpouse(relPersonId, np.id);
      }
    }
  }

  // A validated parent link does not imply a marriage. Keep both directions
  // and a GEDCOM family record, without extending the link to any siblings.
  for (const {child,parent} of overrides.parentLinks ?? []) {
    const person = s.persons.get(parent);
    if (!person || !s.persons.has(child) || child===parent) continue;
    const parents = s.childToParents.get(child) ?? [];
    if (!parents.includes(parent)) parents.push(parent);
    s.childToParents.set(child,parents);
    const children = s.parentToChildren.get(parent) ?? [];
    if (!children.includes(child)) children.push(child);
    s.parentToChildren.set(parent,children);
    const slot = person.sex==='F' ? 'wifeId' : 'husbandId';
    const family = [...s.families.values()].find(f=>f.childrenIds.length===1 && f.childrenIds[0]===child && !f[slot]);
    if (family) family[slot]=parent;
    else {
      const id = 'F-validation-'+child+'-'+parent;
      s.families.set(id,{id,childrenIds:[child],[slot]:parent});
    }
  }

  // ─── Handle merges (redirect deleteId's relations to keepId) ───────────────
  // IDs in overrides may have leading/trailing @ (GEDCOM format) — normalize them
  const cleanId = (id: string) => id.replace(/@/g, '');

  // A person merged into someone who was later merged elsewhere (A→B, B→C) must
  // end up on C whatever the order of the entries, so follow the chain.
  const mergeTarget = new Map(Object.entries(overrides.mergedPersons || {}).map(([from, to]) => [cleanId(from), cleanId(to)]));
  const finalKeeper = (id: string) => {
    const seen = new Set<string>();
    while (mergeTarget.has(id) && !seen.has(id)) { seen.add(id); id = mergeTarget.get(id)!; }
    return id;
  };

  for (const rawDeleteId of Object.keys(overrides.mergedPersons || {})) {
    const deleteId = cleanId(rawDeleteId);
    const keepId   = finalKeeper(deleteId);
    if (keepId === deleteId || !s.persons.has(keepId)) continue;

    // Derive secondary occupations from the original records at each load.
    // This also repairs earlier merges and is reversible with the merge.
    const keptPerson = s.persons.get(keepId)!;
    const absorbed = s.persons.get(deleteId);
    if (absorbed?.occupations.length) {
      keptPerson.occupations = [...new Set([keptPerson.occupation, ...keptPerson.occupations,
        ...absorbed.occupations].filter((v): v is string => !!v?.trim()))];
      keptPerson.occupation ||= keptPerson.occupations[0];
    }

    // Transfer children of deleteId → keepId
    const delChildren = s.parentToChildren.get(deleteId) || [];
    const keepChildren = s.parentToChildren.get(keepId) || [];
    for (const childId of delChildren) {
      if (!keepChildren.includes(childId)) keepChildren.push(childId);
      const childParents = s.childToParents.get(childId) || [];
      const idx = childParents.indexOf(deleteId);
      if (idx !== -1) childParents[idx] = keepId;
      else if (!childParents.includes(keepId)) childParents.push(keepId);
      s.childToParents.set(childId, [...new Set(childParents)]);
    }
    s.parentToChildren.set(keepId, keepChildren);
    s.parentToChildren.delete(deleteId);

    // Transfer parents of deleteId → keepId
    const delParents = s.childToParents.get(deleteId) || [];
    const keepParents = s.childToParents.get(keepId) || [];
    for (const parentId of delParents) {
      if (!keepParents.includes(parentId)) keepParents.push(parentId);
      const parentChildren = s.parentToChildren.get(parentId) || [];
      const idx = parentChildren.indexOf(deleteId);
      if (idx !== -1) parentChildren[idx] = keepId;
      else if (!parentChildren.includes(keepId)) parentChildren.push(keepId);
      s.parentToChildren.set(parentId, [...new Set(parentChildren)]);
    }
    s.childToParents.set(keepId, keepParents);
    s.childToParents.delete(deleteId);

    // Transfer spouses of deleteId → keepId
    const delSpouses = s.spouseRelations.get(deleteId) || [];
    const keepSpouses = s.spouseRelations.get(keepId) || [];
    for (const rel of delSpouses) {
      if (!keepSpouses.find(r => r.spouseId === rel.spouseId)) {
        keepSpouses.push({ ...rel });
      }
      const spouseRels = s.spouseRelations.get(rel.spouseId) || [];
      for (const sr of spouseRels) {
        if (sr.spouseId === deleteId) sr.spouseId = keepId;
      }
      s.spouseRelations.set(rel.spouseId, spouseRels);
    }
    s.spouseRelations.set(keepId, keepSpouses);
    s.spouseRelations.delete(deleteId);

    s.persons.delete(deleteId);
  }

  // ─── Handle deletions ──────────────────────────────────────────────────────
  for (const rawDeleteId of (overrides.deletedPersonIds || [])) {
    const deleteId = cleanId(rawDeleteId);
    if (overrides.mergedPersons?.[rawDeleteId] || overrides.mergedPersons?.[deleteId]) continue; // already handled above
    // Remove from relation maps
    for (const parentId of (s.childToParents.get(deleteId) || [])) {
      const ch = s.parentToChildren.get(parentId) || [];
      s.parentToChildren.set(parentId, ch.filter(c => c !== deleteId));
    }
    for (const childId of (s.parentToChildren.get(deleteId) || [])) {
      const pa = s.childToParents.get(childId) || [];
      s.childToParents.set(childId, pa.filter(p => p !== deleteId));
    }
    for (const rel of (s.spouseRelations.get(deleteId) || [])) {
      const sr = s.spouseRelations.get(rel.spouseId) || [];
      s.spouseRelations.set(rel.spouseId, sr.filter(r => r.spouseId !== deleteId));
    }
    s.childToParents.delete(deleteId);
    s.parentToChildren.delete(deleteId);
    s.spouseRelations.delete(deleteId);
    s.persons.delete(deleteId);
  }

  // ─── Family records follow merges and deletions ────────────────────────────
  // Without this, the GEDCOM export and the network graph still point at
  // persons that no longer exist.
  const survivor = (id: string) => {
    const keeper = finalKeeper(id);
    return s.persons.has(keeper) ? keeper : undefined;
  };
  s.mentions=resolveMentions(s.mentions ?? [],survivor);
  for (const family of s.families.values()) {
    family.husbandId = family.husbandId ? survivor(family.husbandId) : undefined;
    family.wifeId = family.wifeId ? survivor(family.wifeId) : undefined;
    family.childrenIds = [...new Set(family.childrenIds.map(survivor).filter((id): id is string => !!id))];
  }

  // A parent link judged wrong (often brought in by a merge) is detached once
  // merges are settled, between the records that survive.
  for (const link of overrides.removedParentLinks ?? []) {
    const child = survivor(cleanId(link.child)), parent = survivor(cleanId(link.parent));
    if (!child || !parent) continue;
    if (s.childToParents.has(child)) s.childToParents.set(child, s.childToParents.get(child)!.filter(id => id !== parent));
    if (s.parentToChildren.has(parent)) s.parentToChildren.set(parent, s.parentToChildren.get(parent)!.filter(id => id !== child));
    for (const family of s.families.values()) {
      if (family.husbandId === parent || family.wifeId === parent) family.childrenIds = family.childrenIds.filter(id => id !== child);
    }
  }

  // A validated exclusion applies only to the same original family and dates.
  for (const decision of overrides.excludedMarriages ?? []) {
    const f = s.families.get(decision.familyId);
    if (!f?.marriages || f.husbandId!==decision.husband || f.wifeId!==decision.wife ||
        JSON.stringify(f.marriages.map(m=>[m.dateRaw,m.placeRaw]))!==decision.signature) continue;
    const remaining = f.marriages.filter(m=>m.dateRaw!==decision.date);
    if (remaining.length!==1) continue;
    f.marriages = undefined;
    f.marriageDateRaw = remaining[0].dateRaw;
    f.marriageDate = normalizeDate(f.marriageDateRaw);
    f.marriagePlace = remaining[0].place;
  }

  // A single ceremony can have a contract on a different day. Keep the original GEDCOM intact.
  for (const change of overrides.marriageCorrections ?? []) {
    const f=s.families.get(change.familyId);
    if (!f?.hasMarriage || f.marriages || f.husbandId!==change.husband || f.wifeId!==change.wife ||
        f.marriageDateRaw!==change.from || f.marriagePlace!==change.place) continue;
    f.marriageDateRaw=change.to;
    f.marriageDate=normalizeDate(change.to);
  }

  // The same family supplies both spouses' facts and the GEDCOM export.
  // Never create a marriage from two parents linked by a validation.
  for (const records of reconcileFamilies(s.families)) {
    const f = records[0];
    const a = f.husbandId!, b = f.wifeId!;
    const alternatives = records.length > 1 ? records.map(({marriages, marriageDateRaw, marriagePlace, divorceDateRaw, unionStatus, hasMarriage, hasDivorce, otherUnionDate}) =>
      ({marriages, marriageDateRaw, marriagePlace, divorceDateRaw, unionStatus, hasMarriage, hasDivorce, otherUnionDate})) : undefined;
    for (const [id, partner] of [[a,b],[b,a]]) {
      for (const rel of s.spouseRelations.get(id) ?? []) {
        if (rel.spouseId !== partner) continue;
        rel.familyId = f.id;
        rel.alternatives = alternatives;
        rel.marriages = alternatives ? undefined : f.marriages;
        rel.unionStatus = records.every(r=>r.unionStatus===f.unionStatus) ? f.unionStatus : undefined;
        rel.hasMarriage = records.every(r=>r.hasMarriage);
        rel.hasDivorce = records.every(r=>r.hasDivorce);
        rel.otherUnionDate = records.every(r=>r.otherUnionDate===f.otherUnionDate) ? f.otherUnionDate : undefined;
        // Don't expose a disputed date as established to timelines and searches.
        for (const key of ['marriageDateRaw','marriageDate','marriagePlace','divorceDateRaw','divorceDate'] as const) {
          rel[key] = records.every(record=>record[key]===f[key]) ? f[key] : undefined;
        }
      }
    }
  }

  // ─── Deduplicate relation lists ──────────────────────────────────────────
  // A cascading merge (A absorbs B, then B's co-parent/spouse/child is itself
  // merged into C later) redirects an id to C in one place while another id
  // already pointing at C survives untouched — each step is locally correct,
  // but the two together leave literal duplicate ids in the array.
  for (const [id, parents] of s.childToParents) {
    if (new Set(parents).size !== parents.length) s.childToParents.set(id, [...new Set(parents)]);
  }
  for (const [id, children] of s.parentToChildren) {
    if (new Set(children).size !== children.length) s.parentToChildren.set(id, [...new Set(children)]);
  }
  for (const [id, rels] of s.spouseRelations) {
    const seen = new Set<string>();
    const deduped = rels.filter(r => (seen.has(r.spouseId) ? false : (seen.add(r.spouseId), true)));
    if (deduped.length !== rels.length) s.spouseRelations.set(id, deduped);
  }
}

/** Call after saving overrides to force store re-initialization on next request */
export function clearStore(): void {
  storePromise = null;
  clearOverridesCache();
}

const LIVING_MAX_AGE = 100;

/** Heuristic used to avoid surfacing exact birthdates for people who are likely still alive. */
export function isPresumedAlive(p: PersonRecord | undefined, currentYear = new Date().getFullYear()): boolean {
  if (!p) return false;
  if (p.deathDateRaw || p.deathDate || p.deathYear) return false;
  const birthYear = p.birthYear ? parseInt(p.birthYear) : NaN;
  return !isNaN(birthYear) && currentYear - birthYear < LIVING_MAX_AGE;
}

export async function getDefaultPersonId(): Promise<string> {
  const s = await getStore();
  const norm = (v: string) => v.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  // Prefer Léa DUDOUYT MAUDET by name match
  for (const p of s.persons.values()) {
    const firstGiven = norm(p.givenNames ?? '').split(/[\s,]+/)[0];
    const sur = norm(p.surname ?? '');
    if (firstGiven === 'lea' && sur.includes('dudouyt')) {
      return p.id;
    }
  }
  // Fallback: earliest-born DUDOUYT
  let earliest: { id: string; year: number } | null = null;
  for (const p of s.persons.values()) {
    const year = p.birthYear ? parseInt(p.birthYear) : null;
    if (!year) continue;
    if (p.surname?.toUpperCase().includes('DUDOUYT') && (!earliest || year < earliest.year)) {
      earliest = { id: p.id, year };
    }
  }
  return earliest?.id ?? (s.persons.keys().next().value as string) ?? '';
}

export async function getPerson(id: string): Promise<PersonRecord | undefined> {
  return (await getStore()).persons.get(id);
}

export async function getAllPersons(): Promise<PersonRecord[]> {
  return Array.from((await getStore()).persons.values());
}

export async function getDuplicateKinships() {
  const s = await getStore();
  return Object.fromEntries(Array.from(s.persons.keys(), id => [id, {
    parents: [...(s.childToParents.get(id) ?? [])],
    children: [...(s.parentToChildren.get(id) ?? [])],
    spouses: (s.spouseRelations.get(id) ?? []).map(rel => rel.spouseId),
  }]));
}

export async function getParents(id: string): Promise<PersonRecord[]> {
  const s = await getStore();
  return (s.childToParents.get(id) || [])
    .map(pid => s.persons.get(pid))
    .filter(Boolean) as PersonRecord[];
}

export async function getChildren(id: string): Promise<PersonRecord[]> {
  const s = await getStore();
  return (s.parentToChildren.get(id) || [])
    .map(cid => s.persons.get(cid))
    .filter(Boolean) as PersonRecord[];
}

export async function getSpouses(id: string) {
  const s = await getStore();
  return (s.spouseRelations.get(id) || []).map(rel => ({
    person: s.persons.get(rel.spouseId),
    familyId: rel.familyId,
    alternatives: rel.alternatives,
    marriages: rel.marriages,
    kind: unionKind(rel, unionReference(rel.familyId, id, rel.spouseId)?.tentative),
    reference: unionReference(rel.familyId, id, rel.spouseId),
    unionStatus: rel.unionStatus,
    otherUnionDate: rel.otherUnionDate,
    marriageDate: rel.marriageDate,
    marriageDateRaw: rel.marriageDateRaw,
    marriagePlace: rel.marriagePlace,
    divorceDate: rel.divorceDate,
    divorceDateRaw: rel.divorceDateRaw,
  })).filter(s => s.person);
}

export async function getSiblings(id: string): Promise<PersonRecord[]> {
  const s = await getStore();
  const parents = s.childToParents.get(id) || [];
  const siblingSet = new Set<string>();
  for (const parentId of parents) {
    for (const childId of (s.parentToChildren.get(parentId) || [])) {
      if (childId !== id) siblingSet.add(childId);
    }
  }
  return Array.from(siblingSet)
    .map(sid => s.persons.get(sid))
    .filter(Boolean) as PersonRecord[];
}

// GEDCOM occupations are not necessarily in chronological order. Keep a family
// edit authoritative, and never turn a missing date into a fabricated year.
export function lastOccupation(p: Pick<PersonRecord, 'occupation'|'occupations'|'events'|'occupationEdited'>): string | undefined {
  const clean = (v?:string) => v?.trim().replace(/\s+Ñ\s+/g,' · ').split(/\s+puis\s+/i).at(-1)?.trim() || undefined;
  if (p.occupationEdited) return clean(p.occupation);
  let latest = '', job: string | undefined;
  for (const e of p.events) {
    if (!e.dateRaw || !p.occupations.includes(e.type) || !clean(e.type)) continue;
    const end = e.dateRaw.split(/\s+(?:TO|AND)\s+/i).at(-1);
    const date = normalizeDate(end) || normalizeDate(e.dateRaw);
    if (date && date >= latest) { latest = date; job = e.type; }
  }
  return clean(job) || p.occupations.map(clean).filter(Boolean).at(-1) || clean(p.occupation);
}

export async function getTreeCentered(rootId: string, generations = 2): Promise<TreeData> {
  const s = await getStore();
  const depth = Math.min(Math.max(Math.round(generations) || 2, 1), 8);
  const nodeIds = new Set<string>();
  function collectLine(relations: Map<string, string[]>) {
    const ids = new Set([rootId]);
    let frontier = [rootId];
    for (let generation = 0; generation < depth && frontier.length; generation++) {
      const next: string[] = [];
      for (const id of frontier) {
        for (const relative of relations.get(id) ?? []) {
          if (ids.has(relative)) continue;
          ids.add(relative);
          next.push(relative);
        }
      }
      frontier = next;
    }
    return ids;
  }

  const directLineIds = collectLine(s.childToParents);
  const descendantIds = collectLine(s.parentToChildren);
  for (const id of [...directLineIds, ...descendantIds]) nodeIds.add(id);

  for (const id of directLineIds) {
    // A spouse can be known even when the child's other parent is unrecorded.
    for (const rel of (s.spouseRelations.get(id) || [])) nodeIds.add(rel.spouseId);
    if (id !== rootId) {
      const directLineChildren = (s.parentToChildren.get(id) || []).filter(cid => directLineIds.has(cid));
      for (const child of directLineChildren) {
        for (const coParentId of (s.childToParents.get(child) || [])) {
          if (coParentId !== id) nodeIds.add(coParentId);
        }
      }
    }
  }

  // Add siblings of root person (other children of root's parents)
  for (const parentId of (s.childToParents.get(rootId) || [])) {
    for (const siblingId of (s.parentToChildren.get(parentId) || [])) {
      if (siblingId !== rootId) nodeIds.add(siblingId);
    }
  }

  for (const id of descendantIds) {
    if (id === rootId) continue;
    for (const rel of (s.spouseRelations.get(id) || [])) nodeIds.add(rel.spouseId);
  }

  // Expand nodeIds to include adoptive parents of anyone already in the tree,
  // and adopted children of the root + descendants only (not ancestors).
  for (const id of [...nodeIds]) {
    const p = s.persons.get(id);
    if (!p) continue;
    for (const pid of p.adoptiveParentIds) nodeIds.add(pid);
    if (id === rootId || descendantIds.has(id)) {
      for (const cid of p.adoptedChildIds) nodeIds.add(cid);
    }
  }

  const nodes: TreeNode[] = Array.from(nodeIds)
    .map(id => s.persons.get(id))
    .filter((p): p is PersonRecord => Boolean(p))
    .map(p => ({
      id: p.id,
      displayName: p.displayName,
      sex: p.sex,
      birthYear: p.birthYear,
      deathYear: p.deathYear,
      occupation: lastOccupation(p),
      photoUrl: p.photoUrl,
      isAdopted: p.isAdopted,
    }));

  const links: TreeLink[] = [];
  const linkSet = new Set<string>();

  const addLink = (source: string, target: string, type: TreeLink['type'], union?: TreeLink['union']) => {
    const key = `${source}-${target}-${type}`;
    const rkey = `${target}-${source}-${type}`;
    if (!linkSet.has(key) && !linkSet.has(rkey)) {
      linkSet.add(key);
      links.push(union ? { source, target, type, union } : { source, target, type });
    }
  };

  for (const id of nodeIds) {
    for (const parentId of (s.childToParents.get(id) || [])) {
      if (nodeIds.has(parentId)) addLink(parentId, id, 'parent');
    }
    for (const rel of (s.spouseRelations.get(id) || [])) {
      if (nodeIds.has(rel.spouseId)) addLink(id, rel.spouseId, 'spouse', unionKind(rel, unionReference(rel.familyId, id, rel.spouseId)?.tentative));
    }
    const person = s.persons.get(id);
    if (person) {
      for (const adoptiveParentId of person.adoptiveParentIds) {
        if (nodeIds.has(adoptiveParentId)) addLink(adoptiveParentId, id, 'adoption');
      }
    }
  }

  return { rootId, nodes, links };
}

export interface RelationStep {
  personId: string;
  displayName: string;
  relation: string; // how we got here from previous step
}

export async function findRelationshipPath(fromId: string, toId: string): Promise<RelationStep[] | null> {
  const s = await getStore();
  if (fromId === toId) return [];

  // BFS
  const queue: Array<{ id: string; path: RelationStep[] }> = [
    { id: fromId, path: [{ personId: fromId, displayName: s.persons.get(fromId)?.displayName ?? fromId, relation: 'départ' }] }
  ];
  const visited = new Set<string>([fromId]);

  while (queue.length > 0) {
    const { id, path } = queue.shift()!;

    const neighbors: Array<{ id: string; relation: string }> = [];

    // Parents
    for (const pid of (s.childToParents.get(id) || [])) {
      neighbors.push({ id: pid, relation: 'parent' });
    }
    // Children
    for (const cid of (s.parentToChildren.get(id) || [])) {
      neighbors.push({ id: cid, relation: 'enfant' });
    }
    // Spouses
    for (const rel of (s.spouseRelations.get(id) || [])) {
      neighbors.push({ id: rel.spouseId, relation: 'conjoint' });
    }

    for (const { id: nid, relation } of neighbors) {
      if (visited.has(nid)) continue;
      visited.add(nid);
      const p = s.persons.get(nid);
      if (!p) continue;
      const newPath = [...path, { personId: nid, displayName: p.displayName, relation }];
      if (nid === toId) return newPath;
      queue.push({ id: nid, path: newPath });
    }
  }
  return null; // no path found
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = i;
    for (let j = 1; j <= n; j++) {
      const val = a[i - 1] === b[j - 1] ? dp[j - 1] : Math.min(dp[j - 1], dp[j], prev) + 1;
      dp[j - 1] = prev;
      prev = val;
    }
    dp[n] = prev;
  }
  return dp[n];
}

function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

/**
 * Coarse phonetic key for French names — collapses a handful of well-known
 * transcription variants (silent "h", y/i, doubled consonants, one trailing
 * silent consonant) so e.g. "Mathieu"/"Matieu" or "Dudouyt"/"Dudouit" collapse
 * to the same key. Only used as a last-resort search tier: it's coarse enough
 * that two unrelated names can collide, which is acceptable for a low-ranked
 * fallback but not for an exact match.
 */
function frenchPhoneticKey(s: string): string {
  let key = normalize(s).replace(/[^a-z]/g, '');
  key = key.replace(/th/g, 't').replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/y/g, 'i');
  key = key.replace(/(.)\1+/g, '$1');
  if (key.length > 3) key = key.replace(/[dtspz]$/, '');
  return key;
}

export async function searchPersons(query: string, limit = 20): Promise<PersonRecord[]> {
  const q = normalize(query.trim());
  if (!q) return [];
  const results: Array<{ person: PersonRecord; score: number }> = [];

  for (const p of (await getStore()).persons.values()) {
    let score = 0;
    const name = normalize(p.displayName);
    const surname = normalize(p.surname);
    const given = normalize(p.givenNames);

    if (surname.startsWith(q)) score = 10;
    else if (name.startsWith(q)) score = 8;
    else if (surname.includes(q)) score = 6;
    else if (name.includes(q)) score = 5;
    else if (p.birthPlaceFull && normalize(p.birthPlaceFull).includes(q)) score = 3;
    else if (p.occupations.some(occupation => normalize(occupation).includes(q))) score = 3;
    else {
      // Multi-word query: all tokens must appear somewhere in the full name
      const tokens = q.split(/\s+/).filter(Boolean);
      if (tokens.length > 1 && tokens.every(t => name.includes(t))) {
        score = 7;
      } else {
        // Fuzzy: try Levenshtein on surname and given name tokens
        const surnameDist = levenshtein(q, surname.substring(0, q.length + 2));
        const givenDist = levenshtein(q, given.substring(0, q.length + 2));
        const minDist = Math.min(surnameDist, givenDist);
        const tolerance = q.length <= 3 ? 0 : q.length <= 5 ? 1 : 2;
        if (minDist <= tolerance) score = Math.max(1, 3 - minDist);
        else {
          // Last resort: same French phonetic key (e.g. "Dudouit" ~ "Dudouyt")
          const qKey = frenchPhoneticKey(q);
          if (qKey.length >= 3 && (frenchPhoneticKey(surname) === qKey || frenchPhoneticKey(given) === qKey)) score = 2;
          else continue;
        }
      }
    }

    results.push({ person: p, score });
  }

  return results
    .sort((a, b) => b.score - a.score || a.person.surname.localeCompare(b.person.surname))
    .slice(0, limit)
    .map(r => r.person);
}
