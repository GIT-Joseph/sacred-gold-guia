import itemsData from '../data/items.json';
import itemsRomData from '../data/items_rom.json';
import locationsData from '../data/locations.json';
import eventsData from '../data/events.json';
import movesRomData from '../data/moves_rom.json';
import pokemonData from '../data/pokemon_changes.json';
import romDetailsData from '../data/pokemon_rom_details.json';
import trainersData from '../data/trainers_levelcaps.json';
import baseStatsData from '../data/pokemon_base_stats_gen4.json';
import tutorsRomData from '../data/tutors_rom.json';
import pokemonFormsData from '../data/pokemon_forms_rom.json';
import { RomMoveInfo } from './pokemonMoves';
import { MoveTutorInfo, PokemonFormRom } from '../types/pokemon';

export type ItemTabType = 'tms' | 'evolution' | 'stones' | 'key' | 'fossils' | 'shops' | 'catalog';

export interface WikiItemTarget {
  id: string;
  name: string;
  tab: ItemTabType;
  url: string;
  image?: string;
  location?: string;
  category: string;
}

export interface WikiLocationTarget {
  id: string;
  name: string;
  region: string;
  url: string;
}

export interface WikiEntityMatch {
  term: string;
  kind: 'item' | 'location' | 'pokemon';
  url: string;
  title: string;
}

// ---------------------------------------------------------------------------
// 1. ITEM REGISTRY (Items, Stones, Key Items, Fossils, Modified TMs)
// ---------------------------------------------------------------------------

const itemRegistryByNormalizedName = new Map<string, WikiItemTarget>();
const itemRegistryById = new Map<string, WikiItemTarget>();
const tmByCodeOrMove = new Map<string, WikiItemTarget>();

