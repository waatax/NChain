<template>
  <div class="arena-root">
    <!-- LOBBY -->
    <div v-if="phase === 'lobby'" class="arena-lobby">
      <!-- Personal Trophy Bar -->
      <div class="arena-records-strip card mb-16">
        <div class="rec-tile">
          <span class="rec-icon">⚡</span>
          <div>
            <strong>{{ arenaRecord.bestBlitzScore }}</strong>
            <span>閃電戰最高分</span>
          </div>
        </div>
        <div class="rec-tile">
          <span class="rec-icon">🔥</span>
          <div>
            <strong>{{ arenaRecord.bestBlitzStreak }}</strong>
            <span>最高連勝</span>
          </div>
        </div>
        <div class="rec-tile">
          <span class="rec-icon">🧩</span>
          <div>
            <strong>{{ arenaRecord.bestMatchTimeSec ? `${arenaRecord.bestMatchTimeSec}s` : '—' }}</strong>
            <span>配對最速紀錄</span>
          </div>
        </div>
        <div class="rec-tile">
          <span class="rec-icon">🏆</span>
          <div>
            <strong>{{ arenaRecord.conqueredContinents.length }} / 5</strong>
            <span>已制霸大洲</span>
          </div>
        </div>
      </div>

      <!-- Scope & Direction Settings -->
      <div class="arena-scope card mb-16">
        <div class="scope-row">
          <span class="scope-label">🎯 出題範圍：</span>
          <div class="scope-chips">
            <button
              v-for="sc in scopeOptions"
              :key="sc.id"
              class="scope-chip"
              :class="{ active: selectedScope === sc.id }"
              @click="selectedScope = sc.id"
            >
              {{ sc.label }}
            </button>
          </div>
        </div>
        <div class="scope-row mt-10">
          <span class="scope-label">🔄 題型方向：</span>
          <div class="scope-chips">
            <button class="scope-chip" :class="{ active: quizDir === 'flag-to-name' }" @click="quizDir = 'flag-to-name'">
              🏳️ 看國旗 ➔ 選國家
            </button>
            <button class="scope-chip" :class="{ active: quizDir === 'name-to-flag' }" @click="quizDir = 'name-to-flag'">
              📝 看國家 ➔ 選國旗
            </button>
            <button class="scope-chip" :class="{ active: quizDir === 'mixed' }" @click="quizDir = 'mixed'">
              🎲 雙向混合
            </button>
          </div>
        </div>
      </div>

      <!-- 5 Gamified Challenge Cards -->
      <div class="modes-grid">
        <div class="mode-card card" @click="startClassic">
          <div class="mode-top">
            <span class="mode-icon">🎯</span>
            <span class="mode-tag">經典測驗 · 10 題</span>
          </div>
          <h3>經典四選一大挑戰</h3>
          <p>智慧挑選「同洲或同色系」干擾項，考驗真正辨識力。每題答完可看一眼記憶心法與完整國家檔案！</p>
          <span class="mode-cta">立即開戰 →</span>
        </div>

        <div class="mode-card card mode-blitz" @click="startBlitz">
          <div class="mode-top">
            <span class="mode-icon">⚡</span>
            <span class="mode-tag hot">60秒競速 · Combo加倍</span>
          </div>
          <h3>60秒極速閃電戰</h3>
          <p>與時間賽跑！連對觸發 x2 ~ x5 分數倍率，每 5 連勝加贈 +3 秒！不扣愛心，狂刷反射神經！</p>
          <span class="mode-cta">挑戰最高分 →</span>
        </div>

        <div class="mode-card card mode-twin" @click="startTwinDuel">
          <div class="mode-top">
            <span class="mode-icon">👯</span>
            <span class="mode-tag warn">大魔王特訓 · 12 題</span>
          </div>
          <h3>雙胞胎找碴大魔王</h3>
          <p>專考羅馬尼亞 vs 查德、印尼 vs 摩納哥 vs 波蘭、愛爾蘭 vs 象牙海岸等終極撞臉陷阱！</p>
          <span class="mode-cta">正面迎戰 →</span>
        </div>

        <div class="mode-card card mode-match" @click="startMatchBoard">
          <div class="mode-top">
            <span class="mode-icon">🧩</span>
            <span class="mode-tag info">視覺記憶 · 6組12張</span>
          </div>
          <h3>國旗配對消除棋盤</h3>
          <p>將國旗與對應的中英文國名快速配對消除，結合翻牌瞬時記憶與競速計時，玩上癮停不下來！</p>
          <span class="mode-cta">進入棋盤 →</span>
        </div>
      </div>

      <!-- Continent Conquest Banner -->
      <div class="conquest-card card mt-16">
        <div class="conquest-head">
          <div>
            <h3>🌍 洲際制霸挑戰 (達 85% 解鎖永久勳章 +50 XP)</h3>
            <p class="text-muted text-xs mt-4">逐一征服五大洲所有國旗，點亮你的全球探險家成就！</p>
          </div>
        </div>
        <div class="conquest-grid mt-12">
          <button
            v-for="c in continentList"
            :key="c.id"
            class="conquest-btn"
            :class="{ conquered: arenaRecord.conqueredContinents.includes(c.id) }"
            @click="startContinentConquest(c.id)"
          >
            <span class="cq-emoji">{{ c.emoji }}</span>
            <strong>{{ c.label }}</strong>
            <span class="cq-status">
              {{ arenaRecord.conqueredContinents.includes(c.id) ? '🏆 已制霸' : '挑戰 12 題' }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- OUT OF HEARTS MODAL -->
    <div v-if="showHeartModal" class="heart-modal-overlay">
      <div class="card heart-modal-box text-center">
        <div style="font-size: 2.8rem;">💔</div>
        <h3 class="mt-8">愛心用完囉！</h3>
        <p class="text-secondary mt-8">
          記錯正是大腦神經元強化記憶的黃金時刻！免費立即補滿 5 顆愛心，繼續征服世界國旗！
        </p>
        <button class="btn btn-primary w-full mt-16" @click="handleRefillHearts">
          💖 立即免費補滿 5 顆愛心
        </button>
      </div>
    </div>

    <!-- PLAYING: MULTIPLE CHOICE (Classic / Blitz / Twin / Continent) -->
    <div v-else-if="phase === 'quiz' && currentQ" class="quiz-stage">
      <!-- Top HUD -->
      <div class="hud-card card mb-16">
        <div class="hud-top">
          <button class="btn btn-secondary btn-sm" @click="exitToLobby">◀ 結束</button>
          <div class="hud-title-badge">{{ modeTitle }}</div>
          <div class="hud-stats">
            <span v-if="activeMode === 'blitz'" class="hud-chip timer" :class="{ urgent: blitzTimeLeft <= 10 }">
              ⏱️ {{ blitzTimeLeft }}s
            </span>
            <span v-else class="hud-chip heart">❤️ {{ appStore.hearts }}</span>

            <span v-if="combo >= 2" class="hud-chip combo">
              🔥 {{ combo }} 連對 <template v-if="activeMode === 'blitz'">(x{{ blitzMultiplier }})</template>
            </span>

            <span class="hud-chip score">
              {{ activeMode === 'blitz' ? `⚡ ${blitzScore} 分` : `⭐ ${correctCount}/${questions.length}` }}
            </span>
          </div>
        </div>

        <div class="progress-bar-container mt-10">
          <div
            class="progress-bar"
            :style="{
              width: activeMode === 'blitz'
                ? `${Math.min(100, (blitzTimeLeft / 60) * 100)}%`
                : `${((qIndex + 1) / questions.length) * 100}%`,
            }"
          ></div>
        </div>
      </div>

      <!-- Question Prompt Card -->
      <div class="q-card card text-center">
        <div class="q-meta-row">
          <span class="q-num">
            {{ activeMode === 'blitz' ? `第 ${qIndex + 1} 題` : `第 ${qIndex + 1} / ${questions.length} 題` }}
          </span>
          <span class="q-hint-tag" v-if="activeMode === 'twin'">⚠️ 雙胞胎防呆考題</span>
          <button
            v-if="currentQ.direction === 'name-to-flag'"
            class="mini-speak-btn"
            @click="speakPrompt"
          >
            🔊 朗讀國名
          </button>
        </div>

        <!-- Prompt: Show Flag -->
        <div v-if="currentQ.direction === 'flag-to-name'" class="q-flag-stage">
          <div class="q-flag-mat">
            <img :src="getFlagUrl(currentQ.target.code)" alt="題目國旗" class="q-flag-img" />
          </div>
          <p class="q-sub-prompt">請問這是哪個國家的國旗？</p>
        </div>

        <!-- Prompt: Show Name -->
        <div v-else class="q-name-stage">
          <h2 class="q-country-zh">{{ currentQ.target.nameZh }}</h2>
          <div class="q-country-en">{{ currentQ.target.nameEn }}</div>
          <p class="q-sub-prompt mt-8">請選出正確的國旗！</p>
        </div>
      </div>

      <!-- Options Grid -->
      <div class="options-area mt-16" :class="{ 'flag-options-grid': currentQ.direction === 'name-to-flag' }">
        <button
          v-for="(opt, idx) in currentQ.options"
          :key="opt.code"
          class="quiz-opt-btn"
          :class="getOptionClass(opt.code)"
          :disabled="answeredCode !== null"
          @click="submitAnswer(opt.code)"
        >
          <span class="opt-key">{{ idx + 1 }}</span>

          <template v-if="currentQ.direction === 'flag-to-name'">
            <div class="opt-text-col">
              <strong>{{ opt.nameZh }}</strong>
              <span>{{ opt.nameEn }}</span>
            </div>
          </template>
          <template v-else>
            <div class="opt-flag-wrap">
              <img :src="getFlagUrl(opt.code)" :alt="`選項 ${idx + 1}`" class="opt-flag-img" />
            </div>
          </template>
        </button>
      </div>

      <!-- Instant Pedagogical Feedback Banner (non-blitz modes) -->
      <div
        v-if="answeredCode !== null && activeMode !== 'blitz'"
        class="feedback-card card mt-16"
        :class="isLastCorrect ? 'fb-ok' : 'fb-err'"
      >
        <div class="fb-top">
          <div class="fb-status">
            <span class="fb-emoji">{{ isLastCorrect ? '🎉' : '💡' }}</span>
            <div>
              <strong>
                {{ isLastCorrect ? '答對了！視覺記憶超精準！' : `正確答案是：${currentQ.target.nameZh} (${currentQ.target.nameEn})` }}
              </strong>
              <div class="fb-xp" v-if="isLastCorrect">+{{ lastXpGain }} XP ⭐</div>
            </div>
          </div>

          <button class="btn btn-primary" @click="advanceQuestion">
            {{ qIndex + 1 >= questions.length ? '查看戰報 🏆' : '下一題 →' }}
          </button>
        </div>

        <div class="fb-mnemonic mt-10">
          <p><strong>🧠 記法：</strong>{{ currentQ.target.mnemonic }}</p>
          <p v-if="!isLastCorrect && currentQ.target.twinTip" class="mt-4 text-warning">
            <strong>⚠️ 防混淆訣竅：</strong>{{ currentQ.target.twinTip }}
          </p>
        </div>

        <div class="fb-actions mt-10">
          <button
            class="btn btn-secondary btn-sm"
            @click="$emit('openDossier', { code: currentQ.target.code, tab: 'overview' })"
          >
            🌍 查看 {{ currentQ.target.nameZh }} 地圖與國情檔案
          </button>
          <button
            v-if="!isLastCorrect && pickedCountry"
            class="btn btn-secondary btn-sm"
            @click="$emit('openDossier', { code: pickedCountry.code, tab: 'memory' })"
          >
            🔍 對照我誤選的 {{ pickedCountry.nameZh }}
          </button>
        </div>
      </div>
    </div>

    <!-- PLAYING: MEMORY MATCH BOARD -->
    <div v-else-if="phase === 'match'" class="match-stage">
      <div class="hud-card card mb-16">
        <div class="hud-top">
          <button class="btn btn-secondary btn-sm" @click="exitToLobby">◀ 結束</button>
          <div class="hud-title-badge">🧩 國旗配對消除</div>
          <div class="hud-stats">
            <span class="hud-chip timer">⏱️ {{ matchElapsedSec }}s</span>
            <span class="hud-chip score">✅ {{ matchedPairs }} / {{ matchTotalPairs }}</span>
            <span class="hud-chip">步數 {{ matchMoves }}</span>
          </div>
        </div>
      </div>

      <div class="match-grid">
        <button
          v-for="tile in matchTiles"
          :key="tile.uid"
          class="match-tile"
          :class="{
            'is-selected': selectedTileIds.includes(tile.uid),
            'is-matched': tile.matched,
            'is-wrong': wrongTileIds.includes(tile.uid),
          }"
          :disabled="tile.matched"
          @click="clickMatchTile(tile)"
        >
          <template v-if="tile.kind === 'flag'">
            <img :src="getFlagUrl(tile.code)" alt="國旗卡" class="match-flag-img" />
          </template>
          <template v-else>
            <strong class="match-name-zh">{{ tile.nameZh }}</strong>
            <span class="match-name-en">{{ tile.nameEn }}</span>
          </template>
        </button>
      </div>
    </div>

    <!-- RESULT SUMMARY -->
    <div v-else-if="phase === 'result'" class="result-stage card text-center">
      <div class="res-emoji">{{ resultEmoji }}</div>
      <h2>{{ resultTitle }}</h2>
      <p class="text-secondary mt-6">{{ resultSubtitle }}</p>

      <div class="res-metrics mt-20">
        <div class="rm-box">
          <strong>{{ activeMode === 'blitz' ? blitzScore : activeMode === 'match' ? `${matchElapsedSec}s` : `${accuracyPct}%` }}</strong>
          <span>{{ activeMode === 'blitz' ? '閃電總分' : activeMode === 'match' ? '通關秒數' : '答對率' }}</span>
        </div>
        <div class="rm-box">
          <strong>+{{ earnedXP }} XP</strong>
          <span>獲得經驗值</span>
        </div>
        <div class="rm-box">
          <strong>🔥 {{ maxCombo }}</strong>
          <span>最高連勝</span>
        </div>
      </div>

      <div v-if="unlockedBanner" class="unlock-banner mt-16">
        🎉 {{ unlockedBanner }}
      </div>

      <!-- Clickable Review List (Mistakes or Matched Countries) -->
      <div v-if="reviewCountries.length > 0" class="review-list-box mt-20">
        <div class="rl-title">
          {{ activeMode === 'match' ? '📖 本局配對國家（點選可查看地圖與國情檔案）' : `🎯 錯題弱點檢討 (${reviewCountries.length} 國 — 點擊展開完整檔案與記憶法)` }}
        </div>
        <div class="rl-grid">
          <button
            v-for="rc in reviewCountries"
            :key="rc.code"
            class="rl-chip"
            @click="$emit('openDossier', { code: rc.code, tab: 'memory' })"
          >
            <img :src="getFlagUrl(rc.code)" :alt="rc.nameZh" class="rl-flag" />
            <div class="rl-text">
              <strong>{{ rc.nameZh }}</strong>
              <span>{{ rc.nameEn }}</span>
            </div>
          </button>
        </div>
      </div>

      <div class="res-actions mt-24">
        <button class="btn btn-primary" @click="replayCurrentMode">🔁 再挑戰一次</button>
        <button
          v-if="missedCodes.length > 0"
          class="btn btn-secondary"
          @click="$emit('practiceCodesInFlashcards', missedCodes)"
        >
          🃏 把錯題送進閃卡特訓
        </button>
        <button class="btn btn-secondary" @click="exitToLobby">🏟️ 返回挑戰大廳</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { ContinentId, FlagArenaRecord, FlagCountry } from '../../domain/flagTypes';
