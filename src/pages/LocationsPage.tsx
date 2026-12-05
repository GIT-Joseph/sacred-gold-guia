import React, { useState, useMemo, useEffect } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import locationsData from '../data/locations.json';
import safariZoneJson from '../data/safari_zone.json';
import bugContestJson from '../data/bug_contest.json';
import { LocationArea, EncounterMethod, EncounterPokemon } from '../types/location';
import { SafariZoneData } from '../types/safari';
import { BugContestData } from '../types/bugContest';
import {
  MapPin,
  Search,
  Sun,
  Moon,
  Compass,
  Waves,
  Fish,
  Radio,
  Mountain,
  TreePine,
  Landmark,
  Building2,
  Sparkles,
  Trees,
  Bug,
  Users,
} from 'lucide-react';
import { getSpriteUrl } from '../services/pokeapi';
import { getPokemonDexNumber } from '../utils/pokemonNames';
import { useHighlightTarget } from '../hooks/useHighlightTarget';
import { RepelSimulatorPanel } from '../components/locations/RepelSimulatorPanel';
import { SafariZoneTab } from '../components/locations/SafariZoneTab';
import { BugContestTab } from '../components/locations/BugContestTab';

type LocationTab = 'routes' | 'safari' | 'contest';

export const LocationsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const areaParam = searchParams.get('area');
  const biomeParam = searchParams.get('biome');
  const tableParam = searchParams.get('table');

  const resolveInitialTab = (): LocationTab => {
    if (tabParam === 'safari' || biomeParam) return 'safari';
    if (tabParam === 'contest' || tableParam) return 'contest';
    return 'routes';
  };

  const [activeTab, setActiveTab] = useState<LocationTab>(resolveInitialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'Johto' | 'Kanto'>('ALL');
  const [onlyRepel, setOnlyRepel] = useState(false);
  const [onlyHeadbutt, setOnlyHeadbutt] = useState(false);
  const [onlySwarm, setOnlySwarm] = useState(false);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const locationsList = locationsData as unknown as LocationArea[];
  const safariData = safariZoneJson as unknown as SafariZoneData;
  const bugData = bugContestJson as unknown as BugContestData;

  useEffect(() => {
    if (tabParam === 'safari' || biomeParam) {
      setActiveTab('safari');
    } else if (tabParam === 'contest' || tableParam) {
      setActiveTab('contest');
    } else if (tabParam === 'routes' || areaParam) {
      setActiveTab('routes');
    } else {
      setActiveTab('routes');
    }
  }, [tabParam, areaParam, biomeParam, tableParam]);

  useEffect(() => {
    if (!areaParam) return;
    setActiveTab('routes');
    setSearchTerm('');
    setSelectedRegion('ALL');
    setOnlyRepel(false);
    setOnlyHeadbutt(false);
    setOnlySwarm(false);
    const idx = locationsList.findIndex((l) => l.id === areaParam);
    if (idx >= 0) {
      setPage(Math.floor(idx / itemsPerPage) + 1);
    }
  }, [areaParam, locationsList]);

  const highlightedId = useHighlightTarget(activeTab === 'routes' ? areaParam : null, [activeTab, page]);

  const filteredLocations = useMemo(() => {
    return locationsList.filter((loc) => {
      if (selectedRegion !== 'ALL' && loc.region !== selectedRegion) {
        return false;
      }
      if (onlyRepel && (!loc.repelTricks || loc.repelTricks.length === 0)) {
        return false;
      }
      if (onlyHeadbutt && !loc.headbutt) {
        return false;
      }
      if (onlySwarm && !loc.swarm) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchName = loc.name.toLowerCase().includes(q);
        const matchPokemon = loc.encounterMethods.some((m) =>
          m.pokemon.some((p) => p.pokemon.toLowerCase().includes(q))
        );
        const matchHeadbutt =
          loc.headbutt &&
          (loc.headbutt.groupA.some((p) => p.pokemon.toLowerCase().includes(q)) ||
            loc.headbutt.groupB.some((p) => p.pokemon.toLowerCase().includes(q)) ||
            loc.headbutt.special.some((p) => p.pokemon.toLowerCase().includes(q)));
        const matchSwarm = loc.swarm && loc.swarm.pokemon.toLowerCase().includes(q);
        return matchName || matchPokemon || Boolean(matchHeadbutt) || Boolean(matchSwarm);
      }
      return true;
    });
  }, [locationsList, searchTerm, selectedRegion, onlyRepel, onlyHeadbutt, onlySwarm]);

  const totalPages = Math.max(1, Math.ceil(filteredLocations.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const paginatedLocations = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLocations.slice(start, start + itemsPerPage);
  }, [filteredLocations, currentPage]);

  const handleSelectTab = (tab: LocationTab) => {
    setActiveTab(tab);
    if (tab === 'routes') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab }, { replace: true });
    }
  };

  const getMethodIcon = (method: string) => {
    const m = method.toLowerCase();
    if (m.includes('mañana') || m.includes('día') || m.includes('morning') || m.includes('day'))
      return <Sun className="w-3.5 h-3.5 text-amber-400" />;
    if (m.includes('noche') || m.includes('night')) return <Moon className="w-3.5 h-3.5 text-indigo-400" />;
    if (m.includes('surf')) return <Waves className="w-3.5 h-3.5 text-blue-400" />;
    if (m.includes('caña') || m.includes('supercaña') || m.includes('rod'))
      return <Fish className="w-3.5 h-3.5 text-cyan-400" />;
    if (m.includes('sonido') || m.includes('radio') || m.includes('sound'))
      return <Radio className="w-3.5 h-3.5 text-purple-400" />;
    if (m.includes('cueva') || m.includes('golpe roca') || m.includes('cave') || m.includes('rock'))
      return <Mountain className="w-3.5 h-3.5 text-stone-400" />;
    if (m.includes('enjambre') || m.includes('swarm'))
      return <Users className="w-3.5 h-3.5 text-rose-400" />;
    return <Compass className="w-3.5 h-3.5 text-emerald-400" />;
  };

  const getLocationTypeInfo = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('ruta')) {
      return {
        label: 'Ruta Terrestre',
        icon: <Compass className="w-4 h-4 text-emerald-400" />,
        theme: 'from-emerald-950/40 to-slate-950',
      };
    }
    if (n.includes('ciudad') || n.includes('pueblo')) {
      return {
        label: 'Ciudad / Población',
        icon: <Landmark className="w-4 h-4 text-amber-400" />,
        theme: 'from-amber-950/40 to-slate-950',
      };
    }
    if (n.includes('cueva') || n.includes('monte') || n.includes('túnel') || n.includes('guarida')) {
      return {
        label: 'Caverna Subterránea',
        icon: <Mountain className="w-4 h-4 text-stone-400" />,
        theme: 'from-stone-900/40 to-slate-950',
      };
    }
    if (n.includes('torre')) {
      return {
        label: 'Torre Ancestral',
        icon: <Building2 className="w-4 h-4 text-orange-400" />,
        theme: 'from-orange-950/40 to-slate-950',
      };
    }
    if (n.includes('bosque') || n.includes('encinar') || n.includes('parque') || n.includes('safari')) {
      return {
        label: 'Espacio Natural / Bosque',
        icon: <TreePine className="w-4 h-4 text-teal-400" />,
        theme: 'from-teal-950/40 to-slate-950',
      };
    }
    if (n.includes('isla') || n.includes('lago') || n.includes('cataratas') || n.includes('pozo') || n.includes('paso')) {
      return {
        label: 'Área Acuática / Surf',
        icon: <Waves className="w-4 h-4 text-cyan-400" />,
        theme: 'from-cyan-950/40 to-slate-950',
      };
    }
    return {
      label: 'Hábitat Salvaje',
      icon: <MapPin className="w-4 h-4 text-amber-400" />,
      theme: 'from-slate-900 to-slate-950',
    };
  };

  const renderPokemonPill = (pk: EncounterPokemon, keyIdx: number) => {
    const dexId = getPokemonDexNumber(pk.pokemon);
    const spriteUrl = getSpriteUrl(dexId);
    const cleanSearchName = pk.pokemon.split(/[\(\/]/)[0].trim();

    return (
      <NavLink
        key={keyIdx}
        to={`/pokedex/${dexId}`}
        className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800/90 hover:border-amber-500/40 text-xs text-slate-200 hover:text-amber-300 transition-all group shadow-sm"
        title={`Ver ficha completa de ${cleanSearchName} (#${dexId})`}
      >
        <img
          src={spriteUrl}
          alt={pk.pokemon}
          loading="lazy"
          className="w-7 h-7 object-contain group-hover:scale-110 transition-transform shrink-0"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <div className="flex flex-col">
          <span className="font-semibold text-slate-200 group-hover:text-amber-300 leading-tight">
            {pk.pokemon}
          </span>
          {pk.levels && (
            <span className="text-[10px] font-mono text-emerald-400/90 font-semibold leading-tight">
              {pk.levels}
            </span>
          )}
        </div>
        <span className="font-mono text-[10px] text-amber-400 font-bold bg-amber-500/15 border border-amber-500/20 px-1.5 py-0.5 rounded">
          {pk.rate}
        </span>
      </NavLink>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
          <MapPin className="w-4 h-4" />
          <span>Datos Verificados de la ROM Sacred Gold + Ubicación Pokémon</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Ubicaciones, Zona Safari & Concurso de Bichos
        </h1>
        <p className="text-slate-400 text-sm mt-2 max-w-3xl leading-relaxed">
          Explora las <strong>{locationsList.length} zonas de Johto y Kanto</strong> con niveles exactos de la ROM, <strong>Enjambres</strong>, árboles de <strong>Cabezazo</strong>, simulador de <strong>Repelente</strong>, los <strong>{safariData.biomes.length} biomas de la Zona Safari</strong> (con requisitos de Bloques) y las <strong>{bugData.tables.length} tablas del Concurso de Bichos</strong>.
        </p>
      </div>

      {/* Subcategory Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
        <button
          type="button"
          onClick={() => handleSelectTab('routes')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'routes'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Rutas & Zonas ({locationsList.length})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('safari')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'safari'
              ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Trees className="w-4 h-4" />
          <span>Zona Safari ({safariData.biomes.length} Biomas)</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('contest')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'contest'
              ? 'bg-lime-500 text-slate-950 shadow-md shadow-lime-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Bug className="w-4 h-4" />
          <span>Concurso de Bichos ({bugData.tables.length} Tablas)</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'safari' && <SafariZoneTab biomeParam={biomeParam} />}

      {activeTab === 'contest' && <BugContestTab tableParam={tableParam} />}

      {activeTab === 'routes' && (
        <>
          {/* Filter and Search Bar */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Buscar por ruta o Pokémon (ej. 'Heracross', 'Feebas')..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs sm:text-sm outline-none focus:border-amber-500/50"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {['ALL', 'Johto', 'Kanto'].map((reg) => (
                  <button
                    key={reg}
                    onClick={() => {
                      setSelectedRegion(reg as any);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      selectedRegion === reg
                        ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {reg === 'ALL' ? 'Todas las Regiones' : reg}
                  </button>
                ))}
              </div>
            </div>

            {/* Special Mechanics Filters */}
            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-800/60">
              <span className="text-xs text-slate-500 font-medium">Filtros rápidos:</span>

              <button
                onClick={() => {
                  setOnlyRepel(!onlyRepel);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  onlyRepel ? 'bg-indigo-500 text-white shadow-sm' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Con Truco de Repelente</span>
              </button>

              <button
                onClick={() => {
                  setOnlyHeadbutt(!onlyHeadbutt);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  onlyHeadbutt
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <TreePine className="w-3.5 h-3.5" />
                <span>Con Árboles Cabezazo (Headbutt)</span>
              </button>

              <button
                onClick={() => {
                  setOnlySwarm(!onlySwarm);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  onlySwarm
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Con Enjambre</span>
              </button>

              {(onlyRepel || onlyHeadbutt || onlySwarm || selectedRegion !== 'ALL' || searchTerm) && (
                <button
                  onClick={() => {
                    setOnlyRepel(false);
                    setOnlyHeadbutt(false);
                    setOnlySwarm(false);
                    setSelectedRegion('ALL');
                    setSearchTerm('');
                    setPage(1);
                  }}
                  className="text-xs text-amber-400 hover:underline ml-auto"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          {/* Locations List */}
          <div className="flex flex-col gap-6">
            {paginatedLocations.map((loc) => {
              const validMethods = loc.encounterMethods.filter((em) => em.pokemon && em.pokemon.length > 0);
              const typeInfo = getLocationTypeInfo(loc.name);

              // Extract top unique pokemon for habitat preview (fallback to Headbutt/Swarm)
              const distinctPokemon: string[] = [];
              for (const m of validMethods) {
                for (const p of m.pokemon) {
                  const clean = p.pokemon.split(/[\(\/]/)[0].trim();
                  if (!distinctPokemon.includes(clean)) distinctPokemon.push(clean);
                  if (distinctPokemon.length >= 4) break;
                }
                if (distinctPokemon.length >= 4) break;
              }
              if (distinctPokemon.length === 0 && loc.headbutt) {
                for (const p of [...loc.headbutt.groupA, ...loc.headbutt.special]) {
                  if (!distinctPokemon.includes(p.pokemon)) distinctPokemon.push(p.pokemon);
                  if (distinctPokemon.length >= 4) break;
                }
              }

              return (
                <div
                  key={loc.id}
                  id={loc.id}
                  className={`p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/40 border transition-all shadow-md flex flex-col gap-4 sm:gap-5 ${
                    highlightedId === loc.id
                      ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-amber-500/20'
                      : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  {/* Area Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                          loc.region === 'Johto'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                        }`}
                      >
                        {loc.region[0]}
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                          {loc.name}
                        </h2>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span
                            className={`text-xs font-semibold ${
                              loc.region === 'Johto' ? 'text-amber-400/90' : 'text-cyan-400/90'
                            }`}
                          >
                            Región de {loc.region}
                          </span>
                          <span className="text-slate-600">•</span>
                          <span className="text-xs font-mono text-slate-300 font-medium">
                            Niveles salvajes: <strong className="text-amber-400">{loc.wildLevels || 'N/A'}</strong>
                          </span>
                          {loc.headbutt && (
                            <>
                              <span className="text-slate-600">•</span>
                              <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1">
                                <TreePine className="w-3 h-3" />
                                Cabezazo disponible
                              </span>
                            </>
                          )}
                          {loc.swarm && (
                            <>
                              <span className="text-slate-600">•</span>
                              <span className="text-[11px] font-semibold text-rose-400 inline-flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                Enjambre: {loc.swarm.pokemon}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono text-slate-400 self-start sm:self-auto bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                      {loc.page > 0 ? `Doc Pág. ${loc.page}` : 'Solo ROM'}
                    </span>
                  </div>

                  {/* Layout: Dedicated Habitat Card + Encounter Methods Grid */}
                  <div className="flex flex-col lg:flex-row gap-5 items-stretch">
                    {/* Pokémon Pokégear / Habitat Identity Card */}
                    <div
                      className={`w-full lg:w-72 rounded-2xl p-4 border border-slate-800 bg-gradient-to-b ${typeInfo.theme} flex flex-col justify-between gap-4 shrink-0 shadow-inner`}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-950/70 border border-slate-800 text-[11px] font-medium text-slate-300">
                            {typeInfo.icon}
                            <span>{typeInfo.label}</span>
                          </div>
                          <span className="text-[10px] font-bold tracking-wider uppercase font-mono px-2 py-0.5 rounded bg-slate-950/60 border border-slate-800 text-slate-400">
                            {loc.region}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-white mt-1 leading-tight line-clamp-2">
                          {loc.name}
                        </h3>
                      </div>

                      {/* Wild Species Preview */}
                      {distinctPokemon.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Especies Destacadas:
                          </span>
                          <div className="flex items-center gap-2">
                            {distinctPokemon.map((pName, pIdx) => {
                              const dex = getPokemonDexNumber(pName);
                              return (
                                <NavLink
                                  key={pIdx}
                                  to={`/pokedex/${dex}`}
                                  className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 p-0.5 flex items-center justify-center transition-all hover:scale-105"
                                  title={pName}
                                >
                                  <img
                                    src={getSpriteUrl(dex)}
                                    alt={pName}
                                    loading="lazy"
                                    className="w-full h-full object-contain filter drop-shadow"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none';
                                    }}
                                  />
                                </NavLink>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Habitat Status Footer */}
                      <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Niveles:</span>
                        <span className="font-mono font-bold text-amber-400">{loc.wildLevels || 'Varios'}</span>
                      </div>
                    </div>

                    {/* Encounters Grid + Swarm + Repel Simulator + Headbutt */}
                    <div className="flex-1 min-w-0 w-full flex flex-col gap-3">
                      {validMethods.map((em: EncounterMethod, emIdx: number) => (
                        <div
                          key={emIdx}
                          className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/70 shadow-sm"
                        >
                          <div className="flex items-center gap-2 mb-2.5 pb-1.5 border-b border-slate-800/50">
                            {getMethodIcon(em.method)}
                            <span className="font-semibold text-xs text-slate-200">{em.method}</span>
                            <span className="text-[10px] font-mono text-slate-500 ml-auto">
                              {em.pokemon.length} especie{em.pokemon.length !== 1 ? 's' : ''}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {em.pokemon.map((pk, pkIdx) => renderPokemonPill(pk, pkIdx))}
                          </div>
                        </div>
                      ))}

                      {/* Separate Visual Block for Enjambre / Manada */}
                      {loc.swarm && (
                        <div className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/30 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between pb-1.5 border-b border-rose-500/20 gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-rose-400" />
                              <span className="font-bold text-xs text-rose-300 uppercase tracking-wider">
                                Enjambre / Manada ({loc.swarm.method})
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-rose-300/80 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
                              Radio Pokégear • a/0/3/7 @ {loc.swarm.romOffset}
                            </span>
                          </div>

                          <div className="flex items-center justify-between flex-wrap gap-3">
                            {renderPokemonPill(
                              {
                                pokemon: loc.swarm.pokemon,
                                rate: loc.swarm.rate,
                                minLevel: loc.swarm.minLevel,
                                maxLevel: loc.swarm.maxLevel,
                                levels: loc.swarm.levels,
                              },
                              0
                            )}
                            <span className="text-[11px] text-slate-400">
                              Reemplaza las ranuras principales cuando el Prof. Oak anuncia manada en esta zona.
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Interactive Repel Trick Panel */}
                      {loc.walkSlots && (
                        <RepelSimulatorPanel walkSlots={loc.walkSlots} repelTricks={loc.repelTricks} />
                      )}

                      {/* Headbutt Trees Section */}
                      {loc.headbutt && (
                        <div className="p-3.5 rounded-2xl bg-emerald-950/15 border border-emerald-500/25 flex flex-col gap-3">
                          <div className="flex items-center justify-between pb-1.5 border-b border-emerald-500/20">
                            <div className="flex items-center gap-2">
                              <TreePine className="w-4 h-4 text-emerald-400" />
                              <span className="font-semibold text-xs text-emerald-300">
                                Árboles de Cabezazo (Headbutt)
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-emerald-400/80">
                              {loc.headbutt.normalTrees} árboles normales
                              {loc.headbutt.specialTrees > 0 ? ` + ${loc.headbutt.specialTrees} especiales` : ''}
                            </span>
                          </div>

                          <div className="flex flex-col gap-2.5">
                            {loc.headbutt.groupA.length > 0 && (
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Grupo A (Árboles Estándar):
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {loc.headbutt.groupA.map((pk, i) => renderPokemonPill(pk, i))}
                                </div>
                              </div>
                            )}

                            {loc.headbutt.groupB.length > 0 && (
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Grupo B (Árboles Secundarios / Alternos):
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {loc.headbutt.groupB.map((pk, i) => renderPokemonPill(pk, i))}
                                </div>
                              </div>
                            )}

                            {loc.headbutt.special.length > 0 && (
                              <div className="flex flex-col gap-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                                  Árboles Especiales (Raros):
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {loc.headbutt.special.map((pk, i) => renderPokemonPill(pk, i))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <span className="text-xs text-slate-400">
                Mostrando {(currentPage - 1) * itemsPerPage + 1} -{' '}
                {Math.min(currentPage * itemsPerPage, filteredLocations.length)} de {filteredLocations.length} Zonas
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 disabled:opacity-40 hover:bg-slate-800 transition-colors"
                >
                  Anterior
                </button>
                <span className="text-xs text-slate-400 font-medium px-2">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 disabled:opacity-40 hover:bg-slate-800 transition-colors"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