function normKey(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function registerItem(raw: any, tab: ItemTabType, aliases: string[] = []) {
  const url = `/items?tab=${tab}&item=${encodeURIComponent(raw.id)}`;
  const target: WikiItemTarget = {
    id: raw.id,
    name: raw.name,
    tab,
    url,
    image: raw.image,
    location: raw.location,
    category: raw.category,
  };
  itemRegistryById.set(raw.id, target);
  itemRegistryByNormalizedName.set(normKey(raw.name), target);
  aliases.forEach((al) => {
    itemRegistryByNormalizedName.set(normKey(al), target);
  });
}

(itemsData.tms as any[]).forEach((tm) => {
  const url = `/items?tab=tms&item=${encodeURIComponent(tm.id)}`;
  const target: WikiItemTarget = {
    id: tm.id,
    name: tm.name,
    tab: 'tms',
    url,
    image: tm.image,
    location: tm.location,
    category: tm.category,
  };
  itemRegistryById.set(tm.id, target);
  tmByCodeOrMove.set(normKey(tm.code), target);
  tmByCodeOrMove.set(normKey(tm.move), target);
});

const EVO_ALIASES: Record<string, string[]> = {
  'escama-marina': ['Escama Mar.', 'Escama Mar'],
  'diente-marino': ['Diente Mar.', 'Diente Mar'],
  'revestimiento-met-lico': ['Rev. Metálico', 'Rev. Metalico', 'Revestimiento Metálico', 'Metal Coat'],
  'mineral-forestal': ['Min. Forestal'],
  'mineral-helado': ['Min. Helado'],
  'mineral-voltaico': ['Min. Voltaico'],
  'comillagudo': ['Colmillagudo', 'Comillagudo'],
  'orbe-uni-n': ['Orbe Unión', 'Orbe Union'],
  'piedra-alba': ['Piedra Alba (Macho)', 'Piedra Alba (Hembra)', 'Piedra Alba (solo Macho)', 'Piedra Alba (solo Hembra)'],
  'piedra-d-a': ['Piedra Día', 'Piedra Dia'],
  'orbe-ocaso': ['Orbe Ocaso'],
  'orbe-albor': ['Orbe Albor'],
};

(itemsData.evolutionItems as any[]).forEach((it) => {
  registerItem(it, 'evolution', EVO_ALIASES[it.id] || []);
});

(itemsData.evolutionStones as any[]).forEach((st) => {
  registerItem(st, 'stones', EVO_ALIASES[st.id] || []);
});

(itemsData.keyItems as any[]).forEach((it) => {
  registerItem(it, 'key');
});

(itemsData.fossils as any[]).forEach((f) => {
  registerItem(f, 'fossils', [
    'Fósil Hélix',
    'Fósil Domo',
    'Fósil Raíz',
    'Fósil Garra',
    'Fósil Cráneo',
    'Fósil Coraza',
    'Ámbar Viejo',
    'Fósiles',
  ]);
});

(itemsData.otherItems as any[]).forEach((it) => {
  const aliases = it.id === 'hueso-grueso-bolaluminosa-etc'
    ? ['Hueso Grueso', 'Bolaluminosa', 'Palo']
    : [];
  registerItem(it, 'fossils', aliases);
});

// Fallback registration for all 490 real ROM items in Catálogo ROM
((itemsRomData as any).items as any[]).forEach((it) => {
  const romSlug = `rom-${it.id}`;
  const url = `/items?tab=catalog&item=${encodeURIComponent(romSlug)}`;
  const target: WikiItemTarget = {
    id: romSlug,
    name: it.nameEs,
    tab: 'catalog',
    url,
    location: it.buyPrice > 0 ? `Precio tienda: ${it.buyPrice}₽` : it.descriptionEs,
    category: it.category,
  };
  itemRegistryById.set(romSlug, target);
  const k = normKey(it.nameEs);
  if (!itemRegistryByNormalizedName.has(k)) {
    itemRegistryByNormalizedName.set(k, target);
  }
});

export function resolveItemLink(nameOrCode: string | undefined | null): WikiItemTarget | null {
  if (!nameOrCode) return null;
  const k = normKey(nameOrCode);
  return itemRegistryById.get(nameOrCode)
    || itemRegistryByNormalizedName.get(k)
    || tmByCodeOrMove.get(k)
    || null;
}

export function resolveTmLink(codeOrMoveName: string): WikiItemTarget | null {
  if (!codeOrMoveName) return null;
  return tmByCodeOrMove.get(normKey(codeOrMoveName)) || null;
}

// ---------------------------------------------------------------------------
// 2. EVOLUTION METHOD LINKING
// ---------------------------------------------------------------------------

export interface EvolutionLinkResolution {
  kind: 'item' | 'move' | 'pokemon' | 'none';
  item?: WikiItemTarget;
  move?: RomMoveInfo;
  pokemon?: { dexNumber: number; name: string };
}

const KNOWN_EVO_MOVES = ['Poder Pasado', 'Doble Golpe', 'Desenrollar', 'Rodar', 'Mimético'];

export function resolveEvolutionMethod(methodLabel: string): EvolutionLinkResolution {
  if (!methodLabel) return { kind: 'none' };
  const n = normKey(methodLabel);

  // 1. Check all registered items (longest match first)
  const itemCandidates = Array.from(itemRegistryByNormalizedName.entries())
    .sort((a, b) => b[0].length - a[0].length);
  for (const [aliasNorm, target] of itemCandidates) {
    if (aliasNorm.length >= 4 && n.includes(aliasNorm)) {
      return { kind: 'item', item: target };
    }
  }

  // 2. Check known evolution moves (e.g. Poder Pasado, Doble Golpe, Desenrollar, Mimético)
  for (const mvName of KNOWN_EVO_MOVES) {
    if (n.includes(normKey(mvName))) {
      const lookupName = mvName === 'Rodar' ? 'Desenrollar' : mvName;
      const mv = findRomMoveByName(lookupName);
      if (mv) return { kind: 'move', move: mv };
    }
  }

  // 3. Check specific Pokémon mention (e.g. Mantyke -> "con Remoraid" / "con Voltorb en el equipo")
  for (const pk of pokemonData as any[]) {
    const pkNorm = normKey(pk.name);
    if (pkNorm.length >= 4 && new RegExp(`\\b${pkNorm}\\b`).test(n)) {
      return { kind: 'pokemon', pokemon: { dexNumber: pk.dexNumber, name: pk.name } };
    }
  }

  return { kind: 'none' };
}

// ---------------------------------------------------------------------------
// 3. MOVE LOOKUPS (for MoveDetailModal)
// ---------------------------------------------------------------------------

export interface MoveDetailBundle {
  move: RomMoveInfo;
  tmCode: string | null;
  tmItemTarget: WikiItemTarget | null;
  tutorInfo: MoveTutorInfo | null;
  levelUpLearners: { dexNumber: number; name: string; level: number }[];
  tmLearners: { dexNumber: number; name: string }[];
  tutorLearners: { dexNumber: number; name: string; formId?: string; formLabel?: string }[];
  bossUsers: { trainerId: string; trainerName: string; role: string; pokemonName: string; pokemonDex: number }[];
}

const movesMap = (movesRomData as any).moves as Record<string, RomMoveInfo>;
const tmsList = (movesRomData as any).tms as { code: string; moveId: number }[];
const tutorsList = (tutorsRomData as { tutors: MoveTutorInfo[] }).tutors;
const formsList = pokemonFormsData as PokemonFormRom[];

export function findRomMoveByName(name: string): RomMoveInfo | null {
  if (!name) return null;
  const k = normKey(name);
  for (const mv of Object.values(movesMap)) {
    if (normKey(mv.nameEs) === k || normKey(mv.nameEn) === k) {
      return mv;
    }
  }
  return null;
}

export function getMoveBundle(moveIdOrName: number | string): MoveDetailBundle | null {
  let mv: RomMoveInfo | null = null;
  if (typeof moveIdOrName === 'number') {
    mv = movesMap[String(moveIdOrName)] || null;
  } else if (/^\d+$/.test(moveIdOrName.trim())) {
    mv = movesMap[moveIdOrName.trim()] || null;
  } else {
    mv = findRomMoveByName(moveIdOrName);
  }
  if (!mv) return null;

  // TM/HM index (1-based inside romDetails.tms)
  const tmIdx = tmsList.findIndex((t) => t.moveId === mv!.id);
  const tmCode = tmIdx >= 0 ? tmsList[tmIdx].code : null;
  const tmItemTarget = tmCode ? resolveTmLink(tmCode) : null;

  // Tutor lookup (0-based index inside waza_oshie.bin)
  const tutorInfo = tutorsList.find((t) => t.moveId === mv!.id) || null;

  const levelUpLearners: { dexNumber: number; name: string; level: number }[] = [];
  const tmLearners: { dexNumber: number; name: string }[] = [];
  const tutorLearners: { dexNumber: number; name: string; formId?: string; formLabel?: string }[] = [];

  const allRom = romDetailsData as Record<string, any>;
  for (let dex = 1; dex <= 493; dex++) {
    const entry = allRom[String(dex)];
    if (!entry) continue;
    const pkName = (baseStatsData as any)[String(dex)]?.name || `#${dex}`;

    const lvMatch = (entry.learnset || []).find((pair: [number, number]) => pair[1] === mv!.id);
    if (lvMatch) {
      levelUpLearners.push({ dexNumber: dex, name: pkName, level: lvMatch[0] });
    }
    if (tmIdx >= 0 && Array.isArray(entry.tms) && entry.tms.includes(tmIdx + 1)) {
      tmLearners.push({ dexNumber: dex, name: pkName });
    }
    if (tutorInfo && Array.isArray(entry.tutors) && entry.tutors.includes(tutorInfo.index)) {
      tutorLearners.push({ dexNumber: dex, name: pkName });
    }
  }

  if (tutorInfo) {
    formsList.forEach((fm) => {
      if (fm.tutors.includes(tutorInfo.index)) {
        tutorLearners.push({
          dexNumber: fm.baseDex,
          name: `${fm.baseName} (${fm.formShortEs})`,
          formId: fm.id,
          formLabel: fm.formNameEs,
        });
      }
    });
  }

  const bossUsers: { trainerId: string; trainerName: string; role: string; pokemonName: string; pokemonDex: number }[] = [];
  const mvEnNorm = normKey(mv.nameEn);
  const mvEsNorm = normKey(mv.nameEs);
  (trainersData as any[]).forEach((tr) => {
    (tr.team || []).forEach((p: any) => {
      const hasAttack = (p.attacks || []).some((atk: string) => {
        const an = normKey(atk);
        return an === mvEnNorm || an === mvEsNorm;
      });
      if (hasAttack) {
        const pkMatch = (pokemonData as any[]).find(
          (c) => normKey(c.name) === normKey(p.species)
        );
        bossUsers.push({
          trainerId: tr.id,
          trainerName: tr.name,
          role: tr.role,
          pokemonName: p.species,
          pokemonDex: pkMatch?.dexNumber || 1,
        });
      }
    });
  });

  return {
    move: mv,
    tmCode,
    tmItemTarget,
    tutorInfo,
    levelUpLearners,
    tmLearners,
    tutorLearners,
    bossUsers,
  };
}

// ---------------------------------------------------------------------------
// 4. POKÉMON CROSS-LINKS (Events & Bosses for a Pokémon)
// ---------------------------------------------------------------------------

export function getEventsForPokemon(pokemonName: string) {
  const n = normKey(pokemonName);
  return (eventsData.events as any[]).filter((ev) =>
    (ev.pokemon || []).some((p: string) => normKey(p) === n)
  );
}

export function getBossesUsingPokemon(pokemonName: string) {
  const n = normKey(pokemonName);
  const matches: { trainerId: string; trainerName: string; role: string; levelCap: number; level: number; attacks: string[]; ability?: string }[] = [];
  (trainersData as any[]).forEach((tr) => {
    (tr.team || []).forEach((p: any) => {
      if (normKey(p.species) === n) {
        matches.push({
          trainerId: tr.id,
          trainerName: tr.name,
          role: tr.role,
          levelCap: tr.levelCap,
          level: p.level,
          attacks: p.attacks || [],
          ability: p.ability,
        });
      }
    });
  });
  return matches;
}

// ---------------------------------------------------------------------------
// 5. LOCATION ALIASES & RICH TEXT PARSER (<WikiText />)
// ---------------------------------------------------------------------------

const LOCATION_CANONICAL_ALIASES: { term: string; id: string; label: string; url?: string }[] = [
  { term: 'Pueblo Primavera', id: 'loc-1-new-bark-town', label: 'Pueblo Primavera' },
  { term: 'Ciudad Cerezo', id: 'loc-4-cherrygrove-city', label: 'Ciudad Cerezo' },
  { term: 'Ciudad Malva', id: 'loc-8-violet-city', label: 'Ciudad Malva' },
  { term: 'Ruinas Alfa', id: 'loc-10-ruins-of-alph', label: 'Ruinas Alfa' },
  { term: 'Torre Bellsprout', id: 'loc-11-2f', label: 'Torre Bellsprout' },
  { term: 'Cueva Unión', id: 'loc-13-1f', label: 'Cueva Unión' },
  { term: 'Pozo Slowpoke', id: 'loc-17-1f', label: 'Pozo Slowpoke' },
  { term: 'Pueblo Azalea', id: 'loc-hb-74-pueblo-azalea', label: 'Pueblo Azalea' },
  { term: 'Ciudad Azalea', id: 'loc-hb-74-pueblo-azalea', label: 'Pueblo Azalea' },
  { term: 'Encinar', id: 'loc-19-ilex-forest', label: 'Encinar' },
  { term: 'Parque Nacional', id: 'loc-22-national-park', label: 'Parque Nacional' },
  { term: 'Ciudad Iris', id: 'loc-25-ecruteak-city', label: 'Ciudad Iris' },
  { term: 'Torre Quemada', id: 'loc-26-1f', label: 'Torre Quemada' },
  { term: 'Cueva Oscura', id: 'loc-7-violet-side', label: 'Cueva Oscura' },
  { term: 'Ciudad Olivo', id: 'loc-31-olivine-city', label: 'Ciudad Olivo' },
  { term: 'Ciudad Oliva', id: 'loc-31-olivine-city', label: 'Ciudad Olivo' },
  { term: 'Ciudad Orquídea', id: 'loc-34-cianwood-city', label: 'Ciudad Orquídea' },
  { term: 'Cueva Acantilado', id: 'loc-36-the-cliff-cave', label: 'Cueva Acantilado' },
  { term: 'Paso Acantilado', id: 'loc-cliff-edge-gate', label: 'Paso Acantilado' },
  { term: 'Concurso de Captura de Bichos', id: 'contest-main', label: 'Concurso de Captura de Bichos', url: '/locations?tab=contest' },
  { term: 'Concurso de Bichos', id: 'contest-short', label: 'Concurso de Bichos', url: '/locations?tab=contest' },
  { term: 'Monte Mortero', id: 'loc-39-1f', label: 'Monte Mortero' },
  { term: 'Lago de la Furia', id: 'loc-44-lake-of-rage', label: 'Lago de la Furia' },
  { term: 'Islas Remolino', id: 'loc-45-1f', label: 'Islas Remolino' },
  { term: 'Ruta Helada', id: 'loc-51-1f', label: 'Ruta Helada' },
  { term: 'Ciudad Endrino', id: 'loc-55-blackthorn-city', label: 'Ciudad Endrino' },
  { term: 'Guarida Dragón', id: 'loc-57-dragon-s-den', label: 'Guarida Dragón' },
  { term: 'Cataratas Tohjo', id: 'loc-58-tohjo-falls', label: 'Cataratas Tohjo' },
  { term: 'Calle Victoria', id: 'loc-61-1f', label: 'Calle Victoria' },
  { term: 'Ciudad Carmín', id: 'loc-64-vermilion-city', label: 'Ciudad Carmín' },
  { term: 'Cueva Diglett', id: 'loc-65-diglett-s-cave', label: 'Cueva Diglett' },
  { term: 'Monte Moon', id: 'loc-70-1f', label: 'Monte Moon' },
  { term: 'Ciudad Celeste', id: 'loc-73-cerulean-city', label: 'Ciudad Celeste' },
  { term: 'Túnel Roca', id: 'loc-79-1f', label: 'Túnel Roca' },
  { term: 'Ciudad Fucsia', id: 'loc-87-fuchsia-city', label: 'Ciudad Fucsia' },
  { term: 'Ciudad Azulona', id: 'loc-92-celadon-city', label: 'Ciudad Azulona' },
  { term: 'Ciudad Verde', id: 'loc-93-viridian-city', label: 'Ciudad Verde' },
  { term: 'Pueblo Paleta', id: 'loc-96-pallet-town', label: 'Pueblo Paleta' },
  { term: 'Isla Canela', id: 'loc-99-cinnabar-island', label: 'Isla Canela' },
  { term: 'Islas Espuma', id: 'loc-102-1f', label: 'Islas Espuma' },
  { term: 'Bosque Verde', id: 'loc-107-viridian-forest', label: 'Bosque Verde' },
  { term: 'Torre Hojalata', id: 'loc-108-2f-3f', label: 'Torre Hojalata' },
  { term: 'Torre Campana', id: 'loc-108-2f-3f', label: 'Torre Campana' },
  { term: 'Cueva Celeste', id: 'loc-116-1f', label: 'Cueva Celeste' },
  { term: 'Monte Plateado', id: 'loc-120-mt-silver-outside', label: 'Monte Plateado' },
  { term: 'Ciudad Plateada', id: 'loc-hb-51-ciudad-plateada', label: 'Ciudad Plateada' },
  { term: 'Zona Safari', id: 'loc-hb-174-entrada-safari', label: 'Entrada Zona Safari' },
];

// Build exact route map from locations.json ("Ruta 1" .. "Ruta 48")
const locationLookupList: { term: string; url: string; title: string; kind: 'location' | 'item' }[] = [];

(locationsData as any[]).forEach((loc) => {
  const m = /^Ruta\s+(\d+)/i.exec(loc.name);
  if (m) {
    const shortRoute = `Ruta ${m[1]}`;
    if (!locationLookupList.some((x) => x.term.toLowerCase() === shortRoute.toLowerCase())) {
      locationLookupList.push({
        term: shortRoute,
        url: `/locations?area=${encodeURIComponent(loc.id)}`,
        title: `Ver encuentros de ${loc.name}`,
        kind: 'location',
      });
    }
  }
});

LOCATION_CANONICAL_ALIASES.forEach((al) => {
  if (!locationLookupList.some((x) => x.term.toLowerCase() === al.term.toLowerCase())) {
    locationLookupList.push({
      term: al.term,
      url: al.url || `/locations?area=${encodeURIComponent(al.id)}`,
      title: `Ver ubicación: ${al.label}`,
      kind: 'location',
    });
  }
});

// Add Items & Stones (except generic overlapping terms) to text auto-linker
const itemLookupList: { term: string; url: string; title: string; kind: 'item' }[] = [];
[...(itemsData.evolutionItems as any[]), ...(itemsData.evolutionStones as any[]), ...(itemsData.keyItems as any[])].forEach((it) => {
  const target = itemRegistryById.get(it.id);
  if (target) {
    itemLookupList.push({
      term: it.name,
      url: target.url,
      title: `Ver cómo conseguir ${it.name}`,
      kind: 'item',
    });
  }
});
(itemsData.tms as any[]).forEach((tm) => {
  itemLookupList.push({
    term: tm.code,
    url: `/items?tab=tms&item=${encodeURIComponent(tm.id)}`,
    title: `Ver ubicación de ${tm.name}`,
    kind: 'item',
  });
});

// Combine and sort longest-first to avoid partial overlaps (e.g. "Ruta 42" before "Ruta 4")
const COMBINED_ENTITIES = [...locationLookupList, ...itemLookupList].sort(
  (a, b) => b.term.length - a.term.length
);

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const COMBINED_PATTERN = new RegExp(
  `(${COMBINED_ENTITIES.map((e) => escapeRegex(e.term)).join('|')})(?=$|[^a-záéíóúüñ0-9A-ZÁÉÍÓÚÜÑ])`,
  'g'
);

const ENTITY_BY_LOWER = new Map(COMBINED_ENTITIES.map((e) => [e.term.toLowerCase(), e]));

export interface RichTextSegment {
  text: string;
  link?: {
    url: string;
    title: string;
    kind: 'location' | 'item';
  };
}

export function tokenizeWikiText(text: string): RichTextSegment[] {
  if (!text) return [];
  const segments: RichTextSegment[] = [];
  let lastIndex = 0;

  COMBINED_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = COMBINED_PATTERN.exec(text)) !== null) {
    const start = match.index;
    const prevChar = start > 0 ? text[start - 1] : '';
    // Ensure left boundary isn't mid-word
    if (prevChar && /[a-záéíóúüñ0-9A-ZÁÉÍÓÚÜÑ]/.test(prevChar)) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ text: text.slice(lastIndex, start) });
    }
    const entity = ENTITY_BY_LOWER.get(match[1].toLowerCase());
    if (entity) {
      segments.push({
        text: match[1],
        link: { url: entity.url, title: entity.title, kind: entity.kind },
      });
    } else {
      segments.push({ text: match[1] });
    }
    lastIndex = start + match[1].length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) });
  }
  return segments;
}
