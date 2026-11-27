<template>
  <div class="flash-studio">
    <!-- Compact Deck & Filter Bar -->
    <div class="studio-controls card mb-16">
      <div class="deck-pills-row">
        <button
          v-for="d in deckPresets"
          :key="d.id"
          class="deck-pill"
          :class="{ active: activeDeck === d.id }"
          @click="selectDeck(d.id)"
        >
          <span>{{ d.icon }} {{ d.label }}</span>
          <span class="pill-count">{{ d.count }}</span>
        </button>
      </div>

      <div class="studio-sub-bar">
        <div class="continent-chips">
          <button
            class="mini-chip"
            :class="{ active: continentFilter === 'all' }"
            @click="setContinent('all')"
          >
            全洲
          </button>
          <button
            v-for="c in continentList"
            :key="c.id"
            class="mini-chip"
            :class="{ active: continentFilter === c.id }"
            @click="setContinent(c.id)"
          >
            {{ c.emoji }} {{ c.label }}
          </button>
        </div>

        <div class="mode-right-actions">
          <button
            class="mini-chip direction-btn"
            @click="toggleDirection"
            title="切換正面顯示國旗或國名"
          >
            {{ direction === 'flag-to-name' ? '🏳️ 看旗猜國' : '📝 看國想旗' }}
          </button>
          <button class="mini-chip" @click="shuffleDeck" title="重新隨機洗牌">
            🔀 洗牌
          </button>
        </div>
      </div>
    </div>

    <!-- Empty Deck State -->
    <div v-if="deckCards.length === 0" class="card empty-deck text-center">
      <div class="empty-emoji">{{ activeDeck === 'due' ? '🎉' : '⭐' }}</div>
      <h3>{{ activeDeck === 'due' ? '目前沒有到期的複習國旗！' : '此分類目前沒有國旗卡片' }}</h3>
      <p class="text-muted mt-8">
        {{
          activeDeck === 'due'
            ? '太棒了！您可以切換到「核心 51 國」或「全球 197 國」探索新國旗，或前往遊戲挑戰！'
            : '試著切換其他洲別或學習牌組，或在卡片上點擊 ☆ 加入重點收藏清單。'
        }}
      </p>
      <button class="btn btn-primary mt-16" @click="selectDeck('tier1')">
        🌟 切換到核心 51 國
      </button>
    </div>

    <!-- Completed Round Celebration -->
    <div v-else-if="roundComplete" class="card round-complete text-center">
      <div class="celebrate-icon">🏆</div>
      <h3>本輪國旗閃卡訓練完成！</h3>
      <p class="text-secondary mt-8">
        共訓練 <strong>{{ deckCards.length }}</strong> 面國旗 · 本輪獲得
        <strong class="text-primary">+{{ sessionXP }} XP</strong> ⭐
      </p>
      <div class="complete-stats mt-16">
        <div class="cs-box good">
          <strong>{{ sessionGood }}</strong>
          <span>已記住 / 秒殺</span>
        </div>
        <div class="cs-box retry">
          <strong>{{ sessionRetry }}</strong>
          <span>忘記 / 模糊</span>
        </div>
      </div>
      <div class="complete-actions mt-20">
        <button class="btn btn-primary" @click="restartRound(true)">🔀 洗牌再練一輪</button>
        <button v-if="sessionRetryCodes.length > 0" class="btn btn-secondary" @click="practiceMissedOnly">
          🎯 只複習剛忘記的 {{ sessionRetryCodes.length }} 面
        </button>
      </div>
    </div>

    <!-- Active Flashcard Player -->
    <div v-else-if="currentCard" class="flash-stage">
      <!-- Progress Strip -->
      <div class="stage-meta">
        <span class="card-counter">
          卡片 <strong>{{ currentIndex + 1 }}</strong> / {{ deckCards.length }}
        </span>
        <div class="stage-badges">
          <span class="box-chip" :class="currentMasteryClass">
            {{ currentMasteryLabel }}
          </span>
          <span class="xp-session-chip" v-if="sessionXP > 0">+{{ sessionXP }} XP</span>
        </div>
      </div>

      <div class="progress-bar-container mb-16">
        <div class="progress-bar" :style="{ width: `${((currentIndex + 1) / deckCards.length) * 100}%` }"></div>
      </div>

      <!-- 3D Flipping Card -->
      <div class="flag-flip-scene">
        <div class="flag-flip-card" :class="{ flipped: isFlipped }">
          <!-- FRONT FACE (Pure Distraction-Free Recognition Focus!) -->
          <div class="flag-card-face front" @click="toggleFlip">
            <div class="face-top-row" @click.stop>
              <span class="face-prompt-label">
                {{ direction === 'flag-to-name' ? '這是哪一個國家的國旗？' : '想像這面國旗的圖案與配色' }}
              </span>
              <button
                class="hint-btn"
                v-if="!showHint && !isFlipped"
                @click="showHint = true"
              >
                💡 提示
              </button>
            </div>

            <!-- Flag-to-Name Hero Flag -->
            <div v-if="direction === 'flag-to-name'" class="hero-flag-stage">
              <div class="flag-canvas-mat">
                <img
                  :src="getFlagUrl(currentCard.code)"
                  :alt="'猜猜看這是哪國國旗'"
                  class="hero-flag-svg"
                />
              </div>
              <Transition name="hint-pop">
                <div v-if="showHint" class="soft-hint-pill">
                  🧭 {{ currentCard.continentZh }}・{{ currentCard.subregionZh }} · 首都：{{ currentCard.capitalZh }}
                </div>
              </Transition>
            </div>

            <!-- Name-to-Flag Hero Prompt -->
            <div v-else class="hero-name-stage">
              <h2 class="prompt-country-zh">{{ currentCard.nameZh }}</h2>
              <div class="prompt-country-en">{{ currentCard.nameEn }}</div>
              <div class="prompt-sub-pill">
                {{ currentCard.continentZh }} · 首都 {{ currentCard.capitalZh }}
              </div>
              <Transition name="hint-pop">
                <div v-if="showHint" class="soft-hint-pill mt-12">
                  💡 {{ currentCard.mnemonic }}
                </div>
              </Transition>
            </div>

            <div class="flip-cue-footer">
              <span>🔄 點擊卡片或按 <kbd>Space</kbd> 揭曉答案</span>
            </div>
          </div>

          <!-- BACK FACE (Answer + Memory Hook + On-Demand Country Intel Trigger) -->
          <div class="flag-card-face back" @click.stop>
            <div class="back-top-bar">
              <div class="back-identity">
                <div class="back-mini-flag-box" :class="{ 'enlarged-back-flag': direction === 'name-to-flag' }">
                  <img
                    :src="getFlagUrl(currentCard.code)"
                    :alt="currentCard.nameZh"
                    class="back-mini-flag"
                  />
                </div>
                <div class="back-names">
                  <div class="back-zh-row">
                    <h2 class="back-zh">{{ currentCard.nameZh }}</h2>
                    <span class="back-iso">{{ currentCard.code }}</span>
                  </div>
                  <div class="back-en">{{ currentCard.nameEn }}</div>
                  <div class="back-quick-meta">
                    🏛️ {{ currentCard.capitalZh }} · {{ currentCard.continentZh }}({{ currentCard.subregionZh }})
                  </div>
                </div>
              </div>

              <div class="back-audio-actions">
                <button class="icon-mini" @click="speakZh" title="朗讀中文 (S)">🔊 中</button>
                <button class="icon-mini" @click="speakEn" title="Pronounce English">🔊 EN</button>
                <button
                  class="icon-mini"
                  :class="{ starred: isCurrentBookmarked }"
                  @click="toggleCurrentBookmark"
                  title="收藏重點國旗"
                >
                  {{ isCurrentBookmarked ? '⭐' : '☆' }}
                </button>
              </div>
            </div>

            <!-- Mnemonic Hook (Primary Memory Value!) -->
            <div class="back-mnemonic-box">
              <span class="bm-label">🧠 一眼秒記心法</span>
              <p class="bm-text">{{ currentCard.mnemonic }}</p>
            </div>

            <!-- Progressive Disclosure: On-Demand Country Dossier & Twin Compare -->
            <div class="back-intel-triggers">
              <button class="intel-trigger-btn primary" @click="openDossier('overview')">
                <span>🌍 展開國家檔案</span>
                <span class="intel-sub">地圖位置 · 人口 · GDP · 幸福指數 · 年齡金字塔</span>
              </button>
              <button
                v-if="currentCard.confusableWith.length > 0"
                class="intel-trigger-btn warning"
                @click="openDossier('memory')"
              >
                <span>⚠️ 易混淆對比 ({{ currentCard.confusableWith.length }})</span>
              </button>
            </div>

            <button class="flip-back-link" @click="toggleFlip">
              ↩ 翻回正面再看一次
            </button>
          </div>
        </div>
      </div>

      <!-- Leitner SRS Rating Bar (Visible once flipped) -->
      <div class="srs-action-panel card mt-16">
        <template v-if="isFlipped">
          <div class="srs-prompt">你剛剛一眼認出這面國旗了嗎？（間隔複習自動排程）</div>
          <div class="srs-buttons-grid">
            <button class="srs-btn forgot" @click="rateCard('forgot')">
              <span class="srs-emoji">😵</span>
              <strong>忘記了</strong>
              <span class="srs-meta">10分鐘再測 (1)</span>
            </button>
            <button class="srs-btn hard" @click="rateCard('hard')">
              <span class="srs-emoji">🤔</span>
              <strong>有點模糊</strong>
              <span class="srs-meta">+3 XP (2)</span>
            </button>
            <button class="srs-btn good" @click="rateCard('good')">
              <span class="srs-emoji">✅</span>
              <strong>記住了</strong>
              <span class="srs-meta">+8 XP (3)</span>
            </button>
            <button class="srs-btn easy" @click="rateCard('easy')">
              <span class="srs-emoji">⚡</span>
              <strong>一眼秒殺</strong>
              <span class="srs-meta">+12 XP (4)</span>
            </button>
          </div>
        </template>

        <template v-else>
          <div class="unflipped-controls">
            <button class="btn btn-secondary" :disabled="currentIndex === 0" @click="prevCard">
              ◀ 上一張
            </button>
            <button class="btn btn-primary flex-1" @click="toggleFlip">
              🔄 揭曉答案 (Space)
            </button>
            <button
              class="btn btn-secondary"
              :disabled="currentIndex >= deckCards.length - 1"
              @click="nextCard"
            >
              跳過 ▶
            </button>
          </div>
        </template>
      </div>

      <div class="kbd-guide">
        快捷鍵：<kbd>Space</kbd> 翻面 · <kbd>1</kbd>~<kbd>4</kbd> 記憶評分 · <kbd>I</kbd> 展開國家檔案 · <kbd>S</kbd> 語音朗讀 · <kbd>←</kbd><kbd>→</kbd> 切換
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { ContinentId, FlagCardProgress, FlagCountry, FlagReviewRating } from '../../domain/flagTypes';
import { CONTINENT_META, TWIN_FLAG_GROUPS } from '../../data/flagMemoryData';
import { flagRepo } from '../../repositories/FlagProgressRepository';
import { useAppStore } from '../../stores/app';
import { soundFx } from '../../utils/sound';
import { speechService } from '../../utils/speech';
import { sakuraConfetti } from '../../utils/confetti';

