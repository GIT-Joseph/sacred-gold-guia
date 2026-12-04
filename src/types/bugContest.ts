export interface BugContestEntry {
  pokemon: string;
  minLevel: number;
  maxLevel: number;
  levels: string;
  rate: string;
  ratePercent: number;
  scoreBonus: number;
}

export interface BugContestRival {
  pokemon: string;
  basePoints: number;
  maxBonusPoints: number;
}

export interface BugContestTable {
  id: string;
  title: string;
  phase: string;
  days: string;
  entries: BugContestEntry[];
  rivalPokemon: BugContestRival[];
}

export interface BugContestData {
  locationName: string;
  tables: BugContestTable[];
}
