import React from 'react';
import { NavLink } from 'react-router-dom';
import bugContestJson from '../../data/bug_contest.json';
import { BugContestData, BugContestTable } from '../../types/bugContest';
import { getSpriteUrl } from '../../services/pokeapi';
import { getPokemonDexNumber } from '../../utils/pokemonNames';
import { useHighlightTarget } from '../../hooks/useHighlightTarget';
import { Bug, Calendar, Trophy, Award } from 'lucide-react';

interface BugContestTabProps {
  tableParam: string | null;
}

export const BugContestTab: React.FC<BugContestTabProps> = ({ tableParam }) => {
  const data = bugContestJson as unknown as BugContestData;
  const highlightedId = useHighlightTarget(tableParam, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Info Banner */}
      <div className="p-4 rounded-2xl bg-lime-950/20 border border-lime-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-lime-500/15 text-lime-400 border border-lime-500/30 shrink-0">
            <Bug className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white">
              {data.locationName}
            </h2>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Se celebra los <strong>Martes, Jueves y Sábados</strong> en el Parque Nacional. Antes de obtener la Pokédex Nacional comparte la misma tabla los 3 días; tras obtenerla, cambia según el día de la semana (<code className="text-lime-300">data/mushi/mushi_encount.bin</code>).
            </p>
          </div>
        </div>
        <NavLink
          to="/locations?area=loc-22-national-park"
          className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-lime-500/40 text-xs font-semibold text-lime-300 shrink-0 self-start sm:self-auto transition-colors"
        >
          Ver Parque Nacional →
        </NavLink>
      </div>

      {/* 4 Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.tables.map((table: BugContestTable) => {
          const isPre = table.id === 'pre-national';
          return (
            <div
              key={table.id}
              id={table.id}
              className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-slate-900/50 border transition-all shadow-md flex flex-col gap-4 ${
                highlightedId === table.id
                  ? 'border-lime-400 ring-2 ring-lime-400/50 shadow-lime-500/20'
                  : 'border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {/* Table Header */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800/70">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isPre
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-lime-500/15 text-lime-300 border-lime-500/30'
                      }`}
                    >
                      {table.phase}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {table.days}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {table.title}
                  </h3>
                </div>
              </div>

              {/* Species List */}
              <div className="flex flex-col gap-2">
                {table.entries.map((ent, idx) => {
                  const dex = getPokemonDexNumber(ent.pokemon);
                  return (
                    <NavLink
                      key={idx}
                      to={`/pokedex/${dex}`}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800/80 hover:border-lime-500/40 transition-all group"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <img
                          src={getSpriteUrl(dex)}
                          alt={ent.pokemon}
                          loading="lazy"
                          className="w-7 h-7 sm:w-8 sm:h-8 object-contain group-hover:scale-110 transition-transform shrink-0"
                          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-sm text-slate-100 group-hover:text-lime-300 truncate">
                            {ent.pokemon}
                          </div>
                          <div className="text-[11px] font-mono text-emerald-400">
                            {ent.levels}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800"
                          title="Puntos base de rareza en el Concurso"
                        >
                          <Award className="w-3 h-3 text-amber-400" />
                          +{ent.scoreBonus} pts
                        </span>
                        <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/15 border border-amber-500/25 px-2 py-0.5 rounded-md w-12 text-center">
                          {ent.rate}
                        </span>
                      </div>
                    </NavLink>
                  );
                })}
              </div>

              {/* Rivals Info from mushi_trainer.bin */}
              {table.rivalPokemon.length > 0 && (
                <div className="pt-3 border-t border-slate-800/70 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Puntuaciones de Rivales (mushi_trainer.bin)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {table.rivalPokemon.map((rv, rIdx) => (
                      <span
                        key={rIdx}
                        className="text-[11px] px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-medium"
                      >
                        <strong className="text-slate-100">{rv.pokemon}</strong>{' '}
                        <span className="font-mono text-[10px] text-amber-400">
                          {rv.basePoints}–{rv.basePoints + rv.maxBonusPoints} pts
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