import { CONTINENT_META, TWIN_FLAG_GROUPS } from '../../data/flagMemoryData';
import { flagRepo } from '../../repositories/FlagProgressRepository';
import { useAppStore } from '../../stores/app';
import { soundFx } from '../../utils/sound';
import { speechService } from '../../utils/speech';
import { sakuraConfetti } from '../../utils/confetti';

type GameMode = 'classic' | 'blitz' | 'twin' | 'continent' | 'match';
type ScopeId = 'tier1' | 'tier2' | 'all' | ContinentId;

interface QuizQuestion {
  target: FlagCountry;
  options: FlagCountry[];
  direction: 'flag-to-name' | 'name-to-flag';
}

interface MatchTile {
  uid: string;
  code: string;
  kind: 'flag' | 'name';
  nameZh: string;
  nameEn: string;
  matched: boolean;
}

const props = defineProps<{
  countries: FlagCountry[];
}>();

const emit = defineEmits<{
  (e: 'openDossier', payload: { code: string; tab?: 'overview' | 'pyramid' | 'memory' }): void;
  (e: 'progressUpdated'): void;
  (e: 'practiceCodesInFlashcards', codes: string[]): void;
}>();

const appStore = useAppStore();
const arenaRecord = ref<FlagArenaRecord>(flagRepo.getArenaRecord());
const phase = ref<'lobby' | 'quiz' | 'match' | 'result'>('lobby');
const activeMode = ref<GameMode>('classic');
const activeContinent = ref<ContinentId>('asia');
const selectedScope = ref<ScopeId>('tier1');
const quizDir = ref<'flag-to-name' | 'name-to-flag' | 'mixed'>('flag-to-name');

