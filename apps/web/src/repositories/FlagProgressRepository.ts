import {
  ContinentId,
  FlagArenaRecord,
  FlagCardProgress,
  FlagCountry,
  FlagReviewRating,
  WorldMapData,
} from '../domain/flagTypes';

const PROGRESS_KEY = 'nchain.flags.progress.v1';
const ARENA_KEY = 'nchain.flags.arena.v1';

const DEFAULT_ARENA: FlagArenaRecord = {
  bestBlitzScore: 0,
  bestBlitzStreak: 0,
  bestTwinScore: 0,
  bestMatchTimeSec: null,
  totalAnswered: 0,
  totalCorrect: 0,
  conqueredContinents: [],
};

export class FlagRepository {
  private static instance: FlagRepository;
  private countries: FlagCountry[] = [];
  private countryMap: Map<string, FlagCountry> = new Map();
  private worldMap: WorldMapData | null = null;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private progressMap: Record<string, FlagCardProgress> = {};
  private arena: FlagArenaRecord = { ...DEFAULT_ARENA };

  private constructor() {
    this.loadLocal();
  }

  public static getInstance(): FlagRepository {
    if (!FlagRepository.instance) {
      FlagRepository.instance = new FlagRepository();
    }
    return FlagRepository.instance;
  }

  private loadLocal(): void {
    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        const rawP = localStorage.getItem(PROGRESS_KEY);
        if (rawP) {
          this.progressMap = JSON.parse(rawP);
        }
        const rawA = localStorage.getItem(ARENA_KEY);
        if (rawA) {
          this.arena = { ...DEFAULT_ARENA, ...JSON.parse(rawA) };
        }
      }
    } catch (e) {
      console.error('Failed to load flag progress:', e);
    }
  }

  private saveLocal(): void {
    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(this.progressMap));
        localStorage.setItem(ARENA_KEY, JSON.stringify(this.arena));
      }
    } catch (e) {
      console.error('Failed to save flag progress:', e);
    }
  }

  public async initialize(): Promise<void> {
    if (this.loaded) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
      const [countriesRes, mapRes] = await Promise.all([
        fetch(`${base}data/countries.json`),
        fetch(`${base}data/world-map.json`),
      ]);
      if (!countriesRes.ok) {
        throw new Error(`Failed to fetch countries.json: ${countriesRes.status}`);
      }
      if (!mapRes.ok) {
        throw new Error(`Failed to fetch world-map.json: ${mapRes.status}`);
      }
      const list: FlagCountry[] = await countriesRes.json();
      const mapData: WorldMapData = await mapRes.json();

      this.countries = list;
      this.countryMap.clear();
      for (const c of list) {
        this.countryMap.set(c.code.toUpperCase(), c);
      }
      this.worldMap = mapData;
      this.loaded = true;
    })();

    return this.loadingPromise;
  }

  public isLoaded(): boolean {
    return this.loaded;
  }

  public getCountries(): FlagCountry[] {
    return this.countries;
  }

  public getCountry(code: string): FlagCountry | undefined {
    return this.countryMap.get(code.toUpperCase());
  }

  public getWorldMap(): WorldMapData | null {
    return this.worldMap;
  }

  public getFlagUrl(code: string): string {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    return `${base}assets/flags/${code.toLowerCase()}.svg`;
  }

  // --- Progress & Leitner SRS ---
  public getProgress(code: string): FlagCardProgress {
    const key = code.toUpperCase();
    if (!this.progressMap[key]) {
      return {
        code: key,
        box: 0,
        dueAt: new Date(0).toISOString(),
        correctCount: 0,
        wrongCount: 0,
        streak: 0,
        bookmarked: false,
      };
    }
    return { ...this.progressMap[key] };
  }

  public getAllProgress(): Record<string, FlagCardProgress> {
    return { ...this.progressMap };
  }

  public getMasteryLevel(code: string): 'new' | 'learning' | 'mastered' {
    const p = this.progressMap[code.toUpperCase()];
    if (!p || (p.correctCount === 0 && p.wrongCount === 0 && p.box === 0)) return 'new';
    if (p.box >= 4) return 'mastered';
    return 'learning';
  }

  public isDueForReview(code: string): boolean {
    const p = this.progressMap[code.toUpperCase()];
    if (!p) return false;
    if (p.correctCount === 0 && p.wrongCount === 0) return false;
    return new Date(p.dueAt).getTime() <= Date.now();
  }

  public submitReview(code: string, rating: FlagReviewRating): FlagCardProgress {
    const key = code.toUpperCase();
    const current = this.getProgress(key);
    const oldBox = current.box;
    let newBox = oldBox;
    let intervalMinutes = 10;

    if (rating === 'forgot') {
      current.wrongCount += 1;
      current.streak = 0;
      newBox = oldBox >= 3 ? 1 : 0;
      intervalMinutes = 10;
    } else if (rating === 'hard') {
      current.correctCount += 1;
      current.streak = Math.max(0, current.streak);
      newBox = Math.max(1, oldBox);
      intervalMinutes = 6 * 60; // 6 hours
    } else if (rating === 'good') {
      current.correctCount += 1;
      current.streak += 1;
      newBox = Math.min(5, oldBox + 1);
      intervalMinutes = this.getIntervalMinutes(newBox);
    } else {
      // easy
      current.correctCount += 1;
      current.streak += 2;
      newBox = Math.min(5, Math.max(2, oldBox + 2));
      intervalMinutes = this.getIntervalMinutes(newBox);
    }

    const now = new Date();
    current.box = newBox;
    current.lastReviewedAt = now.toISOString();
    current.dueAt = new Date(now.getTime() + intervalMinutes * 60 * 1000).toISOString();

    this.progressMap[key] = current;
    this.saveLocal();
    return { ...current };
  }

  public recordQuizResult(code: string, isCorrect: boolean): FlagCardProgress {
    this.arena.totalAnswered += 1;
    if (isCorrect) this.arena.totalCorrect += 1;
    const result = this.submitReview(code, isCorrect ? 'good' : 'forgot');
    this.saveLocal();
    return result;
  }

  public toggleBookmark(code: string): boolean {
    const key = code.toUpperCase();
    const current = this.getProgress(key);
    current.bookmarked = !current.bookmarked;
    this.progressMap[key] = current;
    this.saveLocal();
    return current.bookmarked;
  }

  public getStatsSummary(): {
    total: number;
    learned: number;
    mastered: number;
    dueCount: number;
    bookmarkedCount: number;
    byContinent: Record<ContinentId, { total: number; learned: number; mastered: number }>;
  } {
    const byContinent: Record<ContinentId, { total: number; learned: number; mastered: number }> = {
      asia: { total: 0, learned: 0, mastered: 0 },
      europe: { total: 0, learned: 0, mastered: 0 },
      africa: { total: 0, learned: 0, mastered: 0 },
      americas: { total: 0, learned: 0, mastered: 0 },
      oceania: { total: 0, learned: 0, mastered: 0 },
    };

    let learned = 0;
    let mastered = 0;
    let dueCount = 0;
    let bookmarkedCount = 0;

    for (const c of this.countries) {
      const bucket = byContinent[c.continent];
      if (bucket) bucket.total += 1;
      const lvl = this.getMasteryLevel(c.code);
      if (lvl === 'mastered') {
        mastered += 1;
        learned += 1;
        if (bucket) {
          bucket.mastered += 1;
          bucket.learned += 1;
        }
      } else if (lvl === 'learning') {
        learned += 1;
        if (bucket) bucket.learned += 1;
      }
      if (this.isDueForReview(c.code)) dueCount += 1;
      if (this.progressMap[c.code]?.bookmarked) bookmarkedCount += 1;
    }

    return {
      total: this.countries.length,
      learned,
      mastered,
      dueCount,
      bookmarkedCount,
      byContinent,
    };
  }

  // --- Arena Records ---
  public getArenaRecord(): FlagArenaRecord {
    return {
      ...this.arena,
      conqueredContinents: [...this.arena.conqueredContinents],
    };
  }

  public updateBlitzRecord(score: number, maxStreak: number): boolean {
    let isNewBest = false;
    if (score > this.arena.bestBlitzScore) {
      this.arena.bestBlitzScore = score;
      isNewBest = true;
    }
    if (maxStreak > this.arena.bestBlitzStreak) {
      this.arena.bestBlitzStreak = maxStreak;
    }
    this.saveLocal();
    return isNewBest;
  }

  public updateTwinRecord(score: number): boolean {
    let isNewBest = false;
    if (score > this.arena.bestTwinScore) {
      this.arena.bestTwinScore = score;
      isNewBest = true;
    }
    this.saveLocal();
    return isNewBest;
  }

  public updateMatchRecord(seconds: number): boolean {
    let isNewBest = false;
    if (this.arena.bestMatchTimeSec === null || seconds < this.arena.bestMatchTimeSec) {
      this.arena.bestMatchTimeSec = seconds;
      isNewBest = true;
    }
    this.saveLocal();
    return isNewBest;
  }

  public markContinentConquered(continent: ContinentId): boolean {
    if (!this.arena.conqueredContinents.includes(continent)) {
      this.arena.conqueredContinents.push(continent);
      this.saveLocal();
      return true;
    }
    return false;
  }

  public resetProgress(): void {
    this.progressMap = {};
    this.arena = { ...DEFAULT_ARENA };
    this.saveLocal();
  }

  private getIntervalMinutes(box: number): number {
    switch (box) {
      case 0: return 10;
      case 1: return 24 * 60;
      case 2: return 3 * 24 * 60;
      case 3: return 7 * 24 * 60;
      case 4: return 21 * 24 * 60;
      case 5: return 60 * 24 * 60;
      default: return 10;
    }
  }
}

export const flagRepo = FlagRepository.getInstance();