type DeckId = 'tier1' | 'tier2' | 'all' | 'twins' | 'due' | 'bookmarked';

const props = defineProps<{
  countries: FlagCountry[];
  progressMap: Record<string, FlagCardProgress>;
  customCodes?: string[] | null;
}>();

const emit = defineEmits<{
  (e: 'openDossier', payload: { code: string; tab?: 'overview' | 'pyramid' | 'memory' }): void;
  (e: 'progressUpdated'): void;
  (e: 'clearCustomCodes'): void;
}>();

const appStore = useAppStore();

const activeDeck = ref<DeckId>('tier1');
const continentFilter = ref<'all' | ContinentId>('all');
const direction = ref<'flag-to-name' | 'name-to-flag'>('flag-to-name');
const deckCards = ref<FlagCountry[]>([]);
const currentIndex = ref(0);
const isFlipped = ref(false);
const showHint = ref(false);
const roundComplete = ref(false);
const sessionXP = ref(0);
const sessionGood = ref(0);
const sessionRetry = ref(0);
const sessionRetryCodes = ref<string[]>([]);

const continentList = Object.values(CONTINENT_META);

const twinCodeSet = computed(() => {
  const s = new Set<string>();
  for (const g of TWIN_FLAG_GROUPS) {
    for (const c of g.codes) s.add(c);
  }
  return s;
});