const questions = ref<QuizQuestion[]>([]);
const qIndex = ref(0);
const answeredCode = ref<string | null>(null);
const isLastCorrect = ref(false);
const lastXpGain = ref(0);
const correctCount = ref(0);
const combo = ref(0);
const maxCombo = ref(0);
const earnedXP = ref(0);
const missedCodes = ref<string[]>([]);
const unlockedBanner = ref('');
const showHeartModal = ref(false);

// Blitz Timer
const blitzTimeLeft = ref(60);
const blitzScore = ref(0);
let blitzTimer: number | null = null;

// Match Board
const matchTiles = ref<MatchTile[]>([]);
const selectedTileIds = ref<string[]>([]);
const wrongTileIds = ref<string[]>([]);
const matchedPairs = ref(0);
const matchTotalPairs = ref(6);
const matchMoves = ref(0);
const matchElapsedSec = ref(0);
const matchCountries = ref<FlagCountry[]>([]);
let matchTimer: number | null = null;

const continentList = Object.values(CONTINENT_META);

const scopeOptions: { id: ScopeId; label: string }[] = [
  { id: 'tier1', label: '🌟 核心 51 國' },
  { id: 'tier2', label: '🌍 進階 119 國' },
  { id: 'all', label: '🏆 全球 197 國' },
  { id: 'asia', label: '🏯 亞洲' },
  { id: 'europe', label: '🏰 歐洲' },
  { id: 'africa', label: '🦁 非洲' },
  { id: 'americas', label: '🗽 美洲' },
  { id: 'oceania', label: '🏝️ 大洋洲' },
];

