export type ArcanaType = 'maggiore' | 'minore';

export type TarotSuit = 'maggiori' | 'bastoni' | 'coppe' | 'spade' | 'denari';

export type TarotElement = 'Fuoco' | 'Acqua' | 'Aria' | 'Terra';

export interface SymbolAnnotation {
  title: string;
  detail: string;
}

export interface TarotCard {
  id: string;
  number: number;
  roman: string;
  name: string;
  arcana: ArcanaType;
  suit: TarotSuit;
  element: TarotElement;
  astrology: string;
  archetype: string;
  septenary?: 1 | 2 | 3;
  keywordsUpright: string[];
  keywordsReversed: string[];
  meaningUpright: string;
  meaningReversed: string;
  love: string;
  work: string;
  spirituality: string;
  symbols: SymbolAnnotation[];
  cartomancySecret: string;
  reflectionQuestion: string;
  relatedIds: string[];
  imageUrl?: string;
}

export interface SpreadPosition {
  id: string;
  index: number;
  title: string;
  shortLabel: string;
  description: string;
  readingPrompt: string;
  role: 'present' | 'past' | 'future' | 'challenge' | 'root' | 'advice' | 'outcome' | 'mind' | 'heart' | 'action';
}

export interface SpreadDefinition {
  id: string;
  name: string;
  subtitle: string;
  cardCount: number;
  difficulty: 'Principiante' | 'Intermedio' | 'Approfondito';
  layout: 'single' | 'triad' | 'cross';
  teachingNote: string;
  positions: SpreadPosition[];
}

export interface DrawnCard {
  card: TarotCard;
  position: SpreadPosition;
  isReversed: boolean;
  isRevealed: boolean;
}

export interface SavedReading {
  id: string;
  createdAt: string;
  question: string;
  spreadId: string;
  spreadName: string;
  cards: {
    cardId: string;
    positionTitle: string;
    isReversed: boolean;
  }[];
  summary: string;
}

export type DignityRelation = 'amiche' | 'neutre' | 'opposte';

export interface ElementalDignityInfo {
  relation: DignityRelation;
  label: string;
  summary: string;
  readingAdvice: string;
}
