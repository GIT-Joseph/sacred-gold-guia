import React, { useState, useMemo, useEffect } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import itemsData from '../data/items.json';
import itemsRomData from '../data/items_rom.json';
import shopsRomData from '../data/shops_rom.json';
import { ItemsData, TMItem, GeneralItem, RomItemsCatalog, ShopsData } from '../types/item';
import { Package, Search, Sparkles, MapPin, Disc, Check, AlertCircle, Store, Coins, Repeat, Tag } from 'lucide-react';
import { getSpriteUrl } from '../services/pokeapi';
import { getPokemonDexNumber } from '../utils/pokemonNames';
import { getMoveTranslation } from '../utils/pokemonMoves';
import { resolveItemLink, ItemTabType } from '../utils/wikiLinks';
import { useHighlightTarget } from '../hooks/useHighlightTarget';
import { useWikiModal } from '../context/WikiModalContext';
import { WikiText } from '../components/common/WikiText';
import { Badge } from '../components/common/Badge';

const FOSSILS_LIST = [
  { name: 'Fósil Hélix', sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/helix-fossil.png', pokemon: 'Omanyte', dex: 138 },
  { name: 'Fósil Domo', sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/dome-fossil.png', pokemon: 'Kabuto', dex: 140 },
  { name: 'Fósil Raíz', sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/root-fossil.png', pokemon: 'Lileep', dex: 345 },
  { name: 'Fósil Garra', sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/claw-fossil.png', pokemon: 'Anorith', dex: 347 },
  { name: 'Fósil Cráneo', sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/skull-fossil.png', pokemon: 'Cranidos', dex: 408 },
  { name: 'Fósil Coraza', sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/armor-fossil.png', pokemon: 'Shieldon', dex: 410 },
];

export const ItemsPage: React.FC = () => {
  const data = itemsData as ItemsData;
  const catalogData = itemsRomData as RomItemsCatalog;
  const shopsData = shopsRomData as ShopsData;
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab') as ItemTabType | null;
  const itemParam = searchParams.get('item');
  const [activeTab, setActiveTab] = useState<ItemTabType>(tabParam || 'tms');
  const [search, setSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<string>('Todas');
  const [shopSection, setShopSection] = useState<'all' | 'badge' | 'marts' | 'pokeathlon'>('all');
  const { openMoveModal } = useWikiModal();

  useEffect(() => {
    const validTabs: ItemTabType[] = ['tms', 'evolution', 'stones', 'key', 'fossils', 'shops', 'catalog'];
    if (itemParam) {
      setSearch('');
      const resolved = resolveItemLink(itemParam);
      if (resolved) {
        setActiveTab(resolved.tab);
      } else if (tabParam && validTabs.includes(tabParam)) {
        setActiveTab(tabParam);
        if (tabParam === 'shops' && itemParam.startsWith('mart-')) {
          setShopSection('all');
        }
      }
    } else if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    } else {
      setActiveTab('tms');
    }
  }, [tabParam, itemParam]);

  const highlightedId = useHighlightTarget(itemParam, [activeTab]);

  const catalogCategories = useMemo(() => {
    const cats = Array.from(new Set(catalogData.items.map((i) => i.category)));
    return ['Todas', ...cats];
  }, [catalogData.items]);

  const filteredCatalog = useMemo(() => {
    return catalogData.items.filter((it) => {
      if (catalogCategory !== 'Todas' && it.category !== catalogCategory) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        it.nameEs.toLowerCase().includes(q) ||
        it.descriptionEs.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        (it.tmMove && (it.tmMove.moveEs.toLowerCase().includes(q) || it.tmMove.moveEn.toLowerCase().includes(q)))
      );
    });
  }, [catalogData.items, catalogCategory, search]);

  const filteredSpecialMarts = useMemo(() => {
    if (!search.trim()) return shopsData.specialMarts;
    const q = search.toLowerCase();
    return shopsData.specialMarts.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.region.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.items.some((it) => it.nameEs.toLowerCase().includes(q) || (it.tmMove && it.tmMove.moveEs.toLowerCase().includes(q)))
    );
  }, [shopsData.specialMarts, search]);

  const filteredPokeathlon = useMemo(() => {
    if (!search.trim()) return shopsData.pokeathlonShops;
    const q = search.toLowerCase();
    return shopsData.pokeathlonShops.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.items.some((it) => it.nameEs.toLowerCase().includes(q))
    );
  }, [shopsData.pokeathlonShops, search]);

  const filteredTms = useMemo(() => {
    return data.tms.filter((tm) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return tm.name.toLowerCase().includes(q) || tm.move.toLowerCase().includes(q) || tm.location.toLowerCase().includes(q);
    });
  }, [data.tms, search]);

  const filteredEvoItems = useMemo(() => {
    return data.evolutionItems.filter((it) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return it.name.toLowerCase().includes(q) || it.location.toLowerCase().includes(q);
    });
  }, [data.evolutionItems, search]);

  const filteredStones = useMemo(() => {
    return data.evolutionStones.filter((st) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return st.name.toLowerCase().includes(q) || st.location.toLowerCase().includes(q);
    });
  }, [data.evolutionStones, search]);

  const filteredKeyItems = useMemo(() => {
    return data.keyItems.filter((it) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return it.name.toLowerCase().includes(q) || it.location.toLowerCase().includes(q);
    });
  }, [data.keyItems, search]);

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
          <Package className="w-4 h-4" />
          <span>Documento Objetos Importantes Oficial</span>
        </div>
        <h1 className="text-xl sm:text-4xl font-extrabold text-white tracking-tight">
          Objetos Importantes, MTs & Objetos Exclusivos
        </h1>
        <p className="text-slate-400 text-sm mt-2 max-w-3xl leading-relaxed">
          Consulta las ubicaciones de las <strong>{data.totalTms} Máquinas Técnicas modificadas</strong>, todos los objetos de evolución con sus sprites oficiales, fósiles gratuitos del Centro Arqueológico y los nuevos objetos exclusivos de Sacred Gold.
        </p>
      </div>

      {/* Tabs and Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {[
            { id: 'tms', label: `Máquinas Técnicas (${data.tms.length})` },
            { id: 'evolution', label: `Objetos Evolutivos (${data.evolutionItems.length})` },
            { id: 'stones', label: `Piedras Evolutivas (${data.evolutionStones.length})` },
            { id: 'key', label: `Objetos Clave (${data.keyItems.length})` },
            { id: 'fossils', label: 'Fósiles & Especiales' },
            { id: 'shops', label: `Tiendas Poké (${shopsData.specialMarts.length + 1})` },
            { id: 'catalog', label: `Catálogo ROM (${catalogData.totalItems})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as ItemTabType);
                setSearchParams({ tab: tab.id }, { replace: true });
              }}
              className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative shrink-0 w-full lg:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar objeto o ubicación..."
            className="w-full pl-9 pr-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs sm:text-sm outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Tab: TMs (Máquinas Técnicas - Sin imágenes según lo solicitado) */}
      {activeTab === 'tms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredTms.map((tm: TMItem) => {
            const mvInfo = getMoveTranslation(tm.move);
            return (
              <div
                key={tm.id}
                id={tm.id}
                className={`p-4 rounded-2xl bg-slate-900/40 border transition-all flex flex-col justify-between gap-3 shadow-sm ${
                  highlightedId === tm.id
                    ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-amber-500/20'
                    : 'border-slate-800/80 hover:border-slate-700'
                }`}
                title={mvInfo.descriptionEs}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <Disc className="w-4 h-4 text-amber-400" />
                      <span className="font-extrabold text-sm text-white">
                        {tm.code}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {mvInfo.type && <Badge label={mvInfo.type} variant="type" className="text-[9px] px-1.5 py-0" />}
                      <button
                        type="button"
                        onClick={() => openMoveModal(tm.move)}
                        className="text-xs font-bold text-amber-300 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/25 hover:border-amber-400/50 transition-colors cursor-pointer"
                        title={`Ver detalles y Pokémon que aprenden ${tm.move}`}
                      >
                        {tm.move}
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 mt-2 leading-relaxed flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <WikiText text={tm.location} />
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-800/60 flex items-center justify-between">
                  <span>Modificada en Sacred Gold</span>
                  {mvInfo.power !== undefined && (
                    <span className="text-amber-300/90">
                      {mvInfo.power > 0 ? `Pot ${mvInfo.power}` : 'Estado'} • PP {mvInfo.pp}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab: Evolution Items (Con imágenes de sprites oficiales y exclusivos) */}
      {activeTab === 'evolution' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredEvoItems.map((it: GeneralItem) => (
            <div
              key={it.id}
              id={it.id}
              className={`p-4 rounded-2xl bg-slate-900/40 border transition-all flex flex-col justify-between gap-3 shadow-sm ${
                highlightedId === it.id
                  ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-amber-500/25 bg-amber-500/10'
                  : it.isExclusiveHack
                    ? 'border-amber-500/40 bg-amber-500/5'
                    : 'border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800/90 p-1.5 flex items-center justify-center shrink-0 shadow-inner group">
                      <img
                        src={it.image}
                        alt={it.name}
                        className="w-full h-full object-contain image-pixelated filter drop-shadow group-hover:scale-115 transition-transform"
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-white">{it.name}</h3>
                      <span className="text-[10px] text-slate-500 block">
                        {it.isExclusiveHack ? 'Objeto Exclusivo' : 'Objeto Evolutivo'}
                      </span>
                    </div>
                  </div>

                  {it.isExclusiveHack && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                      Exclusivo Hack
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-300 mt-2 leading-relaxed flex items-start gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <WikiText text={it.location} />
                </div>
              </div>

              <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
                <span>{it.category}</span>
                <div className="flex items-center gap-2">
                  {it.id === 'orbe-uni-n' && (
                    <NavLink
                      to="/trades"
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-300 hover:text-purple-200 bg-purple-500/15 px-2 py-0.5 rounded-full border border-purple-500/30"
                    >
                      <Repeat className="w-3 h-3" />
                      <span>Ver Intercambios</span>
                    </NavLink>
                  )}
                  {it.isExclusiveHack && (
                    <span className="text-amber-400 font-semibold text-[10px]">Nuevo en HGSS</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Stones (Con imágenes de sprites oficiales de piedras) */}
      {activeTab === 'stones' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredStones.map((st: GeneralItem) => (
            <div
              key={st.id}
              id={st.id}
              className={`p-4 rounded-2xl bg-slate-900/40 border transition-all flex flex-col justify-between gap-3 shadow-sm ${
                highlightedId === st.id
                  ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-amber-500/25 bg-amber-500/10'
                  : 'border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800/90 p-1.5 flex items-center justify-center shrink-0 shadow-inner group">
                    <img
                      src={st.image}
                      alt={st.name}
                      className="w-full h-full object-contain image-pixelated filter drop-shadow group-hover:scale-115 transition-transform"
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{st.name}</h3>
                    <span className="text-[10px] text-slate-500 block">Piedra Evolutiva</span>
                  </div>
                </div>

                <div className="text-xs text-slate-300 mt-2 leading-relaxed flex items-start gap-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <WikiText text={st.location} />
                </div>
              </div>

              <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/60 flex items-center justify-between">
                <span>Piedra Elemental</span>
                <span className="text-slate-400 font-mono text-[10px]">Uso directo</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Key Items (Con imágenes de sprites oficiales de objetos clave) */}
      {activeTab === 'key' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredKeyItems.map((it: GeneralItem) => (
            <div
              key={it.id}
              id={it.id}
              className={`p-5 rounded-2xl bg-slate-900/50 border flex items-start gap-4 transition-all shadow-md ${
                highlightedId === it.id
                  ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-amber-500/25'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center shrink-0 shadow-inner group">
                <img
                  src={it.image}
                  alt={it.name}
                  className="w-full h-full object-contain image-pixelated filter drop-shadow group-hover:scale-115 transition-transform"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-base text-white">{it.name}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  <WikiText text={it.location} />
                </p>
                <span className="inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  {it.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Fossils and Special */}
      {activeTab === 'fossils' && (
        <div className="flex flex-col gap-6">
          {/* Fossil Center Highlight */}
          <div
            id={data.fossils[0].id}
            className={`p-6 rounded-3xl bg-slate-900/60 border flex flex-col gap-5 shadow-lg transition-all ${
              highlightedId === data.fossils[0].id
                ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-amber-500/25'
                : 'border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Centro Arqueológico de Ciudad Trigal
                </h2>
              </div>
              <span className="text-xs font-bold text-amber-400 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
                Novedad Sacred Gold
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <WikiText text={data.fossils[0].location} />
            </p>

            {/* Fossils Sprites Grid */}
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Fósiles disponibles y Pokémon revividos (Nivel 20):
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {FOSSILS_LIST.map((fossil) => (
                  <NavLink
                    key={fossil.name}
                    to={`/pokedex/${fossil.dex}`}
                    className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col items-center text-center gap-2 group"
                    title={`Ver ficha de ${fossil.pokemon}`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 p-1 flex items-center justify-center">
                      <img
                        src={fossil.sprite}
                        alt={fossil.name}
                        className="w-full h-full object-contain image-pixelated group-hover:scale-115 transition-transform"
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-200 block truncate">
                        {fossil.name}
                      </span>
                      <span className="text-[10px] text-amber-400 font-semibold flex items-center justify-center gap-1 mt-0.5">
                        <img
                          src={getSpriteUrl(fossil.dex)}
                          alt={fossil.pokemon}
                          className="w-4 h-4 object-contain inline-block"
                        />
                        {fossil.pokemon}
                      </span>
                    </div>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>

          {/* Other Items */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
              Otros Objetos Especiales
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {data.otherItems.map((it: GeneralItem) => (
                <div
                  key={it.id}
                  id={it.id}
                  className={`p-4 rounded-2xl bg-slate-900/40 border transition-all flex items-start gap-3.5 shadow-sm ${
                    highlightedId === it.id
                      ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-amber-500/25'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800/90 p-1.5 flex items-center justify-center shrink-0 shadow-inner group">
                    <img
                      src={it.image}
                      alt={it.name}
                      className="w-full h-full object-contain image-pixelated filter drop-shadow group-hover:scale-115 transition-transform"
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">{it.name}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      <WikiText text={it.location} />
                    </p>
                    <span className="inline-block mt-1 text-[10px] text-slate-500 font-mono">{it.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Tiendas Poké (₽ + PA separados estrictamente) */}
      {activeTab === 'shops' && (
        <div className="flex flex-col gap-6">
          {/* Sub-filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/40 border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Store className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Inventarios extraídos de <code className="text-amber-300">arm9.bin</code>, scripts <code className="text-amber-300">a/0/1/2</code> y precios reales de <code className="text-amber-300">a/0/1/7</code>.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'Todo' },
                { id: 'badge', label: 'Tienda por Medallas (₽)' },
                { id: 'marts', label: `Tiendas por Ciudad (${filteredSpecialMarts.length})` },
                { id: 'pokeathlon', label: `Pokéathlon (${filteredPokeathlon.length} catálogos PA)` },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setShopSection(s.id as any)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                    shopSection === s.id
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Badge Mart */}
          {(shopSection === 'all' || shopSection === 'badge') && (
            <section className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-slate-900/40 border border-slate-800 flex flex-col gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-extrabold text-white">{shopsData.badgeMart.title}</h2>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Moneda: Pokédólares (₽)
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{shopsData.badgeMart.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {shopsData.badgeMart.items
                  .filter((it) => !search.trim() || it.nameEs.toLowerCase().includes(search.toLowerCase()) || it.requirement.toLowerCase().includes(search.toLowerCase()))
                  .map((it) => (
                    <NavLink
                      key={it.itemId}
                      to={`/items?tab=catalog&item=rom-${it.itemId}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-amber-500/40 transition-colors text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-200 block truncate">{it.nameEs}</span>
                        <span className="text-[10px] text-slate-400">{it.requirement}</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-300 shrink-0">
                        {it.buyPrice.toLocaleString('es-ES')} ₽
                      </span>
                    </NavLink>
                  ))}
              </div>
            </section>
          )}

          {/* Special City / Dept Store Marts (Pokédollars) */}
          {(shopSection === 'all' || shopSection === 'marts') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredSpecialMarts.map((mart) => (
                <section
                  key={mart.id}
                  id={mart.id}
                  className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-slate-900/40 border transition-all flex flex-col gap-3 ${
                    highlightedId === mart.id
                      ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-amber-500/25 bg-amber-500/10'
                      : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base text-white">{mart.title}</h3>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {mart.region}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{mart.subtitle}</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{mart.arm9Offset}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {mart.items.map((it, idx) => (
                      <NavLink
                        key={`${mart.id}-${it.itemId}-${idx}`}
                        to={`/items?tab=catalog&item=rom-${it.itemId}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/75 border border-slate-800/80 hover:border-amber-500/40 transition-colors text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-200 block truncate">
                            {it.nameEs}
                            {it.tmMove ? ` (${it.tmMove.moveEs})` : ''}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-emerald-300 shrink-0">
                          {it.buyPrice > 0 ? `${it.buyPrice.toLocaleString('es-ES')} ₽` : 'N/A'}
                        </span>
                      </NavLink>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Pokéathlon Athlete Points (PA) — Strictly separated from ₽ */}
          {(shopSection === 'all' || shopSection === 'pokeathlon') && (
            <section className="flex flex-col gap-4">
              <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center gap-3 text-xs text-purple-200">
                <Coins className="w-4 h-4 text-purple-400 shrink-0" />
                <span>
                  <strong>Canjes del Pokéathlon (Puntos Atleta - PA):</strong> Precios independientes de las tiendas Poké normales. Se muestran únicamente en <strong>PA</strong> según las tablas de <code className="text-purple-300">arm9.bin</code>.
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredPokeathlon.map((shop) => (
                  <section
                    key={shop.id}
                    className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-slate-900/40 border border-purple-500/20 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm text-white">{shop.title}</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">{shop.subtitle}</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">{shop.arm9Offset}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {shop.items.map((it, idx) => (
                        <NavLink
                          key={`${shop.id}-${it.itemId}-${idx}`}
                          to={`/items?tab=catalog&item=rom-${it.itemId}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/75 border border-slate-800/80 hover:border-purple-500/40 transition-colors text-xs"
                        >
                          <span className="font-semibold text-slate-200 truncate">{it.nameEs}</span>
                          <span className="font-mono font-bold text-purple-300 shrink-0">
                            {it.pointsCost.toLocaleString('es-ES')} PA
                          </span>
                        </NavLink>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Tab: Catálogo ROM de Objetos (a/0/1/7 + Bank 221/222) */}
      {activeTab === 'catalog' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {catalogCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCatalogCategory(cat)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  catalogCategory === cat
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-400">
            Mostrando <strong>{filteredCatalog.length}</strong> de {catalogData.totalItems} objetos válidos de <code className="text-amber-300">a/0/1/7</code>.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCatalog.map((it) => {
              const domId = `rom-${it.id}`;
              return (
                <div
                  key={domId}
                  id={domId}
                  className={`p-4 rounded-2xl bg-slate-900/40 border transition-all flex flex-col justify-between gap-2.5 ${
                    highlightedId === domId
                      ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-amber-500/25 bg-amber-500/10'
                      : 'border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400 shrink-0">
                          #{it.id}
                        </span>
                        <h3 className="font-bold text-sm text-white truncate">{it.nameEs}</h3>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 shrink-0 inline-flex items-center gap-1">
                        <Tag className="w-2.5 h-2.5 text-cyan-400" />
                        {it.category}
                      </span>
                    </div>

                    {it.tmMove && (
                      <button
                        type="button"
                        onClick={() => openMoveModal(it.tmMove!.moveEn)}
                        className="mt-1 mb-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300"
                      >
                        <Disc className="w-3 h-3" />
                        <span>{it.tmMove.moveEs} ({it.tmMove.moveEn})</span>
                      </button>
                    )}

                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      {it.descriptionEs || 'Sin descripción en Banco 221.'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-emerald-300">
                      {it.buyPrice > 0 ? `Compra: ${it.buyPrice.toLocaleString('es-ES')} ₽` : 'No vendible en tienda'}
                    </span>
                    {it.id === 467 ? (
                      <NavLink
                        to="/trades"
                        className="font-sans text-[10px] font-bold text-purple-300 hover:text-purple-200 underline"
                      >
                        Ver Intercambios →
                      </NavLink>
                    ) : (
                      it.sellPrice > 0 && (
                        <span className="text-slate-500">
                          Venta: {it.sellPrice.toLocaleString('es-ES')} ₽
                        </span>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
