import React, { useEffect, useState } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import trainersData from '../data/trainers_levelcaps.json';
import { TrainerPokemon } from '../types/trainer';
import { Swords, Trophy, AlertCircle, Award, Languages, Search, ShieldCheck } from 'lucide-react';
import { getSpriteUrl } from '../services/pokeapi';
import { getPokemonDexNumber } from '../utils/pokemonNames';
import { getMoveTranslation } from '../utils/pokemonMoves';
import { resolveItemLink } from '../utils/wikiLinks';
import { useHighlightTarget } from '../hooks/useHighlightTarget';
import { useWikiModal } from '../context/WikiModalContext';

const trainerImageKeyMap: Record<string, string> = {
  'falkner': 'falkner',
  'falkner-rematch': 'falkner',
  'bugsy': 'bugsy',
  'bugsy-rematch': 'bugsy',
  'whitney': 'whitney',
  'whitney-rematch': 'whitney',
  'morty': 'morty',
  'morty-rematch': 'morty',
  'chuck': 'chuck',
  'chuck-rematch': 'chuck',
  'jasmine': 'jasmine',
  'jasmine-rematch': 'jasmine',
  'pryce': 'pryce',
  'pryce-rematch': 'pryce',
  'clair': 'clair',
  'clair-rematch': 'clair',
  'will': 'will',
  'will-rematch': 'will',
  'koga': 'koga',
  'koga-rematch': 'koga',
  'bruno': 'bruno',
  'bruno-rematch': 'bruno',
  'karen': 'karen',
  'karen-rematch': 'karen',
  'lance': 'lance',
  'lance-rematch': 'lance',
  'brock': 'brock',
  'brock-rematch': 'brock',
  'misty': 'misty',
  'misty-rematch': 'misty',
  'lt-surge': 'ltsurge',
  'lt-surge-rematch': 'ltsurge',
  'erika': 'erika',
  'erika-rematch': 'erika',
  'janine': 'janine',
  'janine-rematch': 'janine',
  'sabrina': 'sabrina',
  'sabrina-rematch': 'sabrina',
  'blaine': 'blaine',
  'blaine-rematch': 'blaine',
  'blue': 'blue',
  'blue-rematch': 'blue',
  'red': 'red',
  'lyra-battle-1': 'lyra',
  'lyra-rematch': 'lyra',
  'ethan-battle-1': 'ethan',
  'ethan-rematch': 'ethan',
  'eusine': 'eusine',
  'eusine-rematch': 'eusine',
  'proton-radio-tower': 'proton',
  'proton-slowpoke-well': 'proton',
  'proton-rematch': 'proton',
  'underground-rival-if-player-choose-cyndaquil': 'silver',
  'underground-rival-if-player-choose-chikorita': 'silver',
  'underground-rival-if-player-choose-totodile': 'silver',
  'victory-road-rival-if-player-choose-cyndaquil': 'silver',
  'victory-road-rival-if-player-choose-chikorita': 'silver',
  'victory-road-rival-if-player-choose-totodile': 'silver',
  'silver-rematch-meganium': 'silver',
  'silver-rematch-typhlosion': 'silver',
  'silver-rematch-feraligatr': 'silver',
  'cherrygrove-rival-chikorita': 'silver',
  'cherrygrove-rival-cyndaquil': 'silver',
  'cherrygrove-rival-totodile': 'silver',
  'azalea-rival-chikorita': 'silver',
  'azalea-rival-cyndaquil': 'silver',
  'azalea-rival-totodile': 'silver',
  'burned-tower-rival-bayleef': 'silver',
  'burned-tower-rival-quilava': 'silver',
  'burned-tower-rival-croconaw': 'silver',
  'mt-moon-rival-meganium': 'silver',
  'mt-moon-rival-typhlosion': 'silver',
  'mt-moon-rival-feraligatr': 'silver',
  'dragons-den-rival-meganium': 'silver',
  'dragons-den-rival-typhlosion': 'silver',
  'dragons-den-rival-feraligatr': 'silver',
  'dragons-den-lance': 'lance',
  'lance-rocket-hideout': 'lance',
  'dragons-den-clair': 'clair',
};

