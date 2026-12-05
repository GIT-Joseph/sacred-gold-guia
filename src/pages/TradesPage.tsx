import React, { useState, useMemo, useEffect } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import tradesDataRaw from '../data/trades_rom.json';
import { TradesData, InGameTrade, TradeKind } from '../types/trade';
import { getSpriteUrl } from '../services/pokeapi';
import { useHighlightTarget } from '../hooks/useHighlightTarget';
import { WikiText } from '../components/common/WikiText';
import {
  Repeat,
  Search,
  MapPin,
  Sparkles,
  AlertTriangle,
  Gift,
  ArrowRight,
  User,
  Globe,
  ShieldCheck,
} from 'lucide-react';

type TradeFilterTab = 'all' | TradeKind;

export const TradesPage: React.FC = () => {
  const data = tradesDataRaw as TradesData;
  const [searchParams, setSearchParams] = useSearchParams();
  const tradeParam = searchParams.get('trade');
  const kindParam = searchParams.get('kind') as TradeFilterTab | null;

  const [activeTab, setActiveTab] = useState<TradeFilterTab>(
    kindParam && ['all', 'trade', 'special_trade', 'gift_loan'].includes(kindParam) ? kindParam : 'all'
  );
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (tradeParam) {
      setActiveTab('all');
      setSearchTerm('');
    } else if (kindParam && ['all', 'trade', 'special_trade', 'gift_loan'].includes(kindParam)) {
      setActiveTab(kindParam);
    } else {
      setActiveTab('all');
    }
  }, [tradeParam, kindParam]);

  const highlightedId = useHighlightTarget(tradeParam ? `trade-${tradeParam}` : null, [activeTab]);

  const counts = useMemo(() => ({
    all: data.trades.length,
    trade: data.trades.filter((t) => t.kind === 'trade').length,
    special_trade: data.trades.filter((t) => t.kind === 'special_trade').length,
    gift_loan: data.trades.filter((t) => t.kind === 'gift_loan').length,
  }), [data.trades]);

  const filteredTrades = useMemo(() => {
    return data.trades.filter((t) => {
      if (activeTab !== 'all' && t.kind !== activeTab) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        t.giveSpecies.toLowerCase().includes(q) ||
        t.wantSpecies.toLowerCase().includes(q) ||
        t.nickname.toLowerCase().includes(q) ||
        t.otName.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.npc.toLowerCase().includes(q) ||
        t.heldItem.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q))
      );
    });
  }, [data.trades, activeTab, searchTerm]);

  const kindLabel = (kind: TradeKind) => {
    if (kind === 'trade') return { text: 'Intercambio NPC', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
    if (kind === 'special_trade') return { text: 'Especial / Líder', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    return { text: 'Préstamo / Regalo', cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' };
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
          <Repeat className="w-4 h-4" />
          <span>Tabla ROM a/1/1/2 + Scripts a/0/1/2 + Banco 200</span>
        </div>
        <h1 className="text-xl sm:text-4xl font-extrabold text-white tracking-tight">
          Intercambios In-Game & Préstamos ({data.totalEntries} Entradas ROM)
        </h1>
        <p className="text-slate-400 text-sm mt-2 max-w-3xl leading-relaxed">
          Todos los intercambios dentro del juego y préstamos especiales verificados directamente en la ROM de{' '}
          <strong>Sacred Gold</strong>. Incluye IVs exactos, naturaleza fija por PID, objeto equipado y si el NPC entrega el{' '}
          <NavLink to="/items?tab=evolution&item=orbe-uni-n" className="text-amber-400 hover:underline font-semibold">
            Orbe Unión
          </NavLink>{' '}
          tras completar el trato.
        </p>
      </div>

      {/* Union Orb Notice */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-amber-300">Recompensa Orbe Unión:</strong> En Sacred Gold, completar intercambios in-game entrega automáticamente un{' '}
            <strong className="text-white">Orbe Unión</strong> en la mayoría de NPCs (permite evolucionar a Pokémon de intercambio como Scizor, Steelix, Alakazam o Gengar).
          </div>
        </div>
        <NavLink
          to="/evolutions"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 shrink-0 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30"
        >
          <span>Ver Evoluciones</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </NavLink>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: 'all', label: `Todos (${counts.all})` },
            { id: 'trade', label: `Intercambios Estándar (${counts.trade})` },
            { id: 'special_trade', label: `Líderes & Especiales (${counts.special_trade})` },
            { id: 'gift_loan', label: `Préstamos Historia (${counts.gift_loan})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as TradeFilterTab);
                setSearchParams(tab.id === 'all' ? {} : { kind: tab.id }, { replace: true });
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar Pokémon, ciudad, NPC u objeto..."
            className="w-full sm:w-72 pl-9 pr-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs sm:text-sm outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* Trades Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredTrades.map((trade: InGameTrade) => {
          const domId = `trade-${trade.id}`;
          const badge = kindLabel(trade.kind);

          return (
            <section
              key={trade.id}
              id={domId}
              className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-slate-900/40 border transition-all flex flex-col gap-4 shadow-md ${
                highlightedId === domId
                  ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-amber-500/20'
                  : 'border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {/* Top Meta Row */}
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-400">
                    Slot #{trade.id}
                  </span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
                    {badge.text}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                    {trade.region}
                  </span>
                </div>
                {trade.givesUnionOrb && (
                  <NavLink
                    to="/items?tab=evolution&item=orbe-uni-n"
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 hover:bg-purple-500/25 transition-colors"
                    title="Entrega Orbe Unión al completar"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>+ Orbe Unión</span>
                  </NavLink>
                )}
              </div>

              {/* Exchange Visual */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl bg-slate-950/75 border border-slate-800/80">
                {/* Want / Offer */}
                <div className="flex flex-col items-center text-center gap-1 sm:gap-1.5 min-w-0">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                    {trade.kind === 'gift_loan' ? 'Condición' : 'Entregas'}
                  </span>
                  {trade.wantSpeciesId ? (
                    <NavLink
                      to={`/pokedex/${trade.wantSpeciesId}`}
                      className="flex flex-col items-center gap-1 group min-w-0 max-w-full"
                    >
                      <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-slate-900 border border-slate-800 p-1 flex items-center justify-center group-hover:border-amber-500/40 transition-colors">
                        <img
                          src={getSpriteUrl(trade.wantSpeciesId)}
                          alt={trade.wantSpecies}
                          loading="lazy"
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-slate-200 group-hover:text-amber-400 transition-colors truncate max-w-full">
                        {trade.wantSpecies}
                      </span>
                    </NavLink>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 py-2 min-w-0 max-w-full">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400">
                        {trade.kind === 'gift_loan' ? <Gift className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                      </div>
                      <span className="text-[11px] sm:text-xs font-semibold text-slate-300 text-center">{trade.wantSpecies}</span>
                    </div>
                  )}
                </div>

                {/* Arrow */}
                <div className="flex flex-col items-center justify-center text-amber-400 px-0.5 sm:px-1 shrink-0">
                  <Repeat className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>

                {/* Receive */}
                <NavLink
                  to={`/pokedex/${trade.giveSpeciesId}`}
                  className="flex flex-col items-center text-center gap-1 group min-w-0"
                >
                  <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">
                    Recibes
                  </span>
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-slate-900 border border-emerald-500/30 p-1 flex items-center justify-center group-hover:border-emerald-400 transition-colors">
                    <img
                      src={getSpriteUrl(trade.giveSpeciesId)}
                      alt={trade.giveSpecies}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <span className="text-xs sm:text-sm font-extrabold text-white group-hover:text-amber-400 transition-colors truncate max-w-full">
                    {trade.giveSpecies}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate max-w-full">Mote: &ldquo;{trade.nickname}&rdquo;</span>
                </NavLink>
              </div>

              {/* Location & NPC */}
              <div className="flex flex-col gap-1 text-xs text-slate-300">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{trade.location}</span>
                </div>
                <div className="flex items-start gap-2">
                  <User className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {trade.npc} • EO: <strong>{trade.otName}</strong> (ID {trade.otId}, {trade.otGender})
                  </span>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px]">Naturaleza</span>
                  <span className="font-bold text-slate-200">{trade.nature}</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px]">Habilidad</span>
                  <span className="font-bold text-slate-200">{trade.ability || 'Estándar'}</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px]">Objeto</span>
                  <span className="font-bold text-amber-300">
                    <WikiText text={trade.heldItem} />
                  </span>
                </div>
                <div className="px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <span className="text-slate-500 block text-[10px]">Idioma</span>
                  <span className="font-bold text-slate-200 inline-flex items-center gap-1">
                    <Globe className="w-3 h-3 text-cyan-400" />
                    {trade.originLanguage}
                  </span>
                </div>
              </div>

              {/* IVs */}
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                <span className="text-slate-500 font-sans font-semibold mr-1">IVs fijos:</span>
                {[
                  ['PS', trade.ivs.hp],
                  ['Atq', trade.ivs.atk],
                  ['Def', trade.ivs.def],
                  ['AtE', trade.ivs.spa],
                  ['DfE', trade.ivs.spd],
                  ['Vel', trade.ivs.spe],
                ].map(([lbl, val]) => (
                  <span
                    key={String(lbl)}
                    className={`px-1.5 py-0.5 rounded border ${
                      Number(val) === 31
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    {lbl}:{val}
                  </span>
                ))}
              </div>

              {/* ROM Notes / Discrepancies */}
              {trade.notes && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2 text-xs text-amber-200/90 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{trade.notes}</span>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
