import React, { useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { getAllAlternateForms } from '../../utils/pokemonMeta';
import { getSpriteUrl } from '../../services/pokeapi';
import { Badge } from '../common/Badge';
import { Layers, Sparkles } from 'lucide-react';

export const AlternateFormsTab: React.FC = () => {
  const forms = useMemo(() => getAllAlternateForms(), []);
  const [selectedBase, setSelectedBase] = useState<string>('ALL');
  const [onlyModified, setOnlyModified] = useState(false);

  const baseGroups = useMemo(() => {
    const names: string[] = [];
    forms.forEach((f) => {
      if (!names.includes(f.baseName)) names.push(f.baseName);
    });
    return names;
  }, [forms]);

  const filteredForms = useMemo(() => {
    return forms.filter((f) => {
      if (selectedBase !== 'ALL' && f.baseName !== selectedBase) return false;
      if (onlyModified && !f.hasStatChanges && !f.hasAbilityChanges) return false;
      return true;
    });
  }, [forms, selectedBase, onlyModified]);

  const statShortLabels: { key: keyof typeof forms[0]['sacredGoldStats']; label: string }[] = [
    { key: 'hp', label: 'PS' },
    { key: 'attack', label: 'Atq' },
    { key: 'defense', label: 'Def' },
    { key: 'spAtk', label: 'AtE' },
    { key: 'spDef', label: 'DfE' },
    { key: 'speed', label: 'Vel' },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Info + Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-300">
          <Layers className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Las <strong>12 Formas Alternativas</strong> extraídas de <code className="text-purple-300">a/0/0/2</code> y <code className="text-purple-300">a/0/3/3</code> (entradas <code className="text-purple-300">496..507</code>), incluyendo los buffs de Sacred Gold en <strong>Wormadam Arena/Basura</strong> y <strong>Rotom Ventilador</strong> (116 Vel. + Electromotor).
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-1.5 flex-wrap">
            {['ALL', ...baseGroups].map((bName) => (
              <button
                key={bName}
                type="button"
                onClick={() => setSelectedBase(bName)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedBase === bName
                    ? 'bg-purple-500 text-white shadow-sm font-bold'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {bName === 'ALL' ? `Todas (${forms.length})` : bName}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyModified((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              onlyModified
                ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Solo modificadas en SG (3)</span>
          </button>
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredForms.map((fm) => {
          const isModified = fm.hasStatChanges || fm.hasAbilityChanges;
          return (
            <NavLink
              key={fm.id}
              to={`/pokedex/${fm.baseDex}?form=${encodeURIComponent(fm.id)}`}
              className={`group p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-slate-900/50 hover:bg-slate-900/90 border transition-all flex flex-col justify-between gap-3.5 sm:gap-4 hover:shadow-xl ${
                isModified
                  ? 'border-amber-500/35 hover:border-amber-400'
                  : 'border-slate-800/80 hover:border-purple-500/40'
              }`}
            >
              <div className="flex flex-col gap-3">
                {/* Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-slate-950/80 border border-slate-800 p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={getSpriteUrl(fm.spriteId)}
                        alt={fm.formNameEs}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          if (!img.dataset.fallback) {
                            img.dataset.fallback = '1';
                            img.src = getSpriteUrl(fm.baseDex);
                          }
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-mono text-slate-400">
                          #{String(fm.baseDex).padStart(3, '0')} • ROM {fm.personalId}
                        </span>
                        {isModified && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Buff SG
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-white group-hover:text-amber-300 transition-colors leading-tight mt-0.5">
                        {fm.baseName}
                      </h3>
                      <span className="text-xs font-semibold text-purple-300">
                        {fm.formNameEs}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Types + Abilities */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {fm.types.map((t) => (
                      <Badge key={t} label={t} variant="type" className="text-[10px] px-2 py-0.5" />
                    ))}
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {fm.abilities.map((ab) => (
                      <span
                        key={ab.id}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                          fm.hasAbilityChanges
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-950 text-slate-300 border-slate-800'
                        }`}
                      >
                        {ab.es}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats Summary + SG diffs */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800/80 text-center">
                  {statShortLabels.map(({ key, label }) => {
                    const val = fm.sacredGoldStats[key];
                    const diff = fm.difference[key];
                    return (
                      <div key={key} className="flex flex-col">
                        <span className="text-[9px] text-slate-500 font-bold uppercase">{label}</span>
                        <span
                          className={`text-xs font-mono font-bold ${
                            diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-red-400' : 'text-slate-200'
                          }`}
                        >
                          {val}
                        </span>
                        {diff !== 0 && (
                          <span className={`text-[9px] font-mono ${diff > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {diff > 0 ? `+${diff}` : diff}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  BST <strong className="font-mono text-amber-300">{fm.sacredGoldStats.total}</strong> • {fm.tms.length} MTs • {fm.tutors.length} Tutores
                </span>
                <span className="text-amber-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                  Ver ficha →
                </span>
              </div>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
};