const countryMap = computed(() => {
  const m = new Map<string, FlagCountry>();
  for (const c of props.countries) m.set(c.code, c);
  return m;
});

const getFlagUrl = (code: string) => flagRepo.getFlagUrl(code);

const getScopePool = (scope: ScopeId): FlagCountry[] => {
  if (scope === 'tier1') return props.countries.filter((c) => c.tier === 1);
  if (scope === 'tier2') return props.countries.filter((c) => c.tier <= 2);
  if (scope === 'all') return [...props.countries];
  return props.countries.filter((c) => c.continent === scope);
};

const shuffleArr = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pickDirection = (): 'flag-to-name' | 'name-to-flag' => {
  if (quizDir.value === 'mixed') return Math.random() < 0.5 ? 'flag-to-name' : 'name-to-flag';
  return quizDir.value;
};

/**
 * Smart distractor selection: mixes confusable twins + shared color/continent countries
 */
const buildQuestion = (target: FlagCountry, fullPool: FlagCountry[], preferTwins = false): QuizQuestion => {
  const distractors: FlagCountry[] = [];
  const used = new Set<string>([target.code]);

  const tryAdd = (candidates: FlagCountry[], limit: number) => {
    for (const c of shuffleArr(candidates)) {
      if (distractors.length >= limit) break;
      if (!used.has(c.code)) {
        used.add(c.code);
        distractors.push(c);
      }
    }
  };

  // 1. Confusable twins first (especially in twin mode)
  const twinObjs = target.confusableWith
    .map((code) => countryMap.value.get(code))
    .filter((x): x is FlagCountry => Boolean(x));
  tryAdd(twinObjs, preferTwins ? 3 : 1);

  // 2. Same continent or shared primary color
  const sameColorOrCont = fullPool.filter(
    (c) =>
      !used.has(c.code) &&
      (c.continent === target.continent || c.colors.some((col) => target.colors.includes(col)))
  );
  tryAdd(sameColorOrCont, 3);

  // 3. Fallback from all countries
  tryAdd(props.countries, 3);

  return {
    target,
    options: shuffleArr([target, ...distractors.slice(0, 3)]),
    direction: pickDirection(),
  };
};

const clearTimers = () => {
  if (blitzTimer !== null) {
    clearInterval(blitzTimer);
    blitzTimer = null;
  }
  if (matchTimer !== null) {
    clearInterval(matchTimer);
    matchTimer = null;
  }
};

