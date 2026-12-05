export interface TMItem {
  id: string;
  code: string;
  name: string;
  move: string;
  category: string;
  location: string;
  isModified: boolean;
  image: string;
}

export interface GeneralItem {
  id: string;
  name: string;
  category: string;
  isExclusiveHack?: boolean;
  location: string;
  image: string;
}

export interface ItemsData {
  totalTms: number;
  totalEvoItems: number;
  totalStones: number;
  totalKeyItems: number;
  tms: TMItem[];
  evolutionItems: GeneralItem[];
  evolutionStones: GeneralItem[];
  keyItems: GeneralItem[];
  fossils: GeneralItem[];
  otherItems: GeneralItem[];
}

export interface RomItemTmMove {
  moveId: number;
  moveEs: string;
  moveEn: string;
}

export interface RomItemEntry {
  id: number;
  nameEs: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  descriptionEs: string;
  tmMove?: RomItemTmMove;
}

export interface RomItemsCatalog {
  totalItems: number;
  items: RomItemEntry[];
}

export interface BadgeMartItem {
  itemId: number;
  nameEs: string;
  buyPrice: number;
  tier: number;
  requirement: string;
}

export interface SpecialMartItem {
  itemId: number;
  nameEs: string;
  buyPrice: number;
  tmMove?: RomItemTmMove;
}

export interface SpecialMartEntry {
  id: string;
  v8004: number;
  arm9Offset: string;
  title: string;
  region: string;
  subtitle: string;
  currency: '₽';
  items: SpecialMartItem[];
}

export interface PokeathlonShopItem {
  itemId: number;
  nameEs: string;
  pointsCost: number;
}

export interface PokeathlonShopEntry {
  id: string;
  tableIndex: number;
  arm9Offset: string;
  title: string;
  region: string;
  subtitle: string;
  currency: 'PA';
  items: PokeathlonShopItem[];
}

export interface ShopsData {
  badgeMart: {
    id: string;
    title: string;
    subtitle: string;
    currency: '₽';
    items: BadgeMartItem[];
  };
  specialMarts: SpecialMartEntry[];
  pokeathlonShops: PokeathlonShopEntry[];
}