const dueCodesCount = computed(() =>
  props.countries.filter((c) => flagRepo.isDueForReview(c.code)).length
);

const bookmarkedCount = computed(() =>
  props.countries.filter((c) => props.progressMap[c.code]?.bookmarked).length
);

const deckPresets = computed(() => [
  { id: 'tier1' as DeckId, icon: '🌟', label: '核心必記', count: props.countries.filter((c) => c.tier === 1).length },
  { id: 'tier2' as DeckId, icon: '🌍', label: '進階常用', count: props.countries.filter((c) => c.tier <= 2).length },
  { id: 'all' as DeckId, icon: '🏆', label: '全球全圖鑑', count: props.countries.length },
  { id: 'twins' as DeckId, icon: '👯', label: '易混淆雙胞胎', count: twinCodeSet.value.size },
  { id: 'due' as DeckId, icon: '⏳', label: '待複習', count: dueCodesCount.value },
  { id: 'bookmarked' as DeckId, icon: '⭐', label: '重點收藏', count: bookmarkedCount.value },
]);

const buildDeck = (shuffle = false) => {
  let pool: FlagCountry[];

  if (props.customCodes && props.customCodes.length > 0) {
    const customSet = new Set(props.customCodes);
    pool = props.countries.filter((c) => customSet.has(c.code));
  } else {
    pool = props.countries.filter((c) => {
      if (activeDeck.value === 'tier1') return c.tier === 1;
      if (activeDeck.value === 'tier2') return c.tier <= 2;
      if (activeDeck.value === 'twins') return twinCodeSet.value.has(c.code);
      if (activeDeck.value === 'due') return flagRepo.isDueForReview(c.code);
      if (activeDeck.value === 'bookmarked') return Boolean(props.progressMap[c.code]?.bookmarked);
      return true;
    });
    if (continentFilter.value !== 'all') {
      pool = pool.filter((c) => c.continent === continentFilter.value);
    }
  }

  // Prioritize unmastered/due cards slightly unless shuffled
  let result = [...pool];
  if (shuffle) {
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
  }

  deckCards.value = result;
  currentIndex.value = 0;
  isFlipped.value = false;
  showHint.value = false;
  roundComplete.value = false;
  sessionXP.value = 0;
  sessionGood.value = 0;
  sessionRetry.value = 0;
  sessionRetryCodes.value = [];
};