const resetSessionCounters = () => {
  clearTimers();
  qIndex.value = 0;
  answeredCode.value = null;
  isLastCorrect.value = false;
  lastXpGain.value = 0;
  correctCount.value = 0;
  combo.value = 0;
  maxCombo.value = 0;
  earnedXP.value = 0;
  missedCodes.value = [];
  unlockedBanner.value = '';
  blitzScore.value = 0;
  blitzTimeLeft.value = 60;
};

const startClassic = () => {
  soundFx.playTap();
  resetSessionCounters();
  activeMode.value = 'classic';
  const pool = getScopePool(selectedScope.value);
  const targets = shuffleArr(pool).slice(0, Math.min(10, pool.length));
  questions.value = targets.map((t) => buildQuestion(t, pool, false));
  phase.value = 'quiz';
};

const startBlitz = () => {
  soundFx.playTap();
  resetSessionCounters();
  activeMode.value = 'blitz';
  const pool = getScopePool(selectedScope.value);
  const targets = shuffleArr([...pool, ...pool]).slice(0, 80);
  questions.value = targets.map((t) => buildQuestion(t, pool, false));
  phase.value = 'quiz';
  blitzTimer = window.setInterval(() => {
    blitzTimeLeft.value--;
    if (blitzTimeLeft.value <= 0) {
      finishSession();
    }
  }, 1000);
};

const startTwinDuel = () => {
  soundFx.playTap();
  resetSessionCounters();
  activeMode.value = 'twin';
  const twinTargets: FlagCountry[] = [];
  for (const g of shuffleArr(TWIN_FLAG_GROUPS)) {
    const valid = g.codes.map((c) => countryMap.value.get(c)).filter((x): x is FlagCountry => Boolean(x));
    if (valid.length >= 2) {
      const picked = valid[Math.floor(Math.random() * valid.length)];
      if (!twinTargets.some((x) => x.code === picked.code)) {
        twinTargets.push(picked);
      }
    }
  }
  const finalTargets = shuffleArr(twinTargets).slice(0, 12);
  questions.value = finalTargets.map((t) => {
    const group = TWIN_FLAG_GROUPS.find((g) => g.codes.includes(t.code));
    const groupObjs = (group?.codes || [])
      .map((c) => countryMap.value.get(c))
      .filter((x): x is FlagCountry => x !== undefined && x.code !== t.code);
    const q = buildQuestion(t, [...groupObjs, ...props.countries], true);
    if (groupObjs.length >= 3) {
      q.options = shuffleArr([t, ...shuffleArr(groupObjs).slice(0, 3)]);
    }
    return q;
  });
  phase.value = 'quiz';
};

const startContinentConquest = (continent: ContinentId) => {
  soundFx.playTap();
  resetSessionCounters();
  activeMode.value = 'continent';
  activeContinent.value = continent;
  const pool = props.countries.filter((c) => c.continent === continent);
  const targets = shuffleArr(pool).slice(0, Math.min(12, pool.length));
  questions.value = targets.map((t) => buildQuestion(t, pool, false));
  phase.value = 'quiz';
};

const startMatchBoard = () => {
  soundFx.playTap();
  resetSessionCounters();
  activeMode.value = 'match';
  const pool = getScopePool(selectedScope.value);
  const chosen = shuffleArr(pool).slice(0, 6);
  matchCountries.value = chosen;
  matchTotalPairs.value = chosen.length;
  matchedPairs.value = 0;
  matchMoves.value = 0;
  matchElapsedSec.value = 0;
  selectedTileIds.value = [];
  wrongTileIds.value = [];

  const tiles: MatchTile[] = [];
  for (const c of chosen) {
    tiles.push({ uid: `${c.code}_flag`, code: c.code, kind: 'flag', nameZh: c.nameZh, nameEn: c.nameEn, matched: false });
    tiles.push({ uid: `${c.code}_name`, code: c.code, kind: 'name', nameZh: c.nameZh, nameEn: c.nameEn, matched: false });
  }
  matchTiles.value = shuffleArr(tiles);
  phase.value = 'match';
  matchTimer = window.setInterval(() => {
    matchElapsedSec.value++;
  }, 1000);
};

const currentQ = computed<QuizQuestion | null>(() => questions.value[qIndex.value] || null);
const pickedCountry = computed<FlagCountry | null>(() =>
  answeredCode.value ? countryMap.value.get(answeredCode.value) || null : null
);

const blitzMultiplier = computed(() => {
  if (combo.value >= 12) return 5;
  if (combo.value >= 8) return 4;
  if (combo.value >= 5) return 3;
  if (combo.value >= 2) return 2;
  return 1;
});

const modeTitle = computed(() => {
  if (activeMode.value === 'blitz') return '⚡ 60秒極速閃電戰';
  if (activeMode.value === 'twin') return '👯 雙胞胎找碴大魔王';
  if (activeMode.value === 'continent') return `${CONTINENT_META[activeContinent.value].emoji} ${CONTINENT_META[activeContinent.value].label}制霸戰`;
  return '🎯 經典四選一';
});

const speakPrompt = () => {
  if (!currentQ.value) return;
  speechService.speak(currentQ.value.target.nameZh, { lang: 'zh-TW' });
};

const getOptionClass = (code: string) => {
  if (answeredCode.value === null || !currentQ.value) return '';
  if (code === currentQ.value.target.code) return 'opt-correct';
  if (code === answeredCode.value) return 'opt-wrong';
  return 'opt-dim';
};

