export enum AppStage {
  GATE = 'GATE',
  INSCRIPTION = 'INSCRIPTION',
  HALL = 'HALL',
  DRAW = 'DRAW',
  REVELATION = 'REVELATION'
}

export enum SpreadType {
  ONE_CARD = 'One Card Insight',
  THREE_CARD = 'Past / Present / Future',
  LOVE = 'Love Arcana',
  WEALTH = 'Wealth Arcana'
}

export interface TarotCard {
  name: string;
  name_cn?: string;
  image: string; // Placeholder URL or Local Asset
  id: number;
  description?: string; // Populated by AI
}

export interface ReadingResult {
  id: string;
  cipher: string;
  cards: TarotCard[];
  interpretation: string;
}

export type Language = 'en' | 'zh';