watch(
  () => props.countries.length,
  (len) => {
    if (len > 0 && deckCards.value.length === 0) {
      buildDeck(false);
    }
  },
  { immediate: true }
);

watch(
  () => props.customCodes,
  (codes) => {
    if (codes && codes.length > 0) {
      buildDeck(false);
    }
  }
);

const selectDeck = (id: DeckId) => {
  soundFx.playTap();
  emit('clearCustomCodes');
  activeDeck.value = id;
  buildDeck(false);
};

const setContinent = (c: 'all' | ContinentId) => {
  soundFx.playTap();
  emit('clearCustomCodes');
  continentFilter.value = c;
  buildDeck(false);
};

const toggleDirection = () => {
  soundFx.playTap();
  direction.value = direction.value === 'flag-to-name' ? 'name-to-flag' : 'flag-to-name';
  isFlipped.value = false;
  showHint.value = false;
};

const shuffleDeck = () => {
  soundFx.playTap();
  buildDeck(true);
};

const restartRound = (shuffle: boolean) => {
  soundFx.playTap();
  buildDeck(shuffle);
};

const practiceMissedOnly = () => {
  soundFx.playTap();
  const missedSet = new Set(sessionRetryCodes.value);
  deckCards.value = props.countries.filter((c) => missedSet.has(c.code));
  currentIndex.value = 0;
  isFlipped.value = false;
  showHint.value = false;
  roundComplete.value = false;
  sessionXP.value = 0;
  sessionGood.value = 0;
  sessionRetry.value = 0;
  sessionRetryCodes.value = [];
};

const currentCard = computed<FlagCountry | null>(() => deckCards.value[currentIndex.value] || null);
const getFlagUrl = (code: string) => flagRepo.getFlagUrl(code);

const currentProgress = computed(() =>
  currentCard.value ? props.progressMap[currentCard.value.code] : undefined
);

const isCurrentBookmarked = computed(() => Boolean(currentProgress.value?.bookmarked));

