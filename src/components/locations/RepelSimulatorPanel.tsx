import React, { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { RepelTrick, WalkSlots, WalkSlotTuple } from '../../types/location';
import { getSpriteUrl } from '../../services/pokeapi';
import { getPokemonDexNumber } from '../../utils/pokemonNames';
import { Sparkles, ShieldAlert, Sun, Moon, Sunrise, ChevronDown, ChevronUp } from 'lucide-react';

interface RepelSimulatorPanelProps {
  walkSlots: WalkSlots;
  repelTricks?: RepelTrick[];
}

type TimeKey = 'morning' | 'day' | 'night';

export const RepelSimulatorPanel: React.FC<RepelSimulatorPanelProps> = ({
  walkSlots,
  repelTricks,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeKey>('day');

  const activeSlots: WalkSlotTuple[] = walkSlots[timeOfDay] || [];
  const { minLv, maxLv } = useMemo(() => {
    const lvs = activeSlots.map((s) => s[1]);
    return {
      minLv: lvs.length ? Math.min(...lvs) : 1,
      maxLv: lvs.length ? Math.max(...lvs) : 1,
    };
  }, [activeSlots]);

  const [leadLevel, setLeadLevel] = useState<number>(maxLv);

  // Keep leadLevel within bounds when switching time of day
  const effectiveLevel = Math.max(minLv, Math.min(maxLv, leadLevel));

  const simulation = useMemo(() => {
    const surviving = activeSlots.filter(([, lv]) => lv >= effectiveLevel);
    const totalSurvival = surviving.reduce((acc, [, , r]) => acc + r, 0);

    const grouped: Record<string, { pokemon: string; rateSum: number; minLv: number; maxLv: number }> = {};
    for (const [sp, lv, rate] of surviving) {
      if (!grouped[sp]) {
        grouped[sp] = { pokemon: sp, rateSum: rate, minLv: lv, maxLv: lv };
      } else {
        grouped[sp].rateSum += rate;
        grouped[sp].minLv = Math.min(grouped[sp].minLv, lv);
        grouped[sp].maxLv = Math.max(grouped[sp].maxLv, lv);
      }
    }

    const targets = Object.values(grouped)
      .map((item) => {
        const pct = totalSurvival > 0 ? Math.round((item.rateSum * 1000) / totalSurvival) / 10 : 0;
        return {
          ...item,
          normalizedPct: pct,
          pctLabel: pct === Math.floor(pct) ? `${Math.floor(pct)}%` : `${pct}%`,
        };
      })
      .sort((a, b) => b.normalizedPct - a.normalizedPct);

    return { totalSurvival, targets };
  }, [activeSlots, effectiveLevel]);

  // Deduplicate highlight tricks for quick summary pills (show guaranteed or <= 3 targets)
  const highlightTricks = useMemo(() => {
    if (!repelTricks || repelTricks.length === 0) return [];
    // Prioritize tricks that filter down to 1-3 species
    const best = repelTricks.filter((t) => t.targets.length <= 3);
    return (best.length > 0 ? best : repelTricks).slice(0, 4);
  }, [repelTricks]);

  const applyPreset = (trick: RepelTrick) => {
    if (trick.timeOfDay.includes('Noche')) setTimeOfDay('night');
    else if (trick.timeOfDay.includes('Mañana') && !trick.timeOfDay.includes('Día')) setTimeOfDay('morning');
    else setTimeOfDay('day');
    setLeadLevel(trick.level);
    setExpanded(true);
  };

  if (minLv === maxLv && (!repelTricks || repelTricks.length === 0)) {
    return null;
  }

  return (
    <div className="p-3 sm:p-3.5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 flex flex-col gap-3">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
            Truco del Repelente (Niveles exactos ROM)
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-[11px] font-semibold text-indigo-200 transition-colors"
        >
          <span>{expanded ? 'Ocultar Simulador' : 'Simulador de Nivel'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Quick Highlight Tricks */}
      {highlightTricks.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {highlightTricks.map((t, idx) => {
            const lvRange = t.maxLeadLevel > t.level ? `Nv. ${t.level}–${t.maxLeadLevel}` : `Nv. ${t.level}`;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => applyPreset(t)}
                className="text-left px-2.5 py-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-indigo-500/25 hover:border-indigo-400/50 transition-all flex items-center gap-2 flex-wrap group"
                title="Haz clic para abrir en el simulador"
              >
                <span className="text-[11px] font-mono font-bold text-indigo-300 bg-indigo-500/15 px-1.5 py-0.5 rounded">
                  Líder {lvRange}
                </span>
                {t.timeOfDay !== 'Todo el día' && (
                  <span className="text-[10px] text-slate-400 font-medium">
                    ({t.timeOfDay})
                  </span>
                )}
                <span className="text-slate-500 text-xs">→</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {t.targets.map((tg, tidx) => {
                    const dex = getPokemonDexNumber(tg.pokemon);
                    return (
                      <span key={tidx} className="inline-flex items-center gap-1 text-xs text-slate-200 font-semibold">
                        <img
                          src={getSpriteUrl(dex)}
                          alt={tg.pokemon}
                          className="w-5 h-5 object-contain"
                          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                        />
                        <span>{tg.pokemon}</span>
                        <span className="font-mono text-[10px] text-emerald-400 font-bold">
                          {tg.rate}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Repel Simulator */}
      {expanded && (
        <div className="pt-3 border-t border-indigo-500/20 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Time selector */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-slate-400 mr-1">Horario:</span>
              {[
                { id: 'morning' as TimeKey, label: 'Mañana', icon: Sunrise },
                { id: 'day' as TimeKey, label: 'Día', icon: Sun },
                { id: 'night' as TimeKey, label: 'Noche', icon: Moon },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTimeOfDay(t.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                      timeOfDay === t.id
                        ? 'bg-indigo-500 text-white shadow-sm'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Lead Level Picker */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-slate-400 mr-1">Nivel del líder:</span>
              {Array.from({ length: maxLv - minLv + 1 }, (_, i) => minLv + i).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLeadLevel(lv)}
                  className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold transition-all ${
                    effectiveLevel === lv
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>

          {/* Simulation Result */}
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800/80 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
              <span className="text-slate-300 font-medium">
                Con líder al <strong className="text-amber-400">Nv. {effectiveLevel}</strong> y Repelente activo:
              </span>
              <span className="font-mono text-slate-400">
                Tasa paso restante: <strong className="text-indigo-300">{simulation.totalSurvival}%</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {simulation.targets.map((tg) => {
                const dex = getPokemonDexNumber(tg.pokemon);
                return (
                  <NavLink
                    key={tg.pokemon}
                    to={`/pokedex/${dex}`}
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-400/50 text-xs transition-all"
                  >
                    <img
                      src={getSpriteUrl(dex)}
                      alt={tg.pokemon}
                      className="w-6 h-6 object-contain"
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-100 leading-tight">{tg.pokemon}</span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {tg.minLv === tg.maxLv ? `Nv. ${tg.minLv}` : `Nv. ${tg.minLv}–${tg.maxLv}`}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-extrabold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded ml-1">
                      {tg.pctLabel}
                    </span>
                  </NavLink>
                );
              })}
            </div>

            {simulation.totalSurvival <= 15 && (
              <div className="flex items-center gap-1.5 text-[10px] text-amber-300/90 mt-0.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span>
                  Consejo: la probabilidad total filtrada es baja ({simulation.totalSurvival}%), por lo que tardará más pasos en salir un encuentro, ¡pero garantizas el pool mostrado!
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
