import abilitiesRomJson from '../data/abilities_rom.json';
import tutorsRomJson from '../data/tutors_rom.json';
import pokemonFormsJson from '../data/pokemon_forms_rom.json';
import { AbilityRomInfo, EvYield, MoveTutorInfo, PokemonFormRom } from '../types/pokemon';

const abilitiesMap = abilitiesRomJson as Record<string, AbilityRomInfo>;
const tutorsList = (tutorsRomJson as { tutors: MoveTutorInfo[] }).tutors;
const formsList = pokemonFormsJson as PokemonFormRom[];

export const GENDER_RATIO_LABELS: Record<number, string> = {
  0: '100% Macho',
  31: '87.5% Macho / 12.5% Hembra',
  63: '75% Macho / 25% Hembra',
  127: '50% Macho / 50% Hembra',
  191: '25% Macho / 75% Hembra',
  223: '12.5% Macho / 87.5% Hembra',
  254: '100% Hembra',
  255: 'Sin género',
};

export const GROWTH_RATE_LABELS: Record<number, { name: string; expAt100: string }> = {
  0: { name: 'Medio-Rápido', expAt100: '1.000.000 EXP' },
  1: { name: 'Errático', expAt100: '600.000 EXP' },
  2: { name: 'Fluctuante', expAt100: '1.640.000 EXP' },
  3: { name: 'Parabólico', expAt100: '1.059.860 EXP' },
  4: { name: 'Rápido', expAt100: '800.000 EXP' },
  5: { name: 'Lento', expAt100: '1.250.000 EXP' },
};

export const EGG_GROUP_LABELS: Record<number, string> = {
  1: 'Monstruo',
  2: 'Agua 1',
  3: 'Bicho',
  4: 'Volador',
  5: 'Campo',
  6: 'Hada',
  7: 'Planta',
  8: 'Humanoide',
  9: 'Agua 3',
  10: 'Mineral',
  11: 'Amorfo',
  12: 'Agua 2',
  13: 'Ditto',
  14: 'Dragón',
  15: 'Sin cría',
};

export function getGenderRatioLabel(ratio: number | undefined): string {
  if (ratio === undefined) return 'Desconocido';
  return GENDER_RATIO_LABELS[ratio] || `Código ${ratio}`;
}

export function getGrowthRateInfo(rate: number | undefined): { name: string; expAt100: string } {
  if (rate === undefined || !GROWTH_RATE_LABELS[rate]) {
    return { name: 'Desconocido', expAt100: '—' };
  }
  return GROWTH_RATE_LABELS[rate];
}

export function getEggGroupsLabels(groups: [number, number] | number[] | undefined): string[] {
  if (!groups || groups.length === 0) return [];
  const g1 = EGG_GROUP_LABELS[groups[0]] || `Grupo ${groups[0]}`;
  if (groups.length < 2 || groups[1] === groups[0]) return [g1];
  const g2 = EGG_GROUP_LABELS[groups[1]] || `Grupo ${groups[1]}`;
  return [g1, g2];
}

export function formatEvYield(ev: EvYield | undefined): { stat: string; value: number }[] {
  if (!ev) return [];
  const pairs: { stat: string; value: number }[] = [
    { stat: 'PS', value: ev.hp },
    { stat: 'Atq', value: ev.attack },
    { stat: 'Def', value: ev.defense },
    { stat: 'At.Esp', value: ev.spAtk },
    { stat: 'Def.Esp', value: ev.spDef },
    { stat: 'Vel', value: ev.speed },
  ];
  return pairs.filter((p) => p.value > 0);
}

export function getAbilityInfo(id: number): AbilityRomInfo | null {
  return abilitiesMap[String(id)] || null;
}

export function getAllTutors(): MoveTutorInfo[] {
  return tutorsList;
}

export function getTutorByIndex(idx: number): MoveTutorInfo | null {
  return tutorsList[idx] || null;
}

export function getFormsForPokemon(baseDex: number): PokemonFormRom[] {
  return formsList.filter((f) => f.baseDex === baseDex);
}

export function getAllAlternateForms(): PokemonFormRom[] {
  return formsList;
}