const currentMasteryLabel = computed(() => {
  const p = currentProgress.value;
  if (!p || (p.correctCount === 0 && p.wrongCount === 0 && p.box === 0)) return '🆕 新國旗';
  if (p.box >= 4) return `🏆 已精熟 Lv.${p.box}`;
  return `📘 記憶箱 Lv.${p.box}`;
});

const currentMasteryClass = computed(() => {
  const p = currentProgress.value;
  if (!p || (p.correctCount === 0 && p.wrongCount === 0 && p.box === 0)) return 'is-new';
  if (p.box >= 4) return 'is-mastered';
  return 'is-learning';
});

const toggleFlip = () => {
  if (!currentCard.value) return;
  soundFx.playFlip();
  isFlipped.value = !isFlipped.value;
};

const prevCard = () => {
  if (currentIndex.value <= 0) return;
  soundFx.playTap();
  isFlipped.value = false;
  showHint.value = false;
  setTimeout(() => {
    currentIndex.value--;
  }, 110);
};

const nextCard = () => {
  if (currentIndex.value >= deckCards.value.length - 1) return;
  soundFx.playTap();
  isFlipped.value = false;
  showHint.value = false;
  setTimeout(() => {
    currentIndex.value++;
  }, 110);
};

const rateCard = (rating: FlagReviewRating) => {
  if (!currentCard.value) return;
  const code = currentCard.value.code;
  flagRepo.submitReview(code, rating);
  emit('progressUpdated');

  let xpGain = 0;
  if (rating === 'forgot') {
    soundFx.playError();
    sessionRetry.value++;
    if (!sessionRetryCodes.value.includes(code)) sessionRetryCodes.value.push(code);
  } else if (rating === 'hard') {
    xpGain = 3;
    sessionRetry.value++;
    if (!sessionRetryCodes.value.includes(code)) sessionRetryCodes.value.push(code);
  } else if (rating === 'good') {
    xpGain = 8;
    sessionGood.value++;
    soundFx.playSuccess();
  } else {
    xpGain = 12;
    sessionGood.value++;
    soundFx.playSuccess();
  }

  if (xpGain > 0) {
    sessionXP.value += xpGain;
    appStore.addXP(xpGain, `flag-flashcard-${code}`);
  }

  isFlipped.value = false;
  showHint.value = false;

  if (currentIndex.value >= deckCards.value.length - 1) {
    setTimeout(() => {
      roundComplete.value = true;
      soundFx.playComplete();
      sakuraConfetti.trigger(65);
    }, 140);
  } else {
    setTimeout(() => {
      currentIndex.value++;
    }, 130);
  }
};

const toggleCurrentBookmark = () => {
  if (!currentCard.value) return;
  soundFx.playTap();
  flagRepo.toggleBookmark(currentCard.value.code);
  emit('progressUpdated');
};

const speakZh = () => {
  if (!currentCard.value) return;
  speechService.speak(`${currentCard.value.nameZh}，首都${currentCard.value.capitalZh}`, { lang: 'zh-TW' });
};

const speakEn = () => {
  if (!currentCard.value) return;
  speechService.speak(currentCard.value.nameEn, { lang: 'en-US' });
};

const openDossier = (tab: 'overview' | 'pyramid' | 'memory') => {
  if (!currentCard.value) return;
  soundFx.playTap();
  emit('openDossier', { code: currentCard.value.code, tab });
};

const onKeydown = (e: KeyboardEvent) => {
  if (
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLTextAreaElement ||
    roundComplete.value ||
    !currentCard.value
  ) {
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    toggleFlip();
  } else if (e.key === 'ArrowLeft') {
    prevCard();
  } else if (e.key === 'ArrowRight') {
    nextCard();
  } else if (isFlipped.value && e.key === '1') {
    rateCard('forgot');
  } else if (isFlipped.value && e.key === '2') {
    rateCard('hard');
  } else if (isFlipped.value && e.key === '3') {
    rateCard('good');
  } else if (isFlipped.value && e.key === '4') {
    rateCard('easy');
  } else if (e.key.toLowerCase() === 'i') {
    openDossier('overview');
  } else if (e.key.toLowerCase() === 's') {
    speakZh();
  }
};

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<style scoped>
.studio-controls {
  padding: 9px 14px;
}

.studio-controls.mb-16 {
  margin-bottom: 10px;
}

.deck-pills-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.deck-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.79rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s ease;
}

.deck-pill:hover {
  border-color: var(--primary-border);
  color: var(--primary);
}

