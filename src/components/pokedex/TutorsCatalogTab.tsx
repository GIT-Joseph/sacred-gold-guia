import React, { useMemo, useState, useEffect } from 'react';
import { getAllTutors } from '../../utils/pokemonMeta';
import { getRomMoveById } from '../../utils/pokemonMoves';
import { useWikiModal } from '../../context/WikiModalContext';
import { useHighlightTarget } from '../../hooks/useHighlightTarget';
import romDetailsData from '../../data/pokemon_rom_details.json';
import pokemonFormsData from '../../data/pokemon_forms_rom.json';
import { Badge } from '../common/Badge';
import { Search, GraduationCap, MapPin, Coins, Swords } from 'lucide-react';

interface TutorsCatalogTabProps {
  tutorParam: string | null;
}

export const TutorsCatalogTab: React.FC<TutorsCatalogTabProps> = ({ tutorParam }) => {
  const tutors = useMemo(() => getAllTutors(), []);
  const { openMoveModal } = useWikiModal();
  const [search, setSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('ALL');
  const [selectedCost, setSelectedCost] = useState<string>('ALL');

  useEffect(() => {
    if (tutorParam !== null) {
      setSearch('');
      setSelectedArea('ALL');
      setSelectedCost('ALL');
    }
  }, [tutorParam]);

  const highlightTargetId = tutorParam !== null ? `tutor-${tutorParam}` : null;
  const highlightedId = useHighlightTarget(highlightTargetId, []);

  // Precompute learner count per tutor index from pokemon_rom_details (1..493) + 12 forms
  const learnerCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    const allRom = romDetailsData as Record<string, any>;
    for (let dex = 1; dex <= 493; dex++) {
      const tList: number[] = allRom[String(dex)]?.tutors || [];
      tList.forEach((ti) => {
        counts[ti] = (counts[ti] || 0) + 1;
      });
    }
    (pokemonFormsData as any[]).forEach((fm) => {
      (fm.tutors || []).forEach((ti: number) => {
        counts[ti] = (counts[ti] || 0) + 1;
      });
    });
    return counts;
  }, []);

  const areaOptions = useMemo(() => {
    const map = new Map<number, string>();
    tutors.forEach((t) => map.set(t.areaId, t.locationLabel));
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [tutors]);

  const costOptions = useMemo(() => {
    return Array.from(new Set(tutors.map((t) => t.bpCost))).sort((a, b) => a - b);
  }, [tutors]);

  const filteredTutors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tutors.filter((t) => {
      if (selectedArea !== 'ALL' && String(t.areaId) !== selectedArea) return false;
      if (selectedCost !== 'ALL' && String(t.bpCost) !== selectedCost) return false;
      if (!q) return true;
      const mv = getRomMoveById(t.moveId);
      if (!mv) return false;
      return (
        mv.nameEs.toLowerCase().includes(q) ||
        mv.nameEn.toLowerCase().includes(q) ||
        mv.type.toLowerCase().includes(q) ||
        t.locationLabel.toLowerCase().includes(q)
      );
    });
  }, [tutors, search, selectedArea, selectedCost]);

  return (
    <div className="flex flex-col gap-6">
      {/* Info & Filters */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-300">
          <GraduationCap className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Catálogo completo de los <strong>52 Tutores de Movimientos</strong> extraídos de <code className="text-cyan-300">overlay_0001 @ 0x23AE0</code> y compatibilidad binaria de <code className="text-cyan-300">waza_oshie.bin</code> (<code className="text-cyan-300">505</code> registros). Haz clic en cualquier movimiento para ver los Pokémon compatibles.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-slate-800/60">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar movimiento tutor (ej. Puño Fuego, Enfado, Golpe Cabeza, Tierra Viva)..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-wrap">
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full sm:w-auto max-w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-semibold outline-none focus:border-cyan-500/50"
            >
              <option value="ALL">Todas las Ubicaciones</option>
              {areaOptions.map(([id, label]) => (
                <option key={id} value={String(id)}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={selectedCost}
              onChange={(e) => setSelectedCost(e.target.value)}
              className="w-full sm:w-auto max-w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-semibold outline-none focus:border-cyan-500/50"
            >
              <option value="ALL">Todos los Costes</option>
              {costOptions.map((c) => (
                <option key={c} value={String(c)}>
                  {c === 0 ? 'Gratis (0 PB)' : `${c} PB`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tutors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredTutors.map((t) => {
          const mv = getRomMoveById(t.moveId);
          if (!mv) return null;
          const domId = `tutor-${t.index}`;
          const count = learnerCounts[t.index] || 0;

          return (
            <button
              key={t.index}
              id={domId}
              type="button"
              onClick={() => openMoveModal(mv.id)}
              className={`text-left p-4 rounded-2xl bg-slate-900/50 hover:bg-slate-900 border transition-all flex flex-col justify-between gap-3 cursor-pointer group ${
                highlightedId === domId
                  ? 'border-cyan-400 ring-2 ring-cyan-400/50 shadow-lg shadow-cyan-500/20'
                  : 'border-slate-800/80 hover:border-cyan-500/40'
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono text-slate-500">
                        #{String(t.index + 1).padStart(2, '0')}
                      </span>
                      <Badge label={mv.type} variant="type" className="text-[9px] px-1.5 py-0" />
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-white group-hover:text-cyan-300 transition-colors mt-1 truncate">
                      {mv.nameEs}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">{mv.nameEn}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono font-bold border shrink-0 ${
                      t.bpCost === 0
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    <Coins className="w-3 h-3" />
                    {t.bpCost > 0 ? `${t.bpCost} PB` : 'Gratis'}
                  </span>
                </div>

                {mv.descriptionEs && (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {mv.descriptionEs}
                  </p>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-800/60 flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 text-cyan-300/90 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{t.locationLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-slate-400 shrink-0">
                  <Swords className="w-3 h-3 text-slate-500" />
                  {count} compat.
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