type GymTabId =
  | 'all'
  | 'johto'
  | 'league'
  | 'kanto'
  | 'rivals'
  | 'rocket'
  | 'kimono'
  | 'stat_trainers'
  | 'story'
  | 'rematches';

export const GymsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const trainerParam = searchParams.get('trainer');
  const [activeTab, setActiveTab] = useState<GymTabId>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [moveLang, setMoveLang] = useState<'both' | 'es' | 'en'>('both');
  const { openMoveModal } = useWikiModal();

  useEffect(() => {
    if (trainerParam) {
      const target = (trainersData as any[]).find((t) => t.id === trainerParam);
      if (target && target.category) {
        setActiveTab(target.category as GymTabId);
      } else {
        setActiveTab('all');
      }
      setSearchTerm('');
    }
  }, [trainerParam]);

  const highlightedId = useHighlightTarget(trainerParam, [activeTab]);

  const countByCategory = (cat: string) =>
    (trainersData as any[]).filter((t) => t.category === cat).length;

  const filteredTrainers = (trainersData as any[]).filter((trainer) => {
    if (activeTab !== 'all') {
      if (trainer.category) {
        if (trainer.category !== activeTab) return false;
      } else {
        return false;
      }
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = trainer.name.toLowerCase().includes(q);
      const matchRole = trainer.role.toLowerCase().includes(q);
      const matchLocation = trainer.location && trainer.location.toLowerCase().includes(q);
      const matchPokemon = trainer.team.some((p: any) => {
        const matchSpecies = p.species.toLowerCase().includes(q);
        const matchAbility = p.ability && p.ability.toLowerCase().includes(q);
        const matchAttack = p.attacks.some((a: string) => {
          const { es, en } = getMoveTranslation(a);
          return es.toLowerCase().includes(q) || en.toLowerCase().includes(q);
        });
        return matchSpecies || matchAttack || matchAbility;
      });
      const matchType = trainer.specialtyType.toLowerCase().includes(q);
      const matchBadge = trainer.badge && trainer.badge.toLowerCase().includes(q);
      return matchName || matchRole || matchLocation || matchPokemon || matchType || matchBadge;
    }

    return true;
  });

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
          <Award className="w-4 h-4" />
          <span>Level Caps Oficiales + Equipos Extraídos de la ROM</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Líderes, Rivales, Rocket, Kimono & Stat Trainers ({trainersData.length} Combates)
        </h1>
        <p className="text-slate-400 text-sm mt-2 max-w-3xl leading-relaxed">
          Consulta los <strong>Level Caps</strong> y equipos reales extraídos de la ROM: <strong>Líderes de Johto y Kanto</strong>, <strong>Alto Mando</strong>, todos los encuentros del <strong>Rival Plata</strong> (incluyendo Cerezo, Azalea, Torre Quemada, Monte Moon y Doble Tag en Guarida Dragón), <strong>Team Rocket</strong>, las <strong>7 Chicas Kimono</strong>, <strong>Stat Trainers</strong> y <strong>Revanchas del Dojo</strong>.
        </p>
      </div>

      {/* Tabs and Controls Bar */}
      <div className="flex flex-col gap-3 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'all', label: `Todos (${trainersData.length})` },
            { id: 'johto', label: `Gimnasios Johto (${countByCategory('johto')})` },
            { id: 'league', label: `Liga Pokémon (${countByCategory('league')})` },
            { id: 'kanto', label: `Kanto & Rojo (${countByCategory('kanto')})` },
            { id: 'rivals', label: `Rivales & Tag (${countByCategory('rivals')})` },
            { id: 'rocket', label: `Team Rocket (${countByCategory('rocket')})` },
            { id: 'kimono', label: `Chicas Kimono (${countByCategory('kimono')})` },
            { id: 'stat_trainers', label: `Stat Trainers (${countByCategory('stat_trainers')})` },
            { id: 'story', label: `Historia & Especiales (${countByCategory('story')})` },
            { id: 'rematches', label: `Revanchas Dojo & Liga (${countByCategory('rematches')})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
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

        {/* Search & Move Language Switcher */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por entrenador, Pokémon, habilidad o ataque (ej. 'Cintia', 'Terremoto', 'Intimidación')..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs sm:text-sm outline-none focus:border-amber-500/50"
            />
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <div className="flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-400">
              <Languages className="w-3.5 h-3.5 text-amber-400" />
              <span>Ataques:</span>
            </div>
            <button
              onClick={() => setMoveLang('both')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                moveLang === 'both' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ES + EN
            </button>
            <button
              onClick={() => setMoveLang('es')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                moveLang === 'es' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Solo ES
            </button>
            <button
              onClick={() => setMoveLang('en')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                moveLang === 'en' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Solo EN
            </button>
          </div>
        </div>
      </div>

      {/* Trainers Cards List */}
      <div className="flex flex-col gap-6">
        {filteredTrainers.map((trainer) => {
          const trainerImgFile = trainerImageKeyMap[trainer.id]
            ? `images/trainers/${trainerImageKeyMap[trainer.id]}.png`
            : null;

          return (
            <section
              key={trainer.id}
              id={trainer.id}
              className={`p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-900/40 border transition-all shadow-lg flex flex-col gap-4 sm:gap-5 ${
                highlightedId === trainer.id
                  ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-amber-500/20'
                  : 'border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {/* Trainer Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-orange-500/20 border border-amber-500/30 p-1 flex items-center justify-center shrink-0 shadow-inner group">
                    {trainerImgFile ? (
                      <img
                        src={trainerImgFile}
                        alt={trainer.name}
                        loading="lazy"
                        className="w-full h-full object-contain filter drop-shadow group-hover:scale-110 transition-transform"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Swords className="w-7 h-7 text-amber-400" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                        {trainer.name}
                      </h2>
                      {trainer.badge && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          {trainer.badge}
                        </span>
                      )}
                      <span className="text-xs text-slate-300 font-medium px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/60">
                        {trainer.specialtyType}
                      </span>
                      {trainer.battleFormat === 'Doble (Tag)' && (
                        <span className="text-xs text-cyan-300 font-semibold px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30">
                          Combate Doble Tag
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {trainer.role} • Región: {trainer.region}
                      {trainer.location ? ` • ${trainer.location}` : ''}
                    </p>
                  </div>
                </div>

                {/* Big Level Cap Highlight */}
                <div className="flex items-center gap-2.5 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/30 shrink-0">
                  <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400/90">Level Cap</span>
                    <span className="text-lg sm:text-xl font-black text-amber-400 leading-none">
                      Nv. {trainer.levelCap}
                    </span>
                  </div>
                </div>
              </div>

              {/* Team Grid */}
              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  Equipo Pokémon ({trainer.team.length} miembros)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {trainer.team.map((pk: TrainerPokemon, idx: number) => {
                    const dexNum = getPokemonDexNumber(pk.species);
                    const spriteUrl = getSpriteUrl(dexNum);

                    return (
                      <div
                        key={`${trainer.id}-${pk.species}-${idx}`}
                        className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col gap-2.5"
                      >
                        {/* Top Row: Sprite + Species/Level + Held/Ability/IV */}
                        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                          <NavLink
                            to={pk.species === 'Rotom Calor' ? '/pokedex/479?form=rotom-heat' : `/pokedex/${dexNum}`}
                            className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl bg-slate-900/80 border border-slate-800 p-1 flex items-center justify-center hover:border-amber-500/40 hover:scale-105 transition-all group"
                            title={`Ver ficha de ${pk.species}`}
                          >
                            <img
                              src={spriteUrl}
                              alt={pk.species}
                              loading="lazy"
                              className="w-full h-full object-contain filter drop-shadow group-hover:scale-110 transition-transform"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          </NavLink>

                          <div className="flex-1 min-w-0">
                            {/* Species & Level */}
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <NavLink
                                to={pk.species === 'Rotom Calor' ? '/pokedex/479?form=rotom-heat' : `/pokedex/${dexNum}`}
                                className="font-bold text-slate-200 text-sm hover:text-amber-400 transition-colors truncate"
                              >
                                {pk.species}
                              </NavLink>
                              <span className="px-2 py-0.5 rounded text-xs font-black bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                                Nv. {pk.level}
                              </span>
                            </div>

                            {/* Held Item + Ability + IV */}
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400">
                              <span className="truncate">
                                <span className="text-slate-500">Obj:</span>{' '}
                                {(() => {
                                  const heldTarget = pk.heldItem && pk.heldItem !== 'Ninguno' ? resolveItemLink(pk.heldItem) : null;
                                  if (heldTarget) {
                                    return (
                                      <NavLink
                                        to={heldTarget.url}
                                        className="text-amber-300 font-medium underline decoration-amber-500/40 underline-offset-2 hover:text-amber-200"
                                        title={`Ver ubicación de ${heldTarget.name}`}
                                      >
                                        {pk.heldItem}
                                      </NavLink>
                                    );
                                  }
                                  return (
                                    <span className={pk.heldItem === 'Ninguno' ? 'text-slate-500' : 'text-amber-300 font-medium'}>
                                      {pk.heldItem}
                                    </span>
                                  );
                                })()}
                              </span>
                              {pk.ability && (
                                <NavLink
                                  to={`/pokedex?search=${encodeURIComponent(pk.ability)}`}
                                  className="truncate inline-flex items-center gap-1 text-emerald-300/90 hover:text-emerald-200 font-medium hover:underline decoration-emerald-500/40 underline-offset-2"
                                  title={`Buscar Pokémon con la habilidad ${pk.ability}`}
                                >
                                  <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                                  {pk.ability}
                                </NavLink>
                              )}
                              {pk.iv !== undefined && (
                                <span className="font-mono text-[10px] text-slate-500">
                                  {pk.iv} IVs
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Attacks: Full width 2x2 grid */}
                        <div className="grid grid-cols-2 gap-1.5">
                          {pk.attacks.map((atk, aIdx) => {
                            const info = getMoveTranslation(atk);
                            const tooltip = info.power !== undefined
                              ? `${info.es} (${info.en}) • ${info.type} • Pot: ${info.power || '—'} • Clic para ver ficha del ataque`
                              : `${info.es} (${info.en}) • Clic para ver detalles`;

                            return (
                              <button
                                key={aIdx}
                                type="button"
                                onClick={() => openMoveModal(atk)}
                                className="px-2 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800/90 hover:border-amber-500/40 hover:bg-slate-800/90 transition-colors flex flex-col justify-center min-w-0 text-left cursor-pointer"
                                title={tooltip}
                              >
                                {moveLang === 'both' ? (
                                  <>
                                    <span className="text-[11px] font-bold text-slate-100 truncate leading-tight w-full">
                                      {info.es}
                                    </span>
                                    <span className="text-[9px] text-slate-400 font-mono truncate leading-tight w-full">
                                      {info.en}
                                    </span>
                                  </>
                                ) : moveLang === 'es' ? (
                                  <span className="text-[11px] font-bold text-slate-100 truncate leading-tight w-full">
                                    {info.es}
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-mono text-slate-200 truncate leading-tight w-full">
                                    {info.en}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {pk.notes && (
                          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-300 flex items-start gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0 mt-0.5 text-amber-400" />
                            <span>{pk.notes}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
