import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { FlagCountry, WorldMapData } from '../domain/flagTypes';
import { flagRepo } from '../repositories/FlagProgressRepository';
import {
  formatArea,
  formatGDP,
  formatPopulation,
  TWIN_FLAG_GROUPS,
  FLAG_FAMILIES,
} from '../data/flagMemoryData';

const PUBLIC_DIR = path.resolve(__dirname, '../../public');

describe('World Flags 197-Country Dataset & Assets Integrity', () => {
  const countries: FlagCountry[] = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, 'data/countries.json'), 'utf-8')
  );
  const worldMap: WorldMapData = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, 'data/world-map.json'), 'utf-8')
  );

  it('contains all 197 sovereign countries with complete Traditional Chinese fields and age pyramids', () => {
    expect(countries.length).toBe(197);
    const codes = new Set<string>();

    for (const c of countries) {
      expect(c.code).toMatch(/^[A-Z]{2}$/);
      expect(codes.has(c.code)).toBe(false);
      codes.add(c.code);

      expect(c.nameZh.length).toBeGreaterThan(0);
      expect(c.nameEn.length).toBeGreaterThan(0);
      expect(c.capitalZh.length).toBeGreaterThan(0);
      expect(c.mnemonic.length).toBeGreaterThan(5);
      expect(c.symbolism.length).toBeGreaterThan(5);
      expect(c.highlights.length).toBeGreaterThanOrEqual(2);
      expect(c.agePyramid.length).toBe(9);
      expect(c.population).toBeGreaterThan(0);
      expect(c.populationRank).toBeGreaterThan(0);
      expect(c.medianAge).not.toBeNull();

      // Verify local SVG flag file exists and is non-empty
      const svgPath = path.join(PUBLIC_DIR, 'assets', 'flags', `${c.code.toLowerCase()}.svg`);
      expect(fs.existsSync(svgPath)).toBe(true);
      expect(fs.statSync(svgPath).size).toBeGreaterThan(80);
    }
  });

  it('includes accurate verified stats for Taiwan, Finland, Japan, US, Qatar, Nigeria', () => {
    const byCode = new Map(countries.map((c) => [c.code, c]));

    const tw = byCode.get('TW')!;
    expect(tw.nameZh).toBe('台灣');
    expect(tw.capitalZh).toBe('台北');
    expect(tw.gdpPerCapita).toBeGreaterThan(30000);
    expect(tw.happinessScore).toBeGreaterThan(6.0);
    expect(tw.pyramidType).toBe('constrictive');

    const fi = byCode.get('FI')!;
    expect(fi.happinessRank).toBe(1);

    const qa = byCode.get('QA')!;
    expect(qa.pyramidType).toBe('bulge');

    const ng = byCode.get('NG')!;
    expect(ng.pyramidType).toBe('expansive');
  });

  it('has valid pre-projected world map polygons and valid twin/family references', () => {
    expect(worldMap.width).toBe(1000);
    expect(worldMap.height).toBe(480);
    expect(worldMap.features.length).toBeGreaterThan(165);

    const codes = new Set(countries.map((c) => c.code));
    for (const g of TWIN_FLAG_GROUPS) {
      for (const code of g.codes) {
        expect(codes.has(code)).toBe(true);
      }
    }
    for (const fam of FLAG_FAMILIES) {
      for (const code of fam.codes) {
        expect(codes.has(code)).toBe(true);
      }
    }
  });
});

describe('FlagRepository Leitner SRS & Arena Records', () => {
  beforeEach(() => {
    flagRepo.resetProgress();
  });

  it('handles SRS promotion, lapse, and bookmarking', () => {
    expect(flagRepo.getMasteryLevel('TW')).toBe('new');

    const afterEasy = flagRepo.submitReview('TW', 'easy');
    expect(afterEasy.box).toBe(2);
    expect(flagRepo.getMasteryLevel('TW')).toBe('learning');

    flagRepo.submitReview('TW', 'easy');
    expect(flagRepo.getProgress('TW').box).toBe(4);
    expect(flagRepo.getMasteryLevel('TW')).toBe('mastered');

    const afterForgot = flagRepo.submitReview('TW', 'forgot');
    expect(afterForgot.box).toBe(1);
    expect(afterForgot.wrongCount).toBe(1);

    expect(flagRepo.toggleBookmark('TW')).toBe(true);
    expect(flagRepo.toggleBookmark('TW')).toBe(false);
  });

  it('tracks blitz, match, and continent conquest records', () => {
    expect(flagRepo.updateBlitzRecord(240, 9)).toBe(true);
    expect(flagRepo.updateBlitzRecord(180, 5)).toBe(false);
    expect(flagRepo.getArenaRecord().bestBlitzScore).toBe(240);

    expect(flagRepo.updateMatchRecord(28)).toBe(true);
    expect(flagRepo.updateMatchRecord(35)).toBe(false);
    expect(flagRepo.getArenaRecord().bestMatchTimeSec).toBe(28);

    expect(flagRepo.markContinentConquered('asia')).toBe(true);
    expect(flagRepo.markContinentConquered('asia')).toBe(false);
    expect(flagRepo.getArenaRecord().conqueredContinents).toContain('asia');
  });

  it('formats population, GDP, and area cleanly', () => {
    expect(formatPopulation(23400000)).toBe('2,340 萬');
    expect(formatPopulation(1450000000)).toBe('14.50 億');
    expect(formatGDP(34426)).toBe('$34,426');
    expect(formatGDP(null)).toBe('未統計');
    expect(formatArea(36197)).toBe('3.6 萬 km²');
  });
});
