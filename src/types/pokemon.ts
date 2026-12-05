export type PokemonType = 
  | 'Normal' | 'Fire' | 'Water' | 'Grass' | 'Electric' | 'Ice'
  | 'Fighting' | 'Poison' | 'Ground' | 'Flying' | 'Psychic' | 'Bug'
  | 'Rock' | 'Ghost' | 'Dragon' | 'Steel' | 'Dark' | 'Fairy';

export interface PokemonStatChanges {
  summary: string;
  details?: Record<string, string>;
}

export interface LevelUpMove {
  level?: number;
  move?: string;
  raw?: string;
}

export interface PokemonChange {
  dexNumber: number;
  name: string;
  hasChanges: boolean;
  page: number;
  typeChange?: {
    original: string[];
    modified: string[];
  } | { raw: string } | null;
  abilities: string[];
  statChanges?: PokemonStatChanges | null;
  levelUpMoves: LevelUpMove[];
  tmCompatibility: string[];
  baseExpChange?: string | null;
  rawText: string;
}

export interface StatBlock {
  hp: number;
  attack: number;
  defense: number;
  spAtk: number;
  spDef: number;
  speed: number;
  total: number;
}

export interface EvYield {
  hp: number;
  attack: number;
  defense: number;
  spAtk: number;
  spDef: number;
  speed: number;
}

export interface RomAbilityRef {
  id: number;
  es: string;
  en: string;
}

export interface AbilityRomInfo {
  id: number;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
}

export interface PokemonRomEvolution {
  methodId: number;
  methodLabel: string;
  targetDex: number;
  targetName: string;
}

export interface PokemonRomDetail {
  types: string[];
  abilities: RomAbilityRef[];
  wildHeldItems: {
    common: string | null;
    rare: string | null;
  };
  baseExp: number;
  catchRate: number;
  learnset: [number, number][];
  tms: number[];
  evolutions: PokemonRomEvolution[];
  categoryEs: string;
  pokedexDescEs: string;
  evYield: EvYield;
  genderRatio: number;
  eggCycles: number;
  baseHappiness: number;
  growthRate: number;
  eggGroups: [number, number];
  eggMoves: number[];
  tutors: number[];
}

export interface PokemonFormRom {
  id: string;
  personalId: number;
  baseDex: number;
  spriteId: number;
  baseName: string;
  formNameEs: string;
  formShortEs: string;
  types: string[];
  abilities: RomAbilityRef[];
  originalStats: StatBlock;
  sacredGoldStats: StatBlock;
  difference: StatBlock;
  hasStatChanges: boolean;
  hasAbilityChanges: boolean;
  evYield: EvYield;
  baseExp: number;
  catchRate: number;
  genderRatio: number;
  eggCycles: number;
  baseHappiness: number;
  growthRate: number;
  eggGroups: [number, number];
  learnset: [number, number][];
  tms: number[];
  tutors: number[];
}

export interface MoveTutorInfo {
  index: number;
  moveId: number;
  bpCost: number;
  areaId: number;
  locationLabel: string;
}

export interface PokeAPIData {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: string[];
  sprites: {
    front_default: string;
    official_artwork: string;
    animated?: string;
  };
  stats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
    total: number;
  };
}
