export type TradeKind = 'trade' | 'special_trade' | 'gift_loan';

export interface TradeIVs {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface InGameTrade {
  id: number;
  kind: TradeKind;
  region: string;
  location: string;
  npc: string;
  giveSpeciesId: number;
  giveSpecies: string;
  wantSpeciesId: number | null;
  wantSpecies: string;
  romWantSpecies: string;
  nickname: string;
  otName: string;
  otId: number;
  otGender: 'Hombre' | 'Mujer';
  nature: string;
  ability: string;
  pid: string;
  ivs: TradeIVs;
  heldItemId: number;
  heldItem: string;
  originLanguage: string;
  givesUnionOrb: boolean;
  notes: string | null;
}

export interface TradesData {
  totalEntries: number;
  source: string;
  trades: InGameTrade[];
}
