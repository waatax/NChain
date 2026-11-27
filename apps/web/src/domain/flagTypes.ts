export type ContinentId = 'asia' | 'europe' | 'africa' | 'americas' | 'oceania';

export type FlagColorTag =
  | 'red'
  | 'blue'
  | 'white'
  | 'yellow'
  | 'green'
  | 'black'
  | 'orange'
  | 'lightblue';

export type FlagPatternTag =
  | 'tricolor-h'
  | 'tricolor-v'
  | 'bicolor'
  | 'cross'
  | 'nordic'
  | 'star'
  | 'crescent'
  | 'sun'
  | 'emblem'
  | 'union-jack'
  | 'pan-african'
  | 'pan-arab'
  | 'pan-slavic'
  | 'stripes'
  | 'triangle'
  | 'special-shape';

export type AgePyramidType = 'expansive' | 'stationary' | 'constrictive' | 'bulge';

export interface AgePyramidBand {
  label: string;
  male: number;
  female: number;
}

export interface FlagCountry {
  code: string;
  code3: string;
  nameZh: string;
  nameEn: string;
  officialNameEn: string;
  continent: ContinentId;
  continentZh: string;
  subregionZh: string;
  tier: 1 | 2 | 3;
  capitalZh: string;
  capitalEn: string;
  languagesZh: string[];
  population: number;
  populationRank: number;
  areaKm2: number;
  areaRank: number;
  landlocked: boolean;
  lat: number;
  lng: number;
  px: number;
  py: number;
  borders: string[];
  gdpPerCapita: number | null;
  gdpPerCapitaRank: number | null;
  gdpYear?: number;
  happinessScore: number | null;
  happinessRank: number | null;
  medianAge: number | null;
  medianAgeRank: number | null;
  lifeExpectancy: number | null;
  fertilityRate: number | null;
  youthPct: number | null;
  workingPct: number | null;
  seniorPct: number | null;
  pyramidType: AgePyramidType;
  agePyramid: AgePyramidBand[];
  aspectRatio: number;
  colors: FlagColorTag[];
  patterns: FlagPatternTag[];
  confusableWith: string[];
  twinTip?: string;
  mnemonic: string;
  symbolism: string;
  highlights: string[];
}

export interface WorldMapFeature {
  code: string;
  d: string;
  bbox: [number, number, number, number];
}

export interface WorldMapData {
  width: number;
  height: number;
  features: WorldMapFeature[];
}

export interface FlagCardProgress {
  code: string;
  box: number; // 0 = new/forgot, 1-2 = learning, 3 = familiar, 4-5 = mastered
  dueAt: string;
  lastReviewedAt?: string;
  correctCount: number;
  wrongCount: number;
  streak: number;
  bookmarked: boolean;
}

export interface FlagArenaRecord {
  bestBlitzScore: number;
  bestBlitzStreak: number;
  bestTwinScore: number;
  bestMatchTimeSec: number | null;
  totalAnswered: number;
  totalCorrect: number;
  conqueredContinents: ContinentId[];
}

export type FlagReviewRating = 'forgot' | 'hard' | 'good' | 'easy';

export interface TwinFlagGroup {
  id: string;
  title: string;
  codes: string[];
  trapReason: string;
  memoryKey: string;
}