const submitAnswer = (code: string) => {
  if (!currentQ.value || answeredCode.value !== null) return;
  answeredCode.value = code;
  const target = currentQ.value.target;
  const correct = code === target.code;
  isLastCorrect.value = correct;

  flagRepo.recordQuizResult(target.code, correct);
  emit('progressUpdated');

  if (correct) {
    correctCount.value++;
    combo.value++;
    if (combo.value > maxCombo.value) maxCombo.value = combo.value;

    const xp = combo.value >= 3 ? 15 : 10;
    lastXpGain.value = xp;
    earnedXP.value += xp;
    appStore.addXP(xp, `flag-quiz-${target.code}`);

    if (combo.value >= 3) {
      soundFx.playComboStreak(combo.value);
    } else {
      soundFx.playSuccess();
    }

    if (activeMode.value === 'blitz') {
      blitzScore.value += 10 * blitzMultiplier.value;
      if (combo.value > 0 && combo.value % 5 === 0) {
        blitzTimeLeft.value = Math.min(60, blitzTimeLeft.value + 3);
      }
    }
  } else {
    combo.value = 0;
    if (!missedCodes.value.includes(target.code)) {
      missedCodes.value.push(target.code);
    }
    if (activeMode.value !== 'blitz') {
      const heartRes = appStore.loseHeart();
      if (heartRes.isOutOfHearts) {
        showHeartModal.value = true;
      }
    } else {
      soundFx.playError();
    }
  }

  // Blitz auto-advances fast
  if (activeMode.value === 'blitz') {
    window.setTimeout(() => {
      if (phase.value !== 'quiz') return;
      if (qIndex.value + 1 >= questions.value.length) {
        const pool = getScopePool(selectedScope.value);
        questions.value.push(buildQuestion(pool[Math.floor(Math.random() * pool.length)], pool, false));
      }
      qIndex.value++;
      answeredCode.value = null;
    }, correct ? 320 : 680);
  }
};

const advanceQuestion = () => {
  if (qIndex.value + 1 >= questions.value.length) {
    finishSession();
  } else {
    soundFx.playTap();
    qIndex.value++;
    answeredCode.value = null;
  }
};

const clickMatchTile = (tile: MatchTile) => {
  if (tile.matched || wrongTileIds.value.length > 0) return;
  if (selectedTileIds.value.includes(tile.uid)) {
    selectedTileIds.value = [];
    return;
  }
  soundFx.playTap();
  selectedTileIds.value = [...selectedTileIds.value, tile.uid];

  if (selectedTileIds.value.length === 2) {
    matchMoves.value++;
    const [id1, id2] = selectedTileIds.value;
    const t1 = matchTiles.value.find((t) => t.uid === id1);
    const t2 = matchTiles.value.find((t) => t.uid === id2);

    if (t1 && t2 && t1.code === t2.code && t1.kind !== t2.kind) {
      t1.matched = true;
      t2.matched = true;
      matchedPairs.value++;
      combo.value++;
      if (combo.value > maxCombo.value) maxCombo.value = combo.value;
      selectedTileIds.value = [];
      flagRepo.recordQuizResult(t1.code, true);
      emit('progressUpdated');
      earnedXP.value += 10;
      appStore.addXP(10, `flag-match-${t1.code}`);
      soundFx.playComboStreak(combo.value);

      if (matchedPairs.value >= matchTotalPairs.value) {
        finishSession();
      }
    } else {
      combo.value = 0;
      wrongTileIds.value = [id1, id2];
      soundFx.playError();
      window.setTimeout(() => {
        selectedTileIds.value = [];
        wrongTileIds.value = [];
      }, 520);
    }
  }
};

const finishSession = () => {
  clearTimers();
  phase.value = 'result';

  if (activeMode.value === 'blitz') {
    const isNewBest = flagRepo.updateBlitzRecord(blitzScore.value, maxCombo.value);
    if (isNewBest && blitzScore.value > 0) unlockedBanner.value = `突破個人閃電戰新高：${blitzScore.value} 分！`;
  } else if (activeMode.value === 'twin') {
    const isNewBest = flagRepo.updateTwinRecord(correctCount.value);
    if (isNewBest && correctCount.value > 0) unlockedBanner.value = `刷新雙胞胎大魔王紀錄：${correctCount.value} / ${questions.value.length} 題！`;
  } else if (activeMode.value === 'match') {
    const isNewBest = flagRepo.updateMatchRecord(matchElapsedSec.value);
    if (isNewBest) unlockedBanner.value = `刷新記憶配對最速紀錄：${matchElapsedSec.value} 秒！`;
  } else if (activeMode.value === 'continent') {
    const pct = questions.value.length ? Math.round((correctCount.value / questions.value.length) * 100) : 0;
    if (pct >= 85) {
      const newlyUnlocked = flagRepo.markContinentConquered(activeContinent.value);
      const badgeTitle = CONTINENT_META[activeContinent.value].badgeTitle;
      if (newlyUnlocked) {
        earnedXP.value += 50;
        appStore.addXP(50, `conquer-${activeContinent.value}`);
        unlockedBanner.value = `解鎖永久勳章「${badgeTitle}」並額外獲得 +50 XP！`;
      } else {
        unlockedBanner.value = `再次制霸 ${CONTINENT_META[activeContinent.value].label}（正確率 ${pct}%）！`;
      }
    }
  }

  arenaRecord.value = flagRepo.getArenaRecord();
  emit('progressUpdated');
  soundFx.playComplete();
  sakuraConfetti.trigger(75);
};

