import React, { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { X, Swords, Disc, MapPin, ShieldAlert, Sparkles, GraduationCap } from 'lucide-react';
import { getMoveBundle } from '../../utils/wikiLinks';
import { getSpriteUrl } from '../../services/pokeapi';
import { Badge } from './Badge';

interface MoveDetailModalProps {
  moveIdOrName: number | string;
  onClose: () => void;
}

const CATEGORY_MAP: Record<string, { label: string; style: string }> = {
  Physical: { label: 'Físico', style: 'text-orange-300 bg-orange-500/15 border-orange-500/30' },
  Special: { label: 'Especial', style: 'text-sky-300 bg-sky-500/15 border-sky-500/30' },
  Status: { label: 'Estado', style: 'text-slate-300 bg-slate-700/40 border-slate-600/40' },
};

export const MoveDetailModal: React.FC<MoveDetailModalProps> = ({ moveIdOrName, onClose }) => {
  const [tab, setTab] = useState<'level' | 'tm' | 'tutor' | 'bosses'>('level');

  const bundle = useMemo(() => getMoveBundle(moveIdOrName), [moveIdOrName]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!bundle) return;
    if (bundle.levelUpLearners.length > 0) {
      setTab('level');
    } else if (bundle.tmLearners.length > 0) {
      setTab('tm');
    } else if (bundle.tutorInfo) {
      setTab('tutor');
    } else {
      setTab('level');
    }
  }, [bundle]);

  if (!bundle) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}>
        <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-6 text-center" onClick={(e) => e.stopPropagation()}>
          <p className="text-sm text-slate-300">No se encontró información adicional para este movimiento en la ROM.</p>
          <button onClick={onClose} className="mt-4 px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  const { move, tmCode, tmItemTarget, tutorInfo, levelUpLearners, tmLearners, tutorLearners, bossUsers } = bundle;
  const cat = CATEGORY_MAP[move.category] || CATEGORY_MAP.Status;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] sm:max-h-[88vh] bg-slate-900 border border-slate-700/90 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-800 bg-slate-950/70 flex items-start justify-between gap-2.5 sm:gap-4">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
            <div className="p-2 sm:p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
              <Swords className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight">
                  {move.nameEs}
                </h2>
                <span className="text-xs font-mono text-slate-400">({move.nameEn})</span>
                <Badge label={move.type} variant="type" />
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${cat.style}`}>
                  {cat.label}
                </span>
              </div>
              {move.descriptionEs && (
                <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                  {move.descriptionEs}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors shrink-0"
            title="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats Strip + TM Deep Link */}
        <div className="px-4 sm:px-6 py-3 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs">
            <div className="px-2.5 sm:px-3 py-1 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 mr-1 sm:mr-1.5">Potencia:</span>
              <strong className="font-mono text-amber-300">{move.power > 0 ? move.power : '—'}</strong>
            </div>
            <div className="px-2.5 sm:px-3 py-1 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 mr-1 sm:mr-1.5">Precisión:</span>
              <strong className="font-mono text-slate-200">{move.accuracy > 0 ? `${move.accuracy}%` : '—'}</strong>
            </div>
            <div className="px-2.5 sm:px-3 py-1 rounded-lg bg-slate-950 border border-slate-800">
              <span className="text-slate-500 mr-1 sm:mr-1.5">PP:</span>
              <strong className="font-mono text-emerald-300">{move.pp}</strong>
            </div>
          </div>

          {tmItemTarget ? (
            <NavLink
              to={tmItemTarget.url}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-bold text-amber-300 transition-colors"
            >
              <Disc className="w-3.5 h-3.5" />
              <span>{tmCode} • Ver dónde se consigue</span>
            </NavLink>
          ) : tmCode ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300">
              <Disc className="w-3.5 h-3.5 text-slate-400" />
              <span>Compatible vía {tmCode}</span>
            </span>
          ) : null}
        </div>

        {/* Sub-tabs */}
        <div className="px-4 sm:px-6 pt-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none border-b border-slate-800 bg-slate-950/30">
          <button
            onClick={() => setTab('level')}
            className={`px-3 py-2 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              tab === 'level' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Por Nivel ({levelUpLearners.length})
          </button>
          {tmCode && (
            <button
              onClick={() => setTab('tm')}
              className={`px-3 py-2 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                tab === 'tm' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Por {tmCode} ({tmLearners.length})
            </button>
          )}
          {tutorInfo && (
            <button
              onClick={() => setTab('tutor')}
              className={`px-3 py-2 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                tab === 'tutor' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Por Tutor ({tutorLearners.length})
            </button>
          )}
          <button
            onClick={() => setTab('bosses')}
            className={`px-3 py-2 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
              tab === 'bosses' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Jefes que lo usan ({bossUsers.length})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'level' && (
            levelUpLearners.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                Ningún Pokémon aprende este movimiento subiendo de nivel en Sacred Gold.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {levelUpLearners.map((pk, idx) => (
                  <NavLink
                    key={`${pk.dexNumber}-${idx}`}
                    to={`/pokedex/${pk.dexNumber}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 transition-all group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={getSpriteUrl(pk.dexNumber)} alt={pk.name} loading="lazy" className="w-8 h-8 object-contain shrink-0" />
                      <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                        {pk.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded shrink-0">
                      Nv. {pk.level <= 1 ? 1 : pk.level}
                    </span>
                  </NavLink>
                ))}
              </div>
            )
          )}

          {tab === 'tm' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {tmLearners.map((pk) => (
                <NavLink
                  key={pk.dexNumber}
                  to={`/pokedex/${pk.dexNumber}`}
                  onClick={onClose}
                  className="flex items-center gap-2 p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 transition-all group"
                >
                  <img src={getSpriteUrl(pk.dexNumber)} alt={pk.name} loading="lazy" className="w-7 h-7 object-contain shrink-0" />
                  <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                    {pk.name}
                  </span>
                </NavLink>
              ))}
            </div>
          )}

          {tab === 'tutor' && tutorInfo && (
            <div className="flex flex-col gap-3">
              <div className="p-3 rounded-xl bg-cyan-950/25 border border-cyan-500/30 flex items-center justify-between gap-2 flex-wrap text-xs">
                <span className="inline-flex items-center gap-2 text-cyan-200 font-semibold">
                  <GraduationCap className="w-4 h-4 text-cyan-400" />
                  <span>{tutorInfo.locationLabel}</span>
                </span>
                <span className="font-mono font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-lg">
                  {tutorInfo.bpCost > 0 ? `${tutorInfo.bpCost} PB` : 'Gratis (0 PB)'}
                </span>
              </div>

              {tutorLearners.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Ningún Pokémon es compatible con este Tutor.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {tutorLearners.map((pk, idx) => (
                    <NavLink
                      key={`${pk.dexNumber}-${pk.formId || 'base'}-${idx}`}
                      to={pk.formId ? `/pokedex/${pk.dexNumber}?form=${encodeURIComponent(pk.formId)}` : `/pokedex/${pk.dexNumber}`}
                      onClick={onClose}
                      className="flex items-center gap-2 p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/40 transition-all group"
                    >
                      <img src={getSpriteUrl(pk.dexNumber)} alt={pk.name} loading="lazy" className="w-7 h-7 object-contain shrink-0" />
                      <span className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 truncate">
                        {pk.name}
                      </span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'bosses' && (
            bossUsers.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                Ningún jefe registrado utiliza este movimiento.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {bossUsers.map((b, idx) => (
                  <NavLink
                    key={`${b.trainerId}-${idx}`}
                    to={`/gyms?trainer=${encodeURIComponent(b.trainerId)}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 transition-all group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={getSpriteUrl(b.pokemonDex)} alt={b.pokemonName} className="w-8 h-8 object-contain shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-100 group-hover:text-amber-300 truncate">
                          {b.trainerName}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {b.pokemonName} • {b.role}
                        </div>
                      </div>
                    </div>
                    <ShieldAlert className="w-4 h-4 text-amber-400/70 shrink-0" />
                  </NavLink>
                ))}
              </div>
            )
          )}
        </div>

        {/* Footer tip */}
        <div className="px-5 py-2.5 border-t border-slate-800 bg-slate-950/60 text-[11px] text-slate-500 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Haz clic en cualquier Pokémon o Jefe para abrir su ficha en la wiki
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <MapPin className="w-3 h-3" /> ROM Sacred Gold
          </span>
        </div>
      </div>
    </div>
  );
};