.deck-pill.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
  box-shadow: 0 3px 12px var(--primary-glow);
}

.pill-count {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
}

.deck-pill.active .pill-count {
  background: rgba(255, 255, 255, 0.24);
}

.studio-sub-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}

.continent-chips,
.mode-right-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mini-chip {
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.mini-chip:hover {
  border-color: var(--primary-border);
  color: var(--primary);
}

.mini-chip.active {
  background: var(--primary-light);
  color: var(--primary);
  border-color: var(--primary-border);
  font-weight: 800;
}

.direction-btn {
  background: rgba(212, 175, 55, 0.12);
  border-color: rgba(212, 175, 55, 0.35);
  color: var(--text-primary);
}

.flash-stage {
  max-width: 680px;
  margin: 0 auto;
}

.stage-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 0.84rem;
}

.stage-badges {
  display: flex;
  align-items: center;
  gap: 8px;
}

.box-chip {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 800;
}

.box-chip.is-new {
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.box-chip.is-learning {
  background: var(--primary-light);
  color: var(--primary);
}

.box-chip.is-mastered {
  background: rgba(212, 175, 55, 0.18);
  color: #b45309;
  border: 1px solid rgba(212, 175, 55, 0.45);
}

.xp-session-chip {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--success-bg);
  color: var(--success);
  font-size: 0.74rem;
  font-weight: 800;
}

/* 3D Flashcard (Bulletproof Chromium/Safari Backface Layering) */
.flag-flip-scene {
  perspective: 1400px;
  width: 100%;
}

.flag-flip-card {
  position: relative;
  width: 100%;
  min-height: 320px;
  transform-style: preserve-3d;
  transition: transform 0.52s cubic-bezier(0.35, 0, 0.2, 1);
}

.flag-flip-card.flipped {
  transform: rotateY(180deg);
}

.flag-card-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 20px;
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  box-shadow: var(--shadow-md);
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  transition: opacity 0.18s ease, visibility 0.18s ease;
}

.flag-card-face.front {
  transform: rotateY(0deg);
  z-index: 2;
  cursor: pointer;
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.flag-flip-card.flipped .flag-card-face.front {
  z-index: 1;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.flag-card-face.back {
  transform: rotateY(180deg);
  background: linear-gradient(180deg, var(--bg-card) 0%, var(--bg-secondary) 100%);
  cursor: default;
  justify-content: space-between;
  gap: 10px;
  z-index: 1;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.flag-flip-card.flipped .flag-card-face.back {
  z-index: 3;
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.face-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.face-prompt-label {
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--text-muted);
  letter-spacing: 0.02em;
}

.hint-btn {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}

.hint-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.hero-flag-stage,
.hero-name-stage {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 0;
  text-align: center;
}

.flag-canvas-mat {
  width: 100%;
  max-width: 330px;
  height: 178px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  border-radius: 16px;
  background: linear-gradient(145deg, var(--bg-secondary), var(--bg-primary));
  border: 1px solid var(--border-color);
  box-shadow: inset 0 2px 6px rgba(15, 23, 42, 0.04);
}

.hero-flag-svg {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 6px;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.16);
}

.soft-hint-pill {
  margin-top: 12px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--primary-light);
  color: var(--primary);
  font-size: 0.82rem;
  font-weight: 700;
  border: 1px solid var(--primary-border);
}

.prompt-country-zh {
  font-size: 2.3rem;
  font-weight: 900;
  color: var(--text-primary);
}

.prompt-country-en {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-secondary);
  margin-top: 4px;
}

.prompt-sub-pill {
  margin-top: 12px;
  padding: 5px 14px;
  border-radius: 999px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.82rem;
  font-weight: 700;
}

.flip-cue-footer {
  text-align: center;
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 600;
}

/* Back Face */
.back-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.back-identity {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.back-mini-flag-box {
  width: 96px;
  height: 66px;
  flex-shrink: 0;
  border-radius: 10px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  padding: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-xs);
}

.back-mini-flag-box.enlarged-back-flag {
  width: 148px;
  height: 102px;
}

.back-mini-flag {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
}

.back-zh-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.back-zh {
  font-size: 1.55rem;
  font-weight: 900;
  line-height: 1.18;
}

.back-iso {
  font-family: var(--font-family-mono);
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--primary-light);
  color: var(--primary);
}

