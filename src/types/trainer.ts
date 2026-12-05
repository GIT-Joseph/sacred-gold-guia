export interface TrainerPokemon {
  species: string;
  level: number;
  heldItem: string;
  ability?: string;
  iv?: number;
  attacks: string[];
  notes?: string;
}

export type TrainerCategory =
  | 'johto'
  | 'league'
  | 'kanto'
  | 'rivals'
  | 'rocket'
  | 'kimono'
  | 'stat_trainers'
  | 'story'
  | 'rematches';

export interface TrainerBattle {
  id: string;
  rawTitle: string;
  name: string;
  badge: string | null;
  specialtyType: string;
  region: 'Johto' | 'Kanto';
  role: string;
  category?: TrainerCategory;
  battleFormat?: string;
  location?: string;
  levelCap: number;
  romTrainerId?: number;
  team: TrainerPokemon[];
}