const accuracyPct = computed(() =>
  questions.value.length > 0 ? Math.round((correctCount.value / questions.value.length) * 100) : 0
);

const resultEmoji = computed(() => {
  if (activeMode.value === 'match') return '🧩';
  if (activeMode.value === 'blitz') return blitzScore.value >= 180 ? '🏆' : '⚡';
  if (accuracyPct.value >= 90) return '👑';
  if (accuracyPct.value >= 70) return '🎉';
  return '💪';
});

const resultTitle = computed(() => {
  if (activeMode.value === 'match') return `配對全清空！耗時 ${matchElapsedSec.value} 秒`;
  if (activeMode.value === 'blitz') return `閃電戰結束！總分 ${blitzScore.value}`;
  if (accuracyPct.value >= 90) return '國旗記憶大師降臨！';
  if (accuracyPct.value >= 70) return '表現超棒！視覺記憶穩定進步！';
  return '完成挑戰！錯題已自動收錄複習箱';
});

const resultSubtitle = computed(() => {
  if (activeMode.value === 'match') return `共使用 ${matchMoves.value} 次配對，點擊下方國家可深入查看地理與年齡金字塔！`;
  return `本場答對 ${correctCount.value} 題，最高連勝 ${maxCombo.value} 連擊！`;
});

const reviewCountries = computed(() => {
  if (activeMode.value === 'match') return matchCountries.value;
  return missedCodes.value
    .map((c) => countryMap.value.get(c))
    .filter((x): x is FlagCountry => Boolean(x));
});

const handleRefillHearts = () => {
  appStore.refillHearts();
  showHeartModal.value = false;
};

const exitToLobby = () => {
  clearTimers();
  soundFx.playTap();
  arenaRecord.value = flagRepo.getArenaRecord();
  phase.value = 'lobby';
};

const replayCurrentMode = () => {
  if (activeMode.value === 'blitz') startBlitz();
  else if (activeMode.value === 'twin') startTwinDuel();
  else if (activeMode.value === 'continent') startContinentConquest(activeContinent.value);
  else if (activeMode.value === 'match') startMatchBoard();
  else startClassic();
};

const onKeydown = (e: KeyboardEvent) => {
  if (phase.value !== 'quiz' || !currentQ.value || showHeartModal.value) return;
  if (answeredCode.value === null && ['1', '2', '3', '4'].includes(e.key)) {
    const opt = currentQ.value.options[Number(e.key) - 1];
    if (opt) submitAnswer(opt.code);
  } else if (answeredCode.value !== null && activeMode.value !== 'blitz' && e.key === 'Enter') {
    advanceQuestion();
  }
};

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => {
  clearTimers();
  window.removeEventListener('keydown', onKeydown);
});
</script>

<style scoped>
.arena-records-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 14px 16px;
}

.rec-tile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
}

.rec-icon { font-size: 1.45rem; }
.rec-tile strong { display: block; font-size: 1.08rem; font-weight: 900; line-height: 1.15; }
.rec-tile span { font-size: 0.72rem; color: var(--text-muted); font-weight: 700; }

.arena-scope {
  padding: 14px 16px;
}

.scope-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.scope-label {
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--text-secondary);
  min-width: 82px;
}

.scope-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.scope-chip {
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.scope-chip.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}

.modes-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.mode-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border: 1.5px solid var(--border-color);
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.mode-card:hover {
  transform: translateY(-3px);
  border-color: var(--primary);
  box-shadow: var(--shadow-md);
}

.mode-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mode-icon { font-size: 1.9rem; }

.mode-tag {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--primary-light);
  color: var(--primary);
}

.mode-tag.hot { background: rgba(239, 68, 68, 0.14); color: #dc2626; }
.mode-tag.warn { background: var(--warning-bg); color: var(--warning); }
.mode-tag.info { background: var(--success-bg); color: var(--success); }

.mode-card h3 { font-size: 1.1rem; font-weight: 900; }
.mode-card p { font-size: 0.84rem; color: var(--text-secondary); line-height: 1.55; flex: 1; }
.mode-cta { font-size: 0.84rem; font-weight: 800; color: var(--primary); margin-top: 4px; }

.conquest-card { padding: 18px 20px; }

.conquest-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.conquest-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 13px 8px;
  border-radius: 14px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.16s ease;
}

.conquest-btn:hover {
  transform: translateY(-2px);
  border-color: var(--primary);
  background: var(--primary-light);
}

.conquest-btn.conquered {
  background: rgba(212, 175, 55, 0.14);
  border-color: rgba(212, 175, 55, 0.55);
}

