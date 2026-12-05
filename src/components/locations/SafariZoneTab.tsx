import React, { useMemo, useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import safariZoneJson from '../../data/safari_zone.json';
import { SafariZoneData, SafariBiome, SafariBlockEncounter, SafariBlockCategory } from '../../types/safari';
import { getSpriteUrl } from '../../services/pokeapi';
import { getPokemonDexNumber } from '../../utils/pokemonNames';
import { useHighlightTarget } from '../../hooks/useHighlightTarget';
import { Search, TreePine, Waves, Fish, Compass, Boxes, Info } from 'lucide-react';

interface SafariZoneTabProps {
  biomeParam: string | null;
}

const BLOCK_BADGE_COLORS: Record<SafariBlockCategory, string> = {
  Prado: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Arboleda: 'bg-lime-500/15 text-lime-300 border-lime-500/30',
  Peña: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Agua: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
};

const getMethodIcon = (method: string) => {
  if (method === 'Surf') return <Waves className="w-3.5 h-3.5 text-blue-400" />;
  if (method.includes('Caña') || method.includes('Supercaña')) return <Fish className="w-3.5 h-3.5 text-cyan-400" />;
  return <Compass className="w-3.5 h-3.5 text-emerald-400" />;
};

export const SafariZoneTab: React.FC<SafariZoneTabProps> = ({ biomeParam }) => {
  const data = safariZoneJson as unknown as SafariZoneData;
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | SafariBlockCategory>('ALL');

  useEffect(() => {
    if (biomeParam) {
      setSearch('');
      setSelectedCategory('ALL');
    }
  }, [biomeParam]);

  const highlightedId = useHighlightTarget(biomeParam, [data.biomes.length]);

  const filteredBiomes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.biomes.filter((biome) => {
      if (selectedCategory !== 'ALL') {
        const hasCat = biome.blockEncounters.some((be) =>
          be.requirements.some((r) => r.category === selectedCategory)
        );
        if (!hasCat) return false;
      }
      if (!q) return true;
      if (biome.name.toLowerCase().includes(q)) return true;
      const inBase = biome.baseEncounters.some((enc) =>
        enc.pokemon.some((p) => p.pokemon.toLowerCase().includes(q))
      );
      if (inBase) return true;
      return biome.blockEncounters.some(
        (be) =>
          (be.morning.pokemon && be.morning.pokemon.toLowerCase().includes(q)) ||
          (be.day.pokemon && be.day.pokemon.toLowerCase().includes(q)) ||
          (be.night.pokemon && be.night.pokemon.toLowerCase().includes(q)) ||
          be.requirements.some((r) => r.category.toLowerCase().includes(q))
      );
    });
  }, [data.biomes, search, selectedCategory]);

  const renderBlockCard = (be: SafariBlockEncounter, idx: number) => {
    const entries: { label: string; pokemon: string; level: number }[] = [];
    const mName = be.morning.pokemon;
    const dName = be.day.pokemon;
    const nName = be.night.pokemon;

    if (mName && mName === dName && dName === nName) {
      const minLv = Math.min(be.morning.level, be.day.level, be.night.level);
      const maxLv = Math.max(be.morning.level, be.day.level, be.night.level);
      entries.push({ label: minLv === maxLv ? `Nv. ${minLv}` : `Nv. ${minLv}–${maxLv}`, pokemon: mName, level: minLv });
    } else {
      if (mName && mName === dName) {
        const minLv = Math.min(be.morning.level, be.day.level);
        const maxLv = Math.max(be.morning.level, be.day.level);
        entries.push({
          label: `M/D: ${minLv === maxLv ? `Nv. ${minLv}` : `Nv. ${minLv}–${maxLv}`}`,
          pokemon: mName,
          level: minLv,
        });
        if (nName) {
          entries.push({ label: `Noche: Nv. ${be.night.level}`, pokemon: nName, level: be.night.level });
        }
      } else {
        if (mName) entries.push({ label: `Mañ: Nv. ${be.morning.level}`, pokemon: mName, level: be.morning.level });
        if (dName) entries.push({ label: `Día: Nv. ${be.day.level}`, pokemon: dName, level: be.day.level });
        if (nName) entries.push({ label: `Noche: Nv. ${be.night.level}`, pokemon: nName, level: be.night.level });
      }
    }

    if (entries.length === 0) return null;

    return (
      <div
        key={`${be.method}-${be.slotIndex}-${idx}`}
        className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800/90 flex flex-col gap-2 justify-between"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {getMethodIcon(be.method)}
            <span>{be.method}</span>
          </span>
          <div className="flex items-center gap-1 flex-wrap justify-end">
            {be.requirements.map((req, rIdx) => (
              <span
                key={rIdx}
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${BLOCK_BADGE_COLORS[req.category]}`}
              >
                {req.count} {req.category}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {entries.map((ent, eIdx) => {
            const dex = getPokemonDexNumber(ent.pokemon);
            return (
              <NavLink
                key={eIdx}
                to={`/pokedex/${dex}`}
                className="inline-flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-xs transition-all group"
                title={`Ver ficha de ${ent.pokemon} (#${dex})`}
              >
                <img
                  src={getSpriteUrl(dex)}
                  alt={ent.pokemon}
                  loading="lazy"
                  className="w-6 h-6 object-contain shrink-0 group-hover:scale-110 transition-transform"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-100 group-hover:text-amber-300 leading-tight">
                    {ent.pokemon}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 leading-tight">
                    {ent.label}
                  </span>
                </div>
              </NavLink>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Block Categories Legend */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-300">
          <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            La Zona Safari cuenta con <strong>12 biomas</strong> (<code className="text-teal-300">a/2/3/0</code>). Además de los encuentros base (10 ranuras de 10% por horario), al colocar <strong>Bloques</strong> en cada área se desbloquean especies raras. Si un requisito supera los 30 bloques, los puntos de los bloques colocados se multiplican al avanzar los días en la Zona Safari.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-slate-800/70">
          {data.blockCategories.map((cat) => (
            <div
              key={cat.id}
              className="px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between gap-2"
            >
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${BLOCK_BADGE_COLORS[cat.id]}`}>
                {cat.id}
              </span>
              <span className="text-[11px] text-slate-400 truncate" title={cat.blocks.join(', ')}>
                {cat.blocks.join(', ')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Safari Search & Block Filter */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar bioma (ej. 'Prado', 'Laguna') o Pokémon (ej. 'Riolu', 'Gible', 'Bagon', 'Metang')..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm outline-none focus:border-teal-500/50"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['ALL', 'Prado', 'Arboleda', 'Peña', 'Agua'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-teal-500 text-slate-950 shadow-sm font-bold'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat === 'ALL' ? 'Todos los Bloques' : `Bloques ${cat}`}
            </button>
          ))}
        </div>
      </div>

      {/* 12 Biomes List */}
      <div className="flex flex-col gap-6">
        {filteredBiomes.map((biome: SafariBiome) => {
          const grassBlocks = biome.blockEncounters.filter((b) => b.method === 'Hierba');
          const waterBlocks = biome.blockEncounters.filter((b) => b.method !== 'Hierba');

          return (
            <div
              key={biome.id}
              id={biome.id}
              className={`p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/40 border transition-all shadow-md flex flex-col gap-4 sm:gap-5 ${
                highlightedId === biome.id
                  ? 'border-teal-400 ring-2 ring-teal-400/50 shadow-teal-500/20'
                  : 'border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {/* Biome Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-500/15 text-teal-300 border border-teal-500/30 flex items-center justify-center font-mono font-bold text-sm shrink-0">
                    {String(biome.index + 1).padStart(2, '0')}
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2 flex-wrap">
                      <span>{biome.name}</span>
                      {biome.hasUniqueWater && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          Agua Exclusiva
                        </span>
                      )}
                    </h2>
                    <span className="text-xs text-slate-400">
                      Bioma #{biome.index + 1} de Zona Safari • {biome.blockEncounters.length} desbloqueos por Bloques
                    </span>
                  </div>
                </div>

                <span className="text-[11px] font-mono text-slate-400 self-start sm:self-auto bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                  ROM a/2/3/0[{biome.index}]
                </span>
              </div>

              {/* Section 1: Base Encounters */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <TreePine className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Encuentros Base (Sin Bloques)
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {biome.baseEncounters.map((enc, eIdx) => {
                    const isWater = enc.method !== 'Hierba';
                    return (
                      <div
                        key={eIdx}
                        className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/70 flex flex-col gap-2.5"
                      >
                        <div className="flex items-center gap-2 pb-1.5 border-b border-slate-800/50">
                          {getMethodIcon(enc.method)}
                          <span className="font-semibold text-xs text-slate-200">
                            {enc.method} ({enc.timeOfDay})
                          </span>
                          {isWater && !biome.hasUniqueWater && (
                            <span className="text-[9px] font-mono text-slate-500 ml-auto">
                              Agua estándar
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {enc.pokemon.map((pk, pIdx) => {
                            const dex = getPokemonDexNumber(pk.pokemon);
                            return (
                              <NavLink
                                key={pIdx}
                                to={`/pokedex/${dex}`}
                                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800/90 hover:border-amber-500/40 text-xs text-slate-200 hover:text-amber-300 transition-all group"
                              >
                                <img
                                  src={getSpriteUrl(dex)}
                                  alt={pk.pokemon}
                                  loading="lazy"
                                  className="w-7 h-7 object-contain group-hover:scale-110 transition-transform shrink-0"
                                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                />
                                <div className="flex flex-col">
                                  <span className="font-semibold leading-tight">{pk.pokemon}</span>
                                  <span className="text-[10px] font-mono text-emerald-400 leading-tight">{pk.levels}</span>
                                </div>
                                <span className="font-mono text-[10px] text-amber-400 font-bold bg-amber-500/15 border border-amber-500/20 px-1.5 py-0.5 rounded">
                                  {pk.rate}
                                </span>
                              </NavLink>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Block-Unlocked Encounters */}
              <div className="p-4 rounded-2xl bg-teal-950/15 border border-teal-500/25 flex flex-col gap-3">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-teal-500/20">
                  <div className="flex items-center gap-2">
                    <Boxes className="w-4 h-4 text-teal-400" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-teal-300">
                      Encuentros Especiales por Bloques ({biome.blockEncounters.length} ranuras)
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Requisito exacto de puntos de bloque por especie
                  </span>
                </div>

                {grassBlocks.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Hierba con Bloques:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {grassBlocks.map((be, i) => renderBlockCard(be, i))}
                    </div>
                  </div>
                )}

                {waterBlocks.length > 0 && (
                  <div className="flex flex-col gap-2 pt-2 border-t border-teal-500/15">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Surf y Cañas con Bloques:
                      </span>
                      {!biome.hasUniqueWater && (
                        <span className="text-[10px] text-slate-500 font-mono">
                          (Tabla de agua estándar del archivo)
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {waterBlocks.map((be, i) => renderBlockCard(be, i))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
