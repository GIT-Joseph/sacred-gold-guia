export interface EncounterPokemon {
  pokemon: string;
  rate: string;
  minLevel?: number;
  maxLevel?: number;
  levels?: string;
}

export interface EncounterMethod {
  method: string;
  rawContent: string;
  pokemon: EncounterPokemon[];
}

export interface RepelTarget {
  pokemon: string;
  rate: string;
  rawRate: number;
}

export interface RepelTrick {
  level: number;
  maxLeadLevel: number;
  timeOfDay: string;
  survivalRate: string;
  targets: RepelTarget[];
}

export interface HeadbuttData {
  normalTrees: number;
  specialTrees: number;
  groupA: EncounterPokemon[];
  groupB: EncounterPokemon[];
  special: EncounterPokemon[];
}

// Tuple: [speciesName, level, ratePercent]
export type WalkSlotTuple = [string, number, number];

export interface WalkSlots {
  morning: WalkSlotTuple[];
  day: WalkSlotTuple[];
  night: WalkSlotTuple[];
}

export interface SwarmEncounter {
  pokemon: string;
  method: 'Caminata' | 'Surf' | 'Pesca';
  rate: string;
  minLevel?: number;
  maxLevel?: number;
  levels?: string;
  romOffset: '0xBC' | '0xBE';
}

export interface LocationArea {
  id: string;
  name: string;
  region: 'Johto' | 'Kanto';
  page: number;
  encId?: number | null;
  wildLevels: string;
  screenshot: string | null;
  encounterMethods: EncounterMethod[];
  walkSlots?: WalkSlots;
  repelTricks?: RepelTrick[];
  headbutt?: HeadbuttData;
  swarm?: SwarmEncounter;
}