.cq-emoji { font-size: 1.55rem; }
.conquest-btn strong { font-size: 0.9rem; }
.cq-status { font-size: 0.71rem; color: var(--text-muted); font-weight: 700; }
.conquest-btn.conquered .cq-status { color: #b45309; }

/* Quiz Stage */
.quiz-stage,
.match-stage,
.result-stage {
  max-width: 720px;
  margin: 0 auto;
}

.hud-card { padding: 14px 16px; }
.hud-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.hud-title-badge {
  font-size: 0.94rem;
  font-weight: 900;
  color: var(--text-primary);
}

.hud-stats {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hud-chip {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 800;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
}

.hud-chip.timer.urgent {
  background: var(--danger-bg);
  color: var(--danger);
  border-color: var(--danger);
  animation: pulseFast 0.7s infinite;
}

.hud-chip.heart { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
.hud-chip.combo { color: #d97706; background: rgba(245, 158, 11, 0.14); }
.hud-chip.score { color: var(--primary); background: var(--primary-light); }

@keyframes pulseFast {
  50% { transform: scale(1.06); }
}

.q-card { padding: 20px 22px; }
.q-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.q-num { font-size: 0.8rem; font-weight: 800; color: var(--text-muted); }
.q-hint-tag {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--warning-bg);
  color: var(--warning);
}

.mini-speak-btn {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}

.q-flag-mat {
  width: 100%;
  max-width: 320px;
  height: 190px;
  margin: 0 auto 12px;
  padding: 12px;
  border-radius: 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
}

.q-flag-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 5px;
  filter: drop-shadow(0 6px 14px rgba(15, 23, 42, 0.15));
}

.q-country-zh { font-size: 2rem; font-weight: 900; }
.q-country-en { font-size: 1.05rem; color: var(--text-secondary); font-weight: 700; }
.q-sub-prompt { font-size: 0.86rem; color: var(--text-muted); font-weight: 700; }

.options-area {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.quiz-opt-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
}

.quiz-opt-btn:hover:not(:disabled) {
  border-color: var(--primary);
  background: var(--primary-light);
  transform: translateY(-1px);
}

.quiz-opt-btn.opt-correct {
  border-color: var(--success);
  background: var(--success-bg);
  color: var(--success);
}

.quiz-opt-btn.opt-wrong {
  border-color: var(--danger);
  background: var(--danger-bg);
  color: var(--danger);
}

.quiz-opt-btn.opt-dim {
  opacity: 0.55;
}

.opt-key {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-family-mono);
  font-size: 0.78rem;
  font-weight: 900;
  flex-shrink: 0;
}

.opt-text-col strong { display: block; font-size: 1rem; font-weight: 800; }
.opt-text-col span { font-size: 0.76rem; color: var(--text-muted); font-weight: 600; }

.opt-flag-wrap {
  flex: 1;
  height: 82px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.opt-flag-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.12));
}

.feedback-card { padding: 16px 18px; }
.feedback-card.fb-ok { border-color: var(--success); background: color-mix(in srgb, var(--success-bg) 45%, var(--bg-card)); }
.feedback-card.fb-err { border-color: var(--danger); background: color-mix(in srgb, var(--danger-bg) 45%, var(--bg-card)); }

.fb-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.fb-status { display: flex; align-items: center; gap: 10px; }
.fb-emoji { font-size: 1.6rem; }
.fb-xp { font-size: 0.78rem; font-weight: 800; color: var(--success); }

.fb-mnemonic {
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--text-primary);
  background: var(--bg-card);
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
}

.fb-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* Match Board */
.match-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.match-tile {
  height: 104px;
  border-radius: 14px;
  border: 2px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
  cursor: pointer;
  transition: all 0.16s ease;
  text-align: center;
}

.match-tile:hover:not(:disabled) {
  border-color: var(--primary);
  transform: translateY(-2px);
}

.match-tile.is-selected {
  border-color: var(--primary);
  background: var(--primary-light);
  box-shadow: 0 0 0 3px var(--primary-glow);
}

.match-tile.is-matched {
  border-color: var(--success);
  background: var(--success-bg);
  opacity: 0.45;
  cursor: default;
}

.match-tile.is-wrong {
  border-color: var(--danger);
  background: var(--danger-bg);
}

.match-flag-img {
  max-width: 100%;
  max-height: 68px;
  object-fit: contain;
  border-radius: 4px;
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.14));
}

.match-name-zh { font-size: 0.96rem; font-weight: 900; line-height: 1.25; }
.match-name-en { font-size: 0.7rem; color: var(--text-muted); margin-top: 2px; }

/* Results */
.result-stage { padding: 30px 24px; }
.res-emoji { font-size: 3.2rem; margin-bottom: 8px; }

.res-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  max-width: 460px;
  margin-left: auto;
  margin-right: auto;
}

.rm-box {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 14px 10px;
}

.rm-box strong { display: block; font-size: 1.38rem; font-weight: 900; color: var(--primary); }
.rm-box span { font-size: 0.74rem; color: var(--text-muted); font-weight: 700; }

.unlock-banner {
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(212, 175, 55, 0.16);
  border: 1.5px solid rgba(212, 175, 55, 0.5);
  color: #b45309;
  font-weight: 800;
  font-size: 0.9rem;
}

.review-list-box {
  text-align: left;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 14px;
}

.rl-title { font-size: 0.84rem; font-weight: 800; margin-bottom: 10px; }

.rl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 8px;
}

.rl-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-primary);
  cursor: pointer;
  text-align: left;
}

.rl-chip:hover { border-color: var(--primary); background: var(--primary-light); }
.rl-flag { width: 32px; height: 22px; object-fit: contain; border-radius: 3px; }
.rl-text strong { display: block; font-size: 0.82rem; }
.rl-text span { font-size: 0.68rem; color: var(--text-muted); }

.res-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.heart-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1300;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.heart-modal-box {
  max-width: 400px;
  padding: 26px 22px;
}

@media (max-width: 720px) {
  .arena-records-strip { grid-template-columns: repeat(2, 1fr); }
  .modes-grid { grid-template-columns: 1fr; }
  .conquest-grid { grid-template-columns: repeat(3, 1fr); }
  .options-area { grid-template-columns: 1fr; }
  .options-area.flag-options-grid { grid-template-columns: repeat(2, 1fr); }
  .match-grid { grid-template-columns: repeat(3, 1fr); }
}
</style>
