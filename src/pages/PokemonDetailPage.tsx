import React, { useEffect, useState, useMemo } from 'react';
import { useParams, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import pokemonData from '../data/pokemon_changes.json';
import romDetailsData from '../data/pokemon_rom_details.json';
import movesRomData from '../data/moves_rom.json';
import locationsData from '../data/locations.json';
import safariZoneJson from '../data/safari_zone.json';
import bugContestJson from '../data/bug_contest.json';
import baseStatsData from '../data/pokemon_base_stats_gen4.json';
import tradesRomJson from '../data/trades_rom.json';
import { PokemonChange, PokeAPIData, PokemonRomDetail, MoveTutorInfo } from '../types/pokemon';
import { LocationArea } from '../types/location';
import { SafariZoneData } from '../types/safari';
import { BugContestData } from '../types/bugContest';
import { TradesData, InGameTrade } from '../types/trade';
import { fetchPokemonData, getOfficialArtworkUrl, getSpriteUrl } from '../services/pokeapi';
import { getRomMoveById, RomMoveInfo } from '../utils/pokemonMoves';
import {
  formatEvYield,
  getAbilityInfo,
  getEggGroupsLabels,
  getFormsForPokemon,
  getGenderRatioLabel,
  getGrowthRateInfo,
  getTutorByIndex,
} from '../utils/pokemonMeta';
import {
  resolveEvolutionMethod,
  resolveItemLink,
  resolveTmLink,
  getEventsForPokemon,
  getBossesUsingPokemon,
} from '../utils/wikiLinks';
import { useWikiModal } from '../context/WikiModalContext';
import { Badge } from '../components/common/Badge';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  GitFork,
  Swords,
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
  Disc,
  Package,
  TreePine,
  Flame,
  Trophy,
  ExternalLink,
  Users,
  Trees,
  Bug,
  GraduationCap,
  Egg,
  Dna,
  Coins,
  Layers,
  Repeat
} from 'lucide-react';

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  Physical: { label: 'Físico', color: 'text-orange-300 bg-orange-500/15 border-orange-500/30' },
  Special: { label: 'Especial', color: 'text-sky-300 bg-sky-500/15 border-sky-500/30' },
  Status: { label: 'Estado', color: 'text-slate-300 bg-slate-700/40 border-slate-600/40' },
};