.back-en {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.back-quick-meta {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-top: 3px;
  font-weight: 600;
}

.back-audio-actions {
  display: flex;
  gap: 5px;
  flex-shrink: 0;
}

.icon-mini {
  padding: 5px 9px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 0.76rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.15s ease;
}

.icon-mini:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.icon-mini.starred {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(245, 158, 11, 0.45);
  color: #d97706;
}

.back-mnemonic-box {
  background: var(--bg-card);
  border: 1.5px solid var(--primary-border);
  border-radius: 14px;
  padding: 13px 15px;
}

.bm-label {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 900;
  color: var(--primary);
  margin-bottom: 4px;
}

.bm-text {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.58;
}

.back-intel-triggers {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.intel-trigger-btn {
  border-radius: 12px;
  padding: 10px 14px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.16s ease;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  text-align: left;
}

.intel-trigger-btn.primary {
  flex: 1;
  min-width: 220px;
  border: 1.5px solid var(--primary-border);
  background: var(--primary-light);
  color: var(--primary);
  font-size: 0.86rem;
}

.intel-trigger-btn.primary:hover {
  background: var(--primary);
  color: #fff;
  transform: translateY(-1px);
}

.intel-trigger-btn.primary:hover .intel-sub {
  color: rgba(255, 255, 255, 0.88);
}

.intel-sub {
  font-size: 0.71rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.intel-trigger-btn.warning {
  border: 1.5px solid rgba(217, 119, 6, 0.4);
  background: var(--warning-bg);
  color: var(--warning);
  font-size: 0.82rem;
  justify-content: center;
}

.intel-trigger-btn.warning:hover {
  transform: translateY(-1px);
  filter: brightness(0.97);
}

.flip-back-link {
  align-self: center;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}

.flip-back-link:hover {
  color: var(--primary);
}

/* SRS Panel */
.srs-action-panel {
  padding: 10px 14px;
}

.srs-action-panel.mt-16 {
  margin-top: 10px;
}

.srs-prompt {
  text-align: center;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.srs-buttons-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.srs-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 6px;
  border-radius: 12px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.16s ease;
}

.srs-btn:hover {
  transform: translateY(-2px);
}

.srs-btn.forgot:hover { border-color: var(--danger); background: var(--danger-bg); color: var(--danger); }
.srs-btn.hard:hover { border-color: var(--warning); background: var(--warning-bg); color: var(--warning); }
.srs-btn.good:hover { border-color: var(--success); background: var(--success-bg); color: var(--success); }
.srs-btn.easy:hover { border-color: var(--primary); background: var(--primary-light); color: var(--primary); }

.srs-emoji { font-size: 1.2rem; }
.srs-btn strong { font-size: 0.84rem; }
.srs-meta { font-size: 0.68rem; color: var(--text-muted); font-weight: 700; }

.unflipped-controls {
  display: flex;
  gap: 10px;
}

.kbd-guide {
  margin-top: 12px;
  text-align: center;
  font-size: 0.74rem;
  color: var(--text-muted);
}

kbd {
  display: inline-block;
  padding: 1px 5px;
  border-radius: 4px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  font-family: var(--font-family-mono);
  font-size: 0.7rem;
  font-weight: 700;
}

.empty-deck,
.round-complete {
  padding: 36px 24px;
  max-width: 560px;
  margin: 0 auto;
}

.empty-emoji,
.celebrate-icon {
  font-size: 3rem;
  margin-bottom: 10px;
}

.complete-stats {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.cs-box {
  padding: 12px 20px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  min-width: 120px;
}

.cs-box.good { background: var(--success-bg); color: var(--success); }
.cs-box.retry { background: var(--warning-bg); color: var(--warning); }
.cs-box strong { font-size: 1.5rem; font-weight: 900; }
.cs-box span { font-size: 0.76rem; font-weight: 700; }

.complete-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
}

.hint-pop-enter-active,
.hint-pop-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.hint-pop-enter-from,
.hint-pop-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

@media (max-width: 600px) {
  .flag-flip-card {
    min-height: 445px;
  }
  .flag-card-face {
    padding: 16px 14px;
  }
  .flag-canvas-mat {
    height: 185px;
  }
  .back-top-bar {
    flex-direction: column;
  }
  .back-audio-actions {
    align-self: flex-end;
  }
  .srs-buttons-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .kbd-guide {
    display: none;
  }
}
</style>
