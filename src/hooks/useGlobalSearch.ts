import { useMemo, useState } from 'react';
import pokemonData from '../data/pokemon_changes.json';
import trainersData from '../data/trainers_levelcaps.json';
import locationsData from '../data/locations.json';
import safariZoneData from '../data/safari_zone.json';
import bugContestData from '../data/bug_contest.json';
import itemsData from '../data/items.json';
import eventsData from '../data/events.json';
import actionReplayData from '../data/action_replay.json';
import pokemonFormsData from '../data/pokemon_forms_rom.json';
import tutorsRomData from '../data/tutors_rom.json';
import movesRomData from '../data/moves_rom.json';
import itemsRomData from '../data/items_rom.json';
import shopsRomData from '../data/shops_rom.json';
import tradesRomData from '../data/trades_rom.json';

export interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: 'Pokémon' | 'Líder / Gimnasio' | 'Ubicación' | 'Objeto' | 'Tienda' | 'Intercambio' | 'Evento / Legendario' | 'Action Replay' | 'Tutor / Movimiento';
  url: string;
  badge?: string;
}

export function useGlobalSearch() {
  const [query, setQuery] = useState('');

  const allItems: SearchResult[] = useMemo(() => {
    const list: SearchResult[] = [];

    // 1. Pokémon (493)
    pokemonData.forEach((pk: any) => {
      const typeNote = pk.typeChange ? ' (Tipo modificado)' : '';
      const statNote = pk.statChanges ? ' (Stats modificadas)' : '';
      list.push({
        id: `pk-${pk.dexNumber}`,
        title: `#${String(pk.dexNumber).padStart(3, '0')} ${pk.name}`,
        subtitle: `Pokémon Sacred Gold${typeNote}${statNote}`,
        category: 'Pokémon',
        url: `/pokedex/${pk.dexNumber}`,
        badge: pk.typeChange ? 'Cambio Tipo' : undefined
      });
    });

    // 1b. Formas Alternativas (12)
    (pokemonFormsData as any[]).forEach((fm) => {
      const modNote = fm.hasStatChanges || fm.hasAbilityChanges ? ' • Modificada en SG' : '';
      list.push({
        id: `form-${fm.id}`,
        title: `#${String(fm.baseDex).padStart(3, '0')} ${fm.baseName} — ${fm.formNameEs}`,
        subtitle: `Forma Alternativa (${fm.types.join(' / ')})${modNote}`,
        category: 'Pokémon',
        url: `/pokedex/${fm.baseDex}?form=${encodeURIComponent(fm.id)}`,
        badge: 'Forma'
      });
    });

    // 1c. 52 Tutores de Movimientos
    const movesMap = (movesRomData as any).moves as Record<string, any>;
    ((tutorsRomData as any).tutors as any[]).forEach((tut) => {
      const mv = movesMap[String(tut.moveId)];
      if (!mv) return;
      list.push({
        id: `tutor-${tut.index}`,
        title: `Tutor: ${mv.nameEs} (${mv.nameEn})`,
        subtitle: `${tut.locationLabel} • ${tut.bpCost > 0 ? `${tut.bpCost} PB` : 'Gratis (0 PB)'} • ${mv.type}`,
        category: 'Tutor / Movimiento',
        url: `/pokedex?tab=tutors&tutor=${tut.index}`,
        badge: tut.bpCost > 0 ? `${tut.bpCost} PB` : '0 PB'
      });
    });

    // 2. Líderes & Level Caps & Jefes (68)
    trainersData.forEach((tr: any) => {
      list.push({
        id: `tr-${tr.id}`,
        title: tr.name,
        subtitle: `${tr.role} • Level Cap: Nv. ${tr.levelCap}`,
        category: 'Líder / Gimnasio',
        url: `/gyms?trainer=${encodeURIComponent(tr.id)}`,
        badge: `Cap: ${tr.levelCap}`
      });
    });

    // 3. Ubicaciones (126)
    locationsData.forEach((loc: any) => {
      const swarmNote = loc.swarm ? ` • Enjambre: ${loc.swarm.pokemon}` : '';
      list.push({
        id: `loc-${loc.id}`,
        title: loc.name,
        subtitle: `Región: ${loc.region} • Niveles salvajes: ${loc.wildLevels}${swarmNote}`,
        category: 'Ubicación',
        url: `/locations?area=${encodeURIComponent(loc.id)}`,
        badge: loc.swarm ? 'Enjambre' : loc.region
      });
    });

    // 3b. Zona Safari (12 Biomas)
    (safariZoneData.biomes as any[]).forEach((biome) => {
      const specialSpecies = Array.from(
        new Set(
          (biome.blockEncounters || [])
            .flatMap((b: any) => [b.morning?.pokemon, b.day?.pokemon, b.night?.pokemon])
            .filter(Boolean)
        )
      ).slice(0, 6);
      list.push({
        id: `safari-${biome.id}`,
        title: `Zona Safari: ${biome.name}`,
        subtitle: `Bioma #${biome.index + 1} • Bloques: ${specialSpecies.join(', ')}`,
        category: 'Ubicación',
        url: `/locations?tab=safari&biome=${encodeURIComponent(biome.id)}`,
        badge: 'Zona Safari'
      });
    });

    // 3c. Concurso de Captura de Bichos (4 Tablas)
    (bugContestData.tables as any[]).forEach((tbl) => {
      const speciesList = (tbl.entries || []).map((e: any) => e.pokemon).join(', ');
      list.push({
        id: `contest-${tbl.id}`,
        title: `Concurso de Bichos: ${tbl.title}`,
        subtitle: `${tbl.days} • ${speciesList}`,
        category: 'Ubicación',
        url: `/locations?tab=contest&table=${encodeURIComponent(tbl.id)}`,
        badge: 'Concurso'
      });
    });

    // 4. Objetos (MTs, Evolutivos, Piedras, Clave, Especiales)
    itemsData.tms.forEach((tm: any) => {
      list.push({
        id: `item-tm-${tm.id}`,
        title: `${tm.code}: ${tm.move}`,
        subtitle: tm.location,
        category: 'Objeto',
        url: `/items?tab=tms&item=${encodeURIComponent(tm.id)}`,
        badge: 'MT'
      });
    });

    itemsData.evolutionItems.forEach((it: any) => {
      list.push({
        id: `item-evo-${it.id}`,
        title: it.name,
        subtitle: it.location,
        category: 'Objeto',
        url: `/items?tab=evolution&item=${encodeURIComponent(it.id)}`,
        badge: it.isExclusiveHack ? 'Exclusivo' : 'Evolutivo'
      });
    });

    itemsData.evolutionStones.forEach((st: any) => {
      list.push({
        id: `item-stone-${st.id}`,
        title: st.name,
        subtitle: st.location,
        category: 'Objeto',
        url: `/items?tab=stones&item=${encodeURIComponent(st.id)}`,
        badge: 'Piedra'
      });
    });

    itemsData.keyItems.forEach((it: any) => {
      list.push({
        id: `item-key-${it.id}`,
        title: it.name,
        subtitle: it.location,
        category: 'Objeto',
        url: `/items?tab=key&item=${encodeURIComponent(it.id)}`,
        badge: 'Clave'
      });
    });

    [...itemsData.fossils, ...itemsData.otherItems].forEach((it: any) => {
      list.push({
        id: `item-other-${it.id}`,
        title: it.name,
        subtitle: it.location,
        category: 'Objeto',
        url: `/items?tab=fossils&item=${encodeURIComponent(it.id)}`,
        badge: 'Especial'
      });
    });

    // 4b. Catálogo ROM de Objetos (490)
    ((itemsRomData as any).items as any[]).forEach((it) => {
      list.push({
        id: `item-rom-${it.id}`,
        title: `${it.nameEs} (#${it.id})`,
        subtitle: it.buyPrice > 0 ? `${it.category} • ${it.buyPrice} ₽` : `${it.category} • ${it.descriptionEs}`,
        category: 'Objeto',
        url: `/items?tab=catalog&item=rom-${it.id}`,
        badge: it.category
      });
    });

    // 4c. Tiendas Poké (₽)
    ((shopsRomData as any).specialMarts as any[]).forEach((m) => {
      list.push({
        id: `shop-${m.id}`,
        title: `Tienda: ${m.title}`,
        subtitle: `${m.subtitle} • ${m.items.map((x: any) => x.nameEs).slice(0, 5).join(', ')}`,
        category: 'Tienda',
        url: `/items?tab=shops&item=${encodeURIComponent(m.id)}`,
        badge: m.region
      });
    });

    // 4d. Intercambios In-Game (13)
    ((tradesRomData as any).trades as any[]).forEach((t) => {
      list.push({
        id: `trade-${t.id}`,
        title: `Intercambio: ${t.wantSpecies} → ${t.giveSpecies} (${t.nickname})`,
        subtitle: `${t.location} • ${t.npc} • Objeto: ${t.heldItem}${t.givesUnionOrb ? ' • +Orbe Unión' : ''}`,
        category: 'Intercambio',
        url: `/trades?trade=${t.id}`,
        badge: t.givesUnionOrb ? '+Orbe Unión' : t.region
      });
    });

    // 5. Eventos y Legendarios
    eventsData.events.forEach((ev: any) => {
      list.push({
        id: `ev-${ev.id}`,
        title: ev.name,
        subtitle: `${ev.category} • Pág. ${ev.page}`,
        category: 'Evento / Legendario',
        url: `/events?event=${encodeURIComponent(ev.id)}`,
        badge: ev.category
      });
    });

    // 6. Action Replay
    actionReplayData.codes.forEach((ar: any) => {
      list.push({
        id: `ar-${ar.id}`,
        title: `AR: ${ar.title}`,
        subtitle: ar.description,
        category: 'Action Replay',
        url: `/action-replay?code=${encodeURIComponent(ar.id)}`,
        badge: ar.category
      });
    });

    return list;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allItems
      .filter(item =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [allItems, query]);

  return { query, setQuery, results };
}