export const PokemonDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dexNumber = parseInt(id || '1', 10);
  const formParam = searchParams.get('form');

  const [pokeApi, setPokeApi] = useState<PokeAPIData | null>(null);
  const [loadingApi, setLoadingApi] = useState(true);
  const [showTms, setShowTms] = useState(false);
  const { openMoveModal } = useWikiModal();

  const sgData = useMemo(() => {
    return (pokemonData as PokemonChange[]).find(p => p.dexNumber === dexNumber) || null;
  }, [dexNumber]);

  const romDetail = useMemo(() => {
    return ((romDetailsData as Record<string, any>)[String(dexNumber)] as PokemonRomDetail) || null;
  }, [dexNumber]);

  const alternateForms = useMemo(() => getFormsForPokemon(dexNumber), [dexNumber]);

  const activeForm = useMemo(() => {
    if (!formParam || alternateForms.length === 0) return null;
    return alternateForms.find((f) => f.id === formParam) || null;
  }, [formParam, alternateForms]);

  const baseStatComparison = useMemo(() => {
    return (baseStatsData as any)[String(dexNumber)] || null;
  }, [dexNumber]);

  const statComparison = useMemo(() => {
    if (activeForm) {
      return {
        name: `${activeForm.baseName} (${activeForm.formNameEs})`,
        originalStats: activeForm.originalStats,
        sacredGoldStats: activeForm.sacredGoldStats,
        difference: activeForm.difference,
        hasStatChanges: activeForm.hasStatChanges,
      };
    }
    return baseStatComparison;
  }, [activeForm, baseStatComparison]);

  const eventsFound = useMemo(() => {
    const targetName = sgData?.name || statComparison?.name || '';
    return targetName ? getEventsForPokemon(targetName) : [];
  }, [sgData, statComparison]);

  const bossesUsing = useMemo(() => {
    const targetName = sgData?.name || statComparison?.name || '';
    return targetName ? getBossesUsingPokemon(targetName) : [];
  }, [sgData, statComparison]);

  // Locations where this Pokemon appears (Routes + Swarms + Headbutt + Safari Zone + Bug Contest!)
  const locationsFound = useMemo(() => {
    const normalizeSp = (s: string) => s.replace(/’/g, "'").trim().toLowerCase();
    const targetName = normalizeSp(sgData?.name || statComparison?.name || '');
    if (!targetName) return [];

    const results: {
      url: string;
      areaName: string;
      region: string;
      method: string;
      rate: string;
      levels?: string;
      kind: 'route' | 'headbutt' | 'swarm' | 'safari' | 'contest';
    }[] = [];

    (locationsData as unknown as LocationArea[]).forEach((loc) => {
      const areaUrl = `/locations?area=${encodeURIComponent(loc.id)}`;

      loc.encounterMethods.forEach((method) => {
        method.pokemon.forEach((pk) => {
          const pkBase = normalizeSp(pk.pokemon.split(/[\(\/]/)[0]);
          if (pkBase === targetName) {
            results.push({
              url: areaUrl,
              areaName: loc.name,
              region: loc.region,
              method: method.method,
              rate: pk.rate,
              levels: pk.levels,
              kind: 'route',
            });
          }
        });
      });

      if (loc.swarm && normalizeSp(loc.swarm.pokemon) === targetName) {
        results.push({
          url: areaUrl,
          areaName: loc.name,
          region: loc.region,
          method: `Enjambre (${loc.swarm.method})`,
          rate: loc.swarm.rate,
          levels: loc.swarm.levels,
          kind: 'swarm',
        });
      }

      if (loc.headbutt) {
        const hbGroups = [
          { label: 'Cabezazo (Grupo A)', list: loc.headbutt.groupA },
          { label: 'Cabezazo (Grupo B)', list: loc.headbutt.groupB },
          { label: 'Cabezazo (Árbol Especial)', list: loc.headbutt.special },
        ];
        hbGroups.forEach((g) => {
          g.list.forEach((pk) => {
            if (normalizeSp(pk.pokemon) === targetName) {
              results.push({
                url: areaUrl,
                areaName: loc.name,
                region: loc.region,
                method: g.label,
                rate: pk.rate,
                levels: pk.levels,
                kind: 'headbutt',
              });
            }
          });
        });
      }
    });

    // Safari Zone (12 Biomes: base + blocks)
    const safariData = safariZoneJson as unknown as SafariZoneData;
    safariData.biomes.forEach((biome) => {
      const safariUrl = `/locations?tab=safari&biome=${encodeURIComponent(biome.id)}`;
      biome.baseEncounters.forEach((enc) => {
        enc.pokemon.forEach((pk) => {
          if (normalizeSp(pk.pokemon) === targetName) {
            results.push({
              url: safariUrl,
              areaName: `Zona Safari: ${biome.name}`,
              region: 'Zona Safari',
              method: `${enc.method} (${enc.timeOfDay})`,
              rate: pk.rate,
              levels: pk.levels,
              kind: 'safari',
            });
          }
        });
      });

      biome.blockEncounters.forEach((be) => {
        const matchedTimes: { label: string; lv: number }[] = [];
        if (be.morning.pokemon && normalizeSp(be.morning.pokemon) === targetName) {
          matchedTimes.push({ label: 'Mañ', lv: be.morning.level });
        }
        if (be.day.pokemon && normalizeSp(be.day.pokemon) === targetName) {
          matchedTimes.push({ label: 'Día', lv: be.day.level });
        }
        if (be.night.pokemon && normalizeSp(be.night.pokemon) === targetName) {
          matchedTimes.push({ label: 'Noche', lv: be.night.level });
        }
        if (matchedTimes.length > 0) {
          const minLv = Math.min(...matchedTimes.map((t) => t.lv));
          const maxLv = Math.max(...matchedTimes.map((t) => t.lv));
          const lvStr = minLv === maxLv ? `Nv. ${minLv}` : `Nv. ${minLv}–${maxLv}`;
          const reqStr = be.requirements.map((r) => `${r.count} ${r.category}`).join(' + ');
          const timeNote = matchedTimes.length === 3 ? '' : ` (${matchedTimes.map((t) => t.label).join('/')})`;
          results.push({
            url: safariUrl,
            areaName: `Zona Safari: ${biome.name}`,
            region: 'Bloques Safari',
            method: `${be.method}${timeNote} • Req: ${reqStr}`,
            rate: 'Bloques',
            levels: lvStr,
            kind: 'safari',
          });
        }
      });
    });

    // Bug-Catching Contest (4 tables)
    const bugData = bugContestJson as unknown as BugContestData;
    bugData.tables.forEach((tbl) => {
      tbl.entries.forEach((ent) => {
        if (normalizeSp(ent.pokemon) === targetName) {
          results.push({
            url: `/locations?tab=contest&table=${encodeURIComponent(tbl.id)}`,
            areaName: `Concurso de Bichos: ${tbl.title}`,
            region: tbl.days,
            method: tbl.phase,
            rate: ent.rate,
            levels: ent.levels,
            kind: 'contest',
          });
        }
      });
    });

    return results;
  }, [sgData, statComparison]);

  // Pre-evolutions from ROM
  const preEvosFromRom = useMemo(() => {
    const res: { baseDex: number; baseName: string; methodLabel: string }[] = [];
    const allRom = romDetailsData as Record<string, any>;
    Object.entries(allRom).forEach(([bDex, info]) => {
      (info.evolutions || []).forEach((ev: any) => {
        if (ev.targetDex === dexNumber) {
          const bStat = (baseStatsData as any)[bDex];
          res.push({
            baseDex: parseInt(bDex, 10),
            baseName: bStat?.name || `#${bDex}`,
            methodLabel: ev.methodLabel,
          });
        }
      });
    });
    return res;
  }, [dexNumber]);

  // Compatible TMs list resolved with moves_rom.json (switches with activeForm)
  const compatibleTms = useMemo(() => {
    const tmIndices: number[] | undefined = activeForm ? activeForm.tms : romDetail?.tms;
    if (!tmIndices) return [];
    const tmsDef = (movesRomData as any).tms as { code: string; moveId: number }[];
    const movesMap = (movesRomData as any).moves as Record<string, RomMoveInfo>;
    return tmIndices
      .map((idx1Based) => {
        const tmObj = tmsDef[idx1Based - 1];
        if (!tmObj) return null;
        const mv = movesMap[String(tmObj.moveId)];
        return { code: tmObj.code, move: mv };
      })
      .filter(Boolean) as { code: string; move: RomMoveInfo }[];
  }, [romDetail, activeForm]);

  // Compatible Tutors resolved with tutors_rom.json + moves_rom.json
  const compatibleTutors = useMemo(() => {
    const tutorIndices: number[] = activeForm ? activeForm.tutors : (romDetail?.tutors || []);
    return tutorIndices
      .map((tIdx) => {
        const tutor = getTutorByIndex(tIdx);
        if (!tutor) return null;
        const mv = getRomMoveById(tutor.moveId);
        if (!mv) return null;
        return { tutor, move: mv };
      })
      .filter(Boolean) as { tutor: MoveTutorInfo; move: RomMoveInfo }[];
  }, [romDetail, activeForm]);

  // Egg Moves resolved with moves_rom.json
  const eggMovesList = useMemo(() => {
    const ids: number[] = romDetail?.eggMoves || [];
    return ids
      .map((mid) => getRomMoveById(mid))
      .filter(Boolean) as RomMoveInfo[];
  }, [romDetail]);

  // In-Game Trades & Loans participating (giveSpeciesId or wantSpeciesId)
  const tradesFound = useMemo(() => {
    const tData = tradesRomJson as TradesData;
    return tData.trades.filter(
      (t) => t.giveSpeciesId === dexNumber || t.wantSpeciesId === dexNumber
    );
  }, [dexNumber]);

  // Highlight set of moves added/changed in PDF
  const pdfAddedMovesSet = useMemo(() => {
    const set = new Set<string>();
    (sgData?.levelUpMoves || []).forEach((m) => {
      if (m.move) set.add(m.move.toLowerCase().replace(/[^a-z0-9]/g, ''));
    });
    return set;
  }, [sgData]);

  useEffect(() => {
    let mounted = true;
    setLoadingApi(true);
    fetchPokemonData(dexNumber).then((data) => {
      if (mounted) {
        setPokeApi(data);
        setLoadingApi(false);
      }
    });
    return () => { mounted = false; };
  }, [dexNumber]);

  if (!sgData && !romDetail && !pokeApi && !loadingApi) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Pokémon no encontrado</h2>
        <button onClick={() => navigate(-1)} className="text-amber-400 hover:underline text-sm">
          Volver a la Pokédex
        </button>
      </div>
    );
  }

  const name = sgData?.name || statComparison?.name || pokeApi?.name || `Pokémon #${dexNumber}`;
  const typeChange = activeForm ? null : (sgData?.typeChange as any);
  const romTypes: string[] = activeForm ? activeForm.types : (romDetail?.types || []);
  const activeAbilities = activeForm ? activeForm.abilities : (romDetail?.abilities || []);
  const activeLearnset = activeForm ? activeForm.learnset : (romDetail?.learnset || []);
  const activeEvYield = activeForm ? activeForm.evYield : romDetail?.evYield;
  const activeCatchRate = activeForm ? activeForm.catchRate : romDetail?.catchRate;
  const activeBaseExp = activeForm ? activeForm.baseExp : romDetail?.baseExp;
  const activeGenderRatio = activeForm ? activeForm.genderRatio : romDetail?.genderRatio;
  const activeEggCycles = activeForm ? activeForm.eggCycles : romDetail?.eggCycles;
  const activeBaseHappiness = activeForm ? activeForm.baseHappiness : romDetail?.baseHappiness;
  const activeGrowthRate = activeForm ? activeForm.growthRate : romDetail?.growthRate;
  const activeEggGroups = activeForm ? activeForm.eggGroups : romDetail?.eggGroups;
  const evYieldItems = formatEvYield(activeEvYield);
  const growthInfo = getGrowthRateInfo(activeGrowthRate);
  const eggGroupNames = getEggGroupsLabels(activeEggGroups);

  const statLabels: Record<string, string> = {
    hp: 'PS',
    attack: 'Ataque',
    defense: 'Defensa',
    spAtk: 'Atq. Especial',
    spDef: 'Def. Especial',
    speed: 'Velocidad',
    total: 'BST (Total)'
  };

  const renderEvoMethodBadge = (methodLabel: string, highlighted: boolean) => {
    const methodRes = resolveEvolutionMethod(methodLabel);

    if (methodRes.kind === 'item' && methodRes.item) {
      return (
        <NavLink
          to={methodRes.item.url}
          className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all group ${
            highlighted
              ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-500/40 hover:border-amber-300'
              : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-500/35 hover:border-amber-400'
          }`}
          title={`Clic para ver dónde conseguir ${methodRes.item.name}`}
        >
          {methodRes.item.image && (
            <img src={methodRes.item.image} alt={methodRes.item.name} className="w-5 h-5 object-contain image-pixelated shrink-0" />
          )}
          <span>{methodLabel}</span>
          <ExternalLink className="w-3 h-3 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
        </NavLink>
      );
    }

    if (methodRes.kind === 'move' && methodRes.move) {
      return (
        <button
          type="button"
          onClick={() => openMoveModal(methodRes.move!.id)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-500/35 transition-all cursor-pointer"
          title={`Ver ficha del movimiento ${methodRes.move.nameEs}`}
        >
          <Swords className="w-3.5 h-3.5 text-purple-300" />
          <span>{methodLabel}</span>
        </button>
      );
    }

    if (methodRes.kind === 'pokemon' && methodRes.pokemon) {
      return (
        <NavLink
          to={`/pokedex/${methodRes.pokemon.dexNumber}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 hover:border-amber-500/40 transition-all"
        >
          <span>{methodLabel}</span>
          <ExternalLink className="w-3 h-3" />
        </NavLink>
      );
    }

    return (
      <span
        className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
          highlighted
            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
            : 'bg-slate-900 text-slate-300 border-slate-700'
        }`}
      >
        {methodLabel}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-8 max-w-5xl mx-auto">
      {/* Navigation Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors min-w-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="sm:hidden">Volver</span>
          <span className="hidden sm:inline truncate">Volver a la Pokédex (Conservar filtros y página)</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {dexNumber > 1 && (
            <button
              onClick={() => navigate(`/pokedex/${dexNumber - 1}`)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              title="Pokémon Anterior"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="font-mono text-xs text-slate-500 font-semibold">
            #{String(dexNumber).padStart(3, '0')}
          </span>
          {dexNumber < 493 && (
            <button
              onClick={() => navigate(`/pokedex/${dexNumber + 1}`)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              title="Pokémon Siguiente"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Form Selector Banner if Pokemon has Alternate Forms */}
      {alternateForms.length > 0 && (
        <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-300 uppercase tracking-wider">
            <Layers className="w-4 h-4 text-purple-400 shrink-0" />
            <span>Selector de Forma ({alternateForms.length + 1} formas):</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setSearchParams({}, { replace: true })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                !activeForm
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              Forma Base
            </button>
            {alternateForms.map((fm) => (
              <button
                key={fm.id}
                type="button"
                onClick={() => setSearchParams({ form: fm.id }, { replace: true })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeForm?.id === fm.id
                    ? 'bg-purple-500 text-white font-bold shadow-sm'
                    : 'bg-slate-950 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {fm.formShortEs}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Header Profile Card */}
      <div className="p-4 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center md:items-start gap-5 sm:gap-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Artwork / Sprite Display */}
        <div className="w-36 sm:w-52 aspect-square shrink-0 flex items-center justify-center p-3 sm:p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 shadow-inner group">
          <img
            src={
              activeForm
                ? getOfficialArtworkUrl(activeForm.spriteId)
                : (pokeApi?.sprites.official_artwork || getOfficialArtworkUrl(dexNumber))
            }
            alt={activeForm ? `${name} (${activeForm.formNameEs})` : name}
            className="w-full h-full object-contain drop-shadow-2xl group-hover:scale-105 transition-transform"
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              if (activeForm && !img.dataset.step) {
                img.dataset.step = '1';
                img.src = getSpriteUrl(activeForm.spriteId);
              } else {
                img.src = getSpriteUrl(dexNumber);
              }
            }}
          />
        </div>

        {/* Core Info */}
        <div className="w-full min-w-0 flex-1 flex flex-col gap-3.5 sm:gap-4 text-center md:text-left">
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2 mb-1 flex-wrap">
              <span className="text-sm font-mono font-bold text-amber-400">
                #{String(dexNumber).padStart(3, '0')}
              </span>
              {romDetail?.categoryEs && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                  {romDetail.categoryEs}
                </span>
              )}
              {activeForm ? (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {activeForm.formNameEs} (ROM #{activeForm.personalId})
                </span>
              ) : sgData?.hasChanges ? (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Modificado en Sacred Gold {sgData.page > 0 ? `(Pág. ${sgData.page})` : ''}
                </span>
              ) : (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Stats y Tipos Base HGSS
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {name} {activeForm && <span className="text-lg sm:text-2xl text-purple-300 font-bold">— {activeForm.formNameEs}</span>}
            </h1>

            {romDetail?.pokedexDescEs && (
              <p className="text-xs sm:text-sm text-slate-300/90 mt-2 leading-relaxed bg-slate-950/50 border border-slate-800/70 rounded-xl p-3">
                {romDetail.pokedexDescEs}
              </p>
            )}
          </div>

          {/* Types (Exact ROM Types + Original comparison if changed) */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {typeChange?.modified ? 'Tipos (Modificados en Sacred Gold):' : 'Tipos en Sacred Gold:'}
            </span>
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              {typeChange?.modified ? (
                <>
                  <div className="flex items-center gap-1 opacity-60">
                    <span className="text-xs text-slate-500 line-through">Original:</span>
                    {typeChange.original.map((t: string) => (
                      <Badge key={t} label={t} variant="type" className="line-through opacity-70" />
                    ))}
                  </div>
                  <span className="text-amber-400 font-bold">→</span>
                  <div className="flex items-center gap-1">
                    {(romTypes.length ? romTypes : typeChange.modified).map((t: string) => (
                      <NavLink
                        key={t}
                        to={`/pokedex?type=${encodeURIComponent(t)}`}
                        title={`Ver todos los Pokémon de tipo ${t}`}
                        className="hover:scale-105 transition-transform"
                      >
                        <Badge label={t} variant="type" className="cursor-pointer" />
                      </NavLink>
                    ))}
                  </div>
                </>
              ) : (
                romTypes.map((t) => (
                  <NavLink
                    key={t}
                    to={`/pokedex?type=${encodeURIComponent(t)}`}
                    title={`Ver todos los Pokémon de tipo ${t}`}
                    className="hover:scale-105 transition-transform"
                  >
                    <Badge label={t} variant="type" className="cursor-pointer" />
                  </NavLink>
                ))
              )}
            </div>
          </div>

          {/* Abilities from ROM + Official ES Description (Bank 722) */}
          {activeAbilities.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Habilidades en Sacred Gold:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {activeAbilities.map((ab: any, idx: number) => {
                  const isAdded = activeForm
                    ? activeForm.hasAbilityChanges
                    : sgData?.abilities?.some(
                        (s) => s.toLowerCase().includes(ab.en.toLowerCase()) || ab.en.toLowerCase().includes(s.toLowerCase().split('(')[0].trim())
                      );
                  const abDesc = getAbilityInfo(ab.id)?.descriptionEs;
                  return (
                    <NavLink
                      key={idx}
                      to={`/pokedex?search=${encodeURIComponent(ab.es)}`}
                      title={`Ver todos los Pokémon con la habilidad ${ab.es}`}
                      className={`p-2.5 rounded-xl border transition-all hover:border-amber-500/50 flex flex-col gap-1 ${
                        isAdded
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-950/70 text-slate-200 border-slate-800'
                      }`}
                    >
                      <div className="text-xs font-semibold flex items-center justify-between gap-2">
                        <span>
                          {isAdded && '+ '}
                          {ab.es}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{ab.en}</span>
                      </div>
                      {abDesc && (
                        <span className="text-[11px] text-slate-400 font-normal leading-snug">
                          {abDesc}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          )}

          {/* Wild Held Items & Attributes */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800">
            {activeCatchRate !== undefined && (
              <>
                <div>
                  <span className="text-slate-500">Ratio Captura:</span>{' '}
                  <span className="text-slate-200 font-mono font-semibold">{activeCatchRate}</span>
                </div>
                <div>
                  <span className="text-slate-500">Exp. Base:</span>{' '}
                  <span className="text-amber-300 font-mono font-semibold">{activeBaseExp}</span>
                </div>
              </>
            )}
            {pokeApi && (
              <>
                <div>
                  <span className="text-slate-500">Altura:</span> <span className="text-slate-300 font-medium">{pokeApi.height} m</span>
                </div>
                <div>
                  <span className="text-slate-500">Peso:</span> <span className="text-slate-300 font-medium">{pokeApi.weight} kg</span>
                </div>
              </>
            )}
          </div>

          {/* Wild Held Items Banner */}
          {(romDetail?.wildHeldItems?.common || romDetail?.wildHeldItems?.rare) && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center md:justify-start gap-2.5 text-xs flex-wrap">
              <Package className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-slate-300 flex items-center gap-1.5 flex-wrap">
                <strong className="text-amber-300">Objeto salvaje equipado:</strong>
                {romDetail.wildHeldItems.common && (() => {
                  const target = resolveItemLink(romDetail.wildHeldItems.common);
                  return target ? (
                    <NavLink
                      to={target.url}
                      className="text-amber-200 underline decoration-amber-500/40 underline-offset-2 hover:text-white font-medium"
                      title={`Ver información de ${target.name}`}
                    >
                      50% {romDetail.wildHeldItems.common}
                    </NavLink>
                  ) : (
                    <span>50% {romDetail.wildHeldItems.common}</span>
                  );
                })()}
                {romDetail.wildHeldItems.common && romDetail.wildHeldItems.rare && <span>•</span>}
                {romDetail.wildHeldItems.rare && (() => {
                  const target = resolveItemLink(romDetail.wildHeldItems.rare);
                  return target ? (
                    <NavLink
                      to={target.url}
                      className="text-amber-200 underline decoration-amber-500/40 underline-offset-2 hover:text-white font-medium"
                      title={`Ver información de ${target.name}`}
                    >
                      5% {romDetail.wildHeldItems.rare}
                    </NavLink>
                  ) : (
                    <span>5% {romDetail.wildHeldItems.rare}</span>
                  );
                })()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Side-by-side Stats Comparison Section */}
      <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col gap-4 sm:gap-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <Zap className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Estadísticas Base: Original HGSS vs. ROM Sacred Gold
            </h2>
          </div>
          {statComparison?.hasStatChanges ? (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 self-start sm:self-auto">
              Estadísticas Rebalanceadas
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-400 self-start sm:self-auto">
              Estadísticas Estándar Gen 4
            </span>
          )}
        </div>

        {statComparison ? (
          <div className="flex flex-col gap-3">
            <div className="hidden sm:grid grid-cols-12 gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/60 px-3">
              <div className="col-span-3">Estadística</div>
              <div className="col-span-2 text-center">Original (HGSS)</div>
              <div className="col-span-2 text-center">Sacred Gold</div>
              <div className="col-span-2 text-center">Diferencia</div>
              <div className="col-span-3 text-right">Comparativa Visual</div>
            </div>

            {['hp', 'attack', 'defense', 'spAtk', 'spDef', 'speed', 'total'].map((sKey) => {
              const origVal = statComparison.originalStats[sKey] || 0;
              const sgVal = statComparison.sacredGoldStats[sKey] || 0;
              const diff = statComparison.difference[sKey] || 0;
              const isTotal = sKey === 'total';
              const maxScale = isTotal ? 700 : 160;
              const pctOrig = Math.min(100, Math.round((origVal / maxScale) * 100));
              const pctSg = Math.min(100, Math.round((sgVal / maxScale) * 100));

              return (
                <div
                  key={sKey}
                  className={`p-3 rounded-xl transition-all ${
                    isTotal
                      ? 'bg-slate-950/90 border border-slate-700/80 font-bold mt-2'
                      : 'bg-slate-950/50 border border-slate-800/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col gap-1.5 sm:grid sm:grid-cols-12 sm:gap-2 sm:items-center">
                    {/* Mobile compact single header line (< 640px) */}
                    <div className="flex sm:hidden items-center justify-between gap-2">
                      <span className={`text-xs ${isTotal ? 'text-amber-400 font-extrabold' : 'text-slate-200 font-semibold'}`}>
                        {statLabels[sKey]}
                      </span>
                      <div className="flex items-center gap-2 text-xs font-mono shrink-0">
                        <span className="text-slate-400">{origVal}</span>
                        <span className="text-slate-600">→</span>
                        <span className={diff !== 0 ? 'text-amber-300 font-bold' : 'text-slate-100 font-semibold'}>
                          {sgVal}
                        </span>
                        {diff > 0 ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            +{diff}
                          </span>
                        ) : diff < 0 ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500/15 text-red-300 border border-red-500/30">
                            {diff}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-400 border border-slate-700/60">
                            0
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Desktop (>= 640px) table columns */}
                    <div className="hidden sm:flex sm:col-span-3 items-center gap-2">
                      <span className={`text-xs ${isTotal ? 'text-amber-400 font-extrabold' : 'text-slate-300 font-medium'}`}>
                        {statLabels[sKey]}
                      </span>
                    </div>

                    <div className="hidden sm:flex sm:col-span-2 items-center justify-center text-xs font-mono">
                      <span className="text-slate-400">{origVal}</span>
                    </div>

                    <div className="hidden sm:flex sm:col-span-2 items-center justify-center text-xs font-mono">
                      <span className={diff !== 0 ? 'text-amber-300 font-bold' : 'text-slate-200'}>
                        {sgVal}
                      </span>
                    </div>

                    <div className="hidden sm:flex sm:col-span-2 items-center justify-center text-xs font-mono">
                      {diff > 0 ? (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          <TrendingUp className="w-3 h-3" />+{diff}
                        </span>
                      ) : diff < 0 ? (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-bold bg-red-500/15 text-red-300 border border-red-500/30">
                          <TrendingDown className="w-3 h-3" />{diff}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700/60">
                          <Minus className="w-3 h-3" />0
                        </span>
                      )}
                    </div>

                    <div className="sm:col-span-3 flex flex-col gap-1">
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
                        <div style={{ width: `${pctOrig}%` }} className="bg-slate-600 h-full rounded-full opacity-80" title={`Original: ${origVal}`} />
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
                        <div
                          style={{ width: `${pctSg}%` }}
                          className={`h-full rounded-full transition-all ${
                            diff > 0 ? 'bg-gradient-to-r from-emerald-500 to-amber-400' : diff < 0 ? 'bg-red-500' : 'bg-amber-400/80'
                          }`}
                          title={`Sacred Gold: ${sgVal}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-500">Datos no disponibles.</p>
        )}
      </div>

      {/* EVs, Breeding & Growth Rate Card (ROM a/0/0/2) */}
      {(romDetail || activeForm) && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <Dna className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                EVs, Crianza y Crecimiento (ROM)
              </h2>
            </div>
            {activeEggCycles === 1 && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                1 Ciclo de Eclosión en Sacred Gold
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">EVs Otorgados</span>
              <div className="flex flex-wrap gap-1.5">
                {evYieldItems.length > 0 ? (
                  evYieldItems.map((ev) => (
                    <span
                      key={ev.stat}
                      className="px-2 py-0.5 rounded-md font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    >
                      +{ev.value} {ev.stat}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400">Ninguno</span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Grupos Huevo</span>
              <span className="font-semibold text-slate-200">
                {eggGroupNames.join(' / ') || '—'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Ciclos de Eclosión</span>
              <span className="font-semibold text-slate-200 font-mono">
                {activeEggCycles !== undefined ? `${activeEggCycles} ciclo${activeEggCycles === 1 ? '' : 's'} (~${activeEggCycles * 256} pasos)` : '—'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Ratio de Género</span>
              <span className="font-semibold text-slate-200">
                {getGenderRatioLabel(activeGenderRatio)}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Amistad Base</span>
              <span className="font-semibold text-slate-200 font-mono">
                {activeBaseHappiness !== undefined ? activeBaseHappiness : '—'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Curva de Experiencia</span>
              <span className="font-semibold text-slate-200">
                {growthInfo.name} <span className="text-slate-400 font-mono text-[11px]">({growthInfo.expAt100})</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Evolutions from ROM (+ Interactive Item / Move / Pokemon Wiki Links) */}
      {(preEvosFromRom.length > 0 || (romDetail?.evolutions && romDetail.evolutions.length > 0)) && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <GitFork className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Cadena Evolutiva en Sacred Gold (ROM)
              </h2>
            </div>
            <NavLink to="/evolutions" className="text-xs text-amber-400 hover:underline">
              Ver guía de evoluciones →
            </NavLink>
          </div>

          <div className="flex flex-col gap-3">
            {preEvosFromRom.map((pe, idx) => (
              <div key={`pre-${idx}`} className="p-3 sm:p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
                  <NavLink to={`/pokedex/${pe.baseDex}`} className="flex items-center gap-2 hover:opacity-80">
                    <img src={getSpriteUrl(pe.baseDex)} alt={pe.baseName} className="w-10 h-10 object-contain" />
                    <span className="font-bold text-sm text-slate-200">{pe.baseName}</span>
                  </NavLink>
                  <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="flex items-center gap-2">
                    <img src={getSpriteUrl(dexNumber)} alt={name} className="w-10 h-10 object-contain" />
                    <span className="font-bold text-sm text-amber-300">{name}</span>
                  </div>
                </div>
                {renderEvoMethodBadge(pe.methodLabel, false)}
              </div>
            ))}

            {(romDetail?.evolutions || []).map((ev: any, idx: number) => (
              <div key={`evo-${idx}`} className="p-3 sm:p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
                  <div className="flex items-center gap-2">
                    <img src={getSpriteUrl(dexNumber)} alt={name} className="w-10 h-10 object-contain" />
                    <span className="font-bold text-sm text-slate-200">{name}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
                  <NavLink to={`/pokedex/${ev.targetDex}`} className="flex items-center gap-2 hover:opacity-80">
                    <img src={getSpriteUrl(ev.targetDex)} alt={ev.targetName} className="w-10 h-10 object-contain" />
                    <span className="font-bold text-sm text-amber-300">{ev.targetName}</span>
                  </NavLink>
                </div>
                {renderEvoMethodBadge(ev.methodLabel, true)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full ROM Level-Up Learnset */}
      {activeLearnset.length > 0 && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Swords className="w-4 h-4 text-amber-400 shrink-0" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Movimientos por Nivel Completos ({activeLearnset.length})
              </h2>
            </div>
            {sgData && sgData.levelUpMoves.length > 0 && (
              <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30 self-start sm:self-auto">
                Verde = Añadido / modificado • Clic para ver ficha del ataque
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeLearnset.map(([lv, moveId]: [number, number], idx: number) => {
              const mv = getRomMoveById(moveId);
              if (!mv) return null;
              const isAddedInSG = pdfAddedMovesSet.has(mv.nameEn.toLowerCase().replace(/[^a-z0-9]/g, ''));
              const catInfo = CATEGORY_LABELS[mv.category] || CATEGORY_LABELS.Status;

              return (
                <button
                  key={`${lv}-${moveId}-${idx}`}
                  type="button"
                  onClick={() => openMoveModal(mv.id)}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 sm:p-3 rounded-xl border transition-all text-left cursor-pointer ${
                    isAddedInSG
                      ? 'bg-emerald-950/25 border-emerald-500/35 hover:border-emerald-400'
                      : 'bg-slate-950/75 border-slate-800/80 hover:border-amber-500/40 hover:bg-slate-900/90'
                  }`}
                  title={`${mv.descriptionEs} (Clic para ver detalles y quién lo aprende)`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 w-full sm:w-auto">
                    <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 shrink-0 w-14 text-center">
                      {lv === 0 || lv === 1 ? 'Nv. 1' : `Nv. ${lv}`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-slate-100 truncate">
                        {mv.nameEs}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        {mv.nameEn}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0 pl-16 sm:pl-0">
                    <div className="flex items-center gap-1.5">
                      <Badge label={mv.type} variant="type" className="text-[9px] px-1.5 py-0" />
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${catInfo.color}`}>
                        {catInfo.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-300 w-12 text-right">
                      {mv.power > 0 ? `Pot ${mv.power}` : '—'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Full ROM TM / HM Compatibility */}
      {compatibleTms.length > 0 && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <Disc className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Compatibilidad con MTs y MOs ({compatibleTms.length})
              </h2>
            </div>
            <button
              onClick={() => setShowTms(!showTms)}
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              {showTms ? 'Contraer lista' : 'Mostrar todas las MTs/MOs'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {(showTms ? compatibleTms : compatibleTms.slice(0, 12)).map(({ code, move }) => {
              const tmLink = resolveTmLink(code);
              return (
                <div
                  key={code}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800/80 hover:border-amber-500/40 transition-colors text-xs"
                  title={move?.descriptionEs}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {tmLink ? (
                      <NavLink
                        to={tmLink.url}
                        className="font-mono font-bold text-amber-400 hover:text-amber-200 underline decoration-amber-500/40 underline-offset-2 shrink-0"
                        title={`Ver dónde conseguir ${code}`}
                      >
                        {code}
                      </NavLink>
                    ) : (
                      <span className="font-mono font-bold text-amber-400 shrink-0">{code}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => move && openMoveModal(move.id)}
                      className="text-slate-200 hover:text-amber-300 font-medium truncate text-left cursor-pointer"
                      title={`Ver ficha del ataque ${move?.nameEs}`}
                    >
                      {move?.nameEs}
                    </button>
                  </div>
                  {move && <Badge label={move.type} variant="type" className="text-[8px] px-1.5 py-0 shrink-0" />}
                </div>
              );
            })}
          </div>

          {!showTms && compatibleTms.length > 12 && (
            <button
              onClick={() => setShowTms(true)}
              className="text-xs text-slate-400 hover:text-amber-400 self-center pt-1"
            >
              Ver las {compatibleTms.length - 12} MTs/MOs restantes...
            </button>
          )}
        </div>
      )}

      {/* Compatible Move Tutors (waza_oshie.bin) */}
      {compatibleTutors.length > 0 && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-cyan-500/25 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Tutores de Movimientos Compatibles ({compatibleTutors.length})
              </h2>
            </div>
            <NavLink to="/pokedex?tab=tutors" className="text-xs text-cyan-400 hover:underline">
              Ver catálogo de 52 Tutores →
            </NavLink>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {compatibleTutors.map(({ tutor, move }) => (
              <button
                key={tutor.index}
                type="button"
                onClick={() => openMoveModal(move.id)}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800/80 hover:border-cyan-500/40 transition-colors text-left cursor-pointer group"
                title={`${move.descriptionEs} (${tutor.locationLabel})`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 truncate">
                    {move.nameEs}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {tutor.locationLabel}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge label={move.type} variant="type" className="text-[8px] px-1.5 py-0" />
                  <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                    <Coins className="w-2.5 h-2.5" />
                    {tutor.bpCost > 0 ? `${tutor.bpCost} PB` : '0 PB'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Egg Moves (data/kowaza.narc) */}
      {eggMovesList.length > 0 && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-emerald-500/25 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <Egg className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Movimientos Huevo / Egg Moves ({eggMovesList.length})
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              ROM data/kowaza.narc • Clic para ver detalles
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {eggMovesList.map((mv) => {
              const catInfo = CATEGORY_LABELS[mv.category] || CATEGORY_LABELS.Status;
              return (
                <button
                  key={mv.id}
                  type="button"
                  onClick={() => openMoveModal(mv.id)}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800/80 hover:border-emerald-500/40 transition-colors text-left cursor-pointer group"
                  title={mv.descriptionEs}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-100 group-hover:text-emerald-300 truncate">
                      {mv.nameEs}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      {mv.nameEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Badge label={mv.type} variant="type" className="text-[8px] px-1.5 py-0" />
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border ${catInfo.color}`}>
                      {catInfo.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sacred Gold Encounter Locations (including Headbutt + Exact Levels!) */}
      <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-bold text-white tracking-tight">
              Ubicaciones de Captura en Sacred Gold ({locationsFound.length})
            </h2>
          </div>
          <NavLink to="/locations" className="text-xs text-amber-400 hover:underline">
            Ver todas las rutas
          </NavLink>
        </div>

        {locationsFound.length === 0 ? (
          <p className="text-xs text-slate-500">
            No se encontraron encuentros salvajes directos en rutas o árboles (se obtiene por evolución, regalo o evento especial).
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {locationsFound.map((loc, idx) => (
              <NavLink
                key={idx}
                to={loc.url}
                className={`p-3.5 rounded-xl bg-slate-950/80 border transition-colors flex items-center justify-between gap-3 ${
                  loc.kind === 'swarm'
                    ? 'border-rose-500/30 hover:border-rose-400/60'
                    : loc.kind === 'safari'
                    ? 'border-teal-500/30 hover:border-teal-400/60'
                    : loc.kind === 'contest'
                    ? 'border-lime-500/30 hover:border-lime-400/60'
                    : 'border-slate-800 hover:border-amber-500/40'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-sm text-slate-200 flex items-center gap-1.5">
                    {loc.kind === 'headbutt' && <TreePine className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    {loc.kind === 'swarm' && <Users className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                    {loc.kind === 'safari' && <Trees className="w-3.5 h-3.5 text-teal-400 shrink-0" />}
                    {loc.kind === 'contest' && <Bug className="w-3.5 h-3.5 text-lime-400 shrink-0" />}
                    <span className="truncate">{loc.areaName}</span>
                  </h4>
                  <span className="text-xs text-slate-400 mt-0.5 block truncate">
                    {loc.method} {loc.levels && <strong className="text-amber-400 font-mono">• {loc.levels}</strong>}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`px-2 py-1 rounded-md text-xs font-bold font-mono border ${
                      loc.kind === 'swarm'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        : loc.kind === 'safari'
                        ? 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                        : loc.kind === 'contest'
                        ? 'bg-lime-500/15 text-lime-300 border-lime-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {loc.rate}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-1">{loc.region}</span>
                </div>
              </NavLink>
            ))}
          </div>
        )}
      </div>

      {/* In-Game Trades & Loans (a/1/1/2) */}
      {tradesFound.length > 0 && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-cyan-500/30 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-cyan-400 shrink-0" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Intercambios In-Game ({tradesFound.length})
              </h2>
            </div>
            <NavLink to="/trades" className="text-xs text-cyan-400 hover:underline">
              Ver todos los intercambios →
            </NavLink>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tradesFound.map((trade: InGameTrade) => {
              const isReceived = trade.giveSpeciesId === dexNumber;
              return (
                <NavLink
                  key={trade.id}
                  to={`/trades?trade=${trade.id}`}
                  className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/50 transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isReceived
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {isReceived ? 'Recibes este Pokémon' : 'Requerido en intercambio'}
                      </span>
                      {trade.givesUnionOrb && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          + Orbe Unión
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-100 group-hover:text-cyan-300 truncate">
                      {trade.wantSpecies} → {trade.giveSpecies} (&ldquo;{trade.nickname}&rdquo;)
                    </h4>
                    <span className="text-xs text-slate-400 block truncate mt-0.5">
                      {trade.location} • {trade.npc}
                    </span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-cyan-400/70 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </NavLink>
              );
            })}
          </div>
        </div>
      )}

      {/* Special Events / Gifts for this Pokemon */}
      {eventsFound.length > 0 && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-amber-500/30 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Eventos y Regalos Especiales ({eventsFound.length})
              </h2>
            </div>
            <NavLink to="/events" className="text-xs text-amber-400 hover:underline">
              Ver todos los eventos →
            </NavLink>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {eventsFound.map((ev: any) => (
              <NavLink
                key={ev.id}
                to={`/events?event=${encodeURIComponent(ev.id)}`}
                className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 transition-all flex items-start justify-between gap-3 group"
              >
                <div className="min-w-0 flex-1 flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-amber-300 group-hover:text-amber-200">
                      {ev.name}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                      {ev.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{ev.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-amber-400/70 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
              </NavLink>
            ))}
          </div>
        </div>
      )}

      {/* Boss Trainers Using this Pokemon */}
      {bossesUsing.length > 0 && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Jefes y Líderes que usan a {name} ({bossesUsing.length})
              </h2>
            </div>
            <NavLink to="/gyms" className="text-xs text-amber-400 hover:underline">
              Ver todos los jefes →
            </NavLink>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bossesUsing.map((b, idx) => (
              <NavLink
                key={`${b.trainerId}-${idx}`}
                to={`/gyms?trainer=${encodeURIComponent(b.trainerId)}`}
                className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-sm text-slate-200 group-hover:text-amber-300 truncate">
                    {b.trainerName}
                  </h4>
                  <span className="text-xs text-slate-400 block truncate">
                    {b.role} {b.ability ? `• Hab: ${b.ability}` : ''}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-2 py-1 rounded-md text-xs font-bold font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Nv. {b.level}
                  </span>
                </div>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
