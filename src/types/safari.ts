import { EncounterPokemon } from './location';

export type SafariBlockCategory = 'Prado' | 'Arboleda' | 'Peña' | 'Agua';

export interface SafariBlockCategoryInfo {
  id: SafariBlockCategory;
  blocks: string[];
}

export interface SafariBaseEncounter {
  method: 'Hierba' | 'Surf' | 'Caña Vieja' | 'Caña Buena' | 'Supercaña';
  timeOfDay: string;
  pokemon: EncounterPokemon[];
}

export interface SafariBlockSlotSpecies {
  pokemon: string | null;
  level: number;
}

export interface SafariBlockRequirement {
  category: SafariBlockCategory;
  count: number;
}

export interface SafariBlockEncounter {
  method: 'Hierba' | 'Surf' | 'Caña Vieja' | 'Caña Buena' | 'Supercaña';
  slotIndex: number;
  morning: SafariBlockSlotSpecies;
  day: SafariBlockSlotSpecies;
  night: SafariBlockSlotSpecies;
  requirements: SafariBlockRequirement[];
}

export interface SafariBiome {
  id: string;
  index: number;
  name: string;
  hasUniqueWater: boolean;
  baseEncounters: SafariBaseEncounter[];
  blockEncounters: SafariBlockEncounter[];
}

export interface SafariZoneData {
  blockCategories: SafariBlockCategoryInfo[];
  biomes: SafariBiome[];
}
