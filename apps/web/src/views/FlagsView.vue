<template>
  <div class="container flags-container">
    <!-- Loading / Error States -->
    <div v-if="isLoading" class="card text-center flags-loading">
      <div class="zen-spinner-mini"></div>
      <p class="mt-12 text-secondary">正在載入 197 國旗幟與全球國情資料...</p>
    </div>

    <div v-else-if="loadError" class="card text-center flags-loading">
      <div style="font-size: 2.2rem;">⚠️</div>
      <h3 class="mt-8">國旗資料庫載入失敗</h3>
      <p class="text-muted mt-6">{{ loadError }}</p>
      <button class="btn btn-primary mt-16" @click="loadData">重試載入</button>
    </div>

    <!-- Main Flags Hub -->
    <template v-else>
      <!-- Header Hero Banner -->
      <div class="flags-hero card mb-16">
        <div class="hero-top">
          <div>
            <div class="header-badge-row mb-6">
              <span class="hanko-seal">萬國</span>
              <span class="text-muted text-xs font-bold">197 國旗視覺記憶・雙胞胎防呆・互動地圖與年齡金字塔</span>
            </div>
            <h1 class="flags-page-title">🌍 {{ t('世界各國國旗 學習與記憶訓練') }}</h1>
          </div>

          <div class="mastery-pills">
            <div class="mp-chip">
              <strong>{{ stats.learned }} / {{ stats.total }}</strong>
              <span>已接觸</span>
            </div>
            <div class="mp-chip gold">
              <strong>{{ stats.mastered }}</strong>
              <span>已精熟</span>
            </div>
            <div class="mp-chip due" v-if="stats.dueCount > 0" @click="jumpToDueFlashcards">
              <strong>{{ stats.dueCount }}</strong>
              <span>待複習</span>
            </div>
          </div>
        </div>

        <!-- Global Mastery Progress Bar -->
        <div class="progress-bar-container mt-12">
          <div
            class="progress-bar"
            :style="{ width: `${stats.total ? Math.round((stats.learned / stats.total) * 100) : 0}%` }"
          ></div>
        </div>
      </div>

      <!-- 4-Section Navigation Tabs -->
      <div class="tabs-bar flags-tabs mb-16">
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'flashcards' }"
          @click="switchTab('flashcards')"
        >
          🃏 <span>閃卡記憶</span>
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'arena' }"
          @click="switchTab('arena')"
        >
          🎮 <span>遊戲挑戰</span>
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'atlas' }"
          @click="switchTab('atlas')"
        >
          🌐 <span>世界圖鑑 &amp; 地圖</span>
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'lab' }"
          @click="switchTab('lab')"
        >
          🧠 <span>記憶法教室</span>
        </button>
      </div>

      <!-- Custom Training Banner (when sent from Arena or Memory Lab) -->
      <div v-if="activeTab === 'flashcards' && customFlashCodes" class="custom-deck-banner mb-12">
        <span>🎯 特訓牌組已載入：共 <strong>{{ customFlashCodes.length }}</strong> 面指定國旗</span>
        <button class="btn btn-secondary btn-xs" @click="customFlashCodes = null">✕ 返回一般牌組</button>
      </div>

      <!-- TAB 1: FLASHCARD STUDIO -->
      <FlagFlashcardStudio
        v-if="activeTab === 'flashcards'"
        :countries="countries"
        :progressMap="progressMap"
        :customCodes="customFlashCodes"
        @openDossier="openDossier"
        @progressUpdated="refreshProgress"
        @clearCustomCodes="customFlashCodes = null"
      />

      <!-- TAB 2: GAMIFIED ARENA -->
      <FlagGamifiedArena
        v-else-if="activeTab === 'arena'"
        :countries="countries"
        @openDossier="openDossier"
        @progressUpdated="refreshProgress"
        @practiceCodesInFlashcards="sendToFlashcards"
      />

      <!-- TAB 3: INTERACTIVE WORLD MAP & FLAG ATLAS -->
      <div v-else-if="activeTab === 'atlas'" class="atlas-section">
        <!-- Interactive World Map Card -->
        <div class="card map-card mb-16">
          <div class="map-card-head mb-10">
            <div>
              <h3>🗺️ 全球國旗征服地圖</h3>
              <p class="text-muted text-xs">隨你掌握更多國旗，世界版圖將逐一綻放金光！點擊任一國家立即開啟地理與國情檔案</p>
            </div>
          </div>
          <WorldMapSvg
            :worldMap="worldMap"
            :countries="countries"
            :selectedCode="dossierCountry?.code || null"
            :progressMap="progressMap"
            v-model:colorMode="mapColorMode"
            mode="atlas"
            @select="(code) => openDossier({ code, tab: 'overview' })"
          />
        </div>

        <!-- Search & Multi-Facet Filter Bar -->
        <div class="card atlas-filters mb-16">
          <div class="filter-top-row">
            <input
              v-model="searchQuery"
              type="search"
              class="atlas-search-input"
              placeholder="🔍 搜尋中文/英文國名、首都、代碼 (如：台灣、Japan、巴黎、TW)..."
            />
            <select v-model="sortBy" class="atlas-select" aria-label="排序方式">
              <option value="default">⭐ 預設（核心優先）</option>
              <option value="pop-desc">👥 人口（多 → 少）</option>
              <option value="gdp-desc">💰 人均 GDP（高 → 低）</option>
              <option value="hap-desc">😊 幸福指數（高 → 低）</option>
              <option value="age-asc">🌱 中位年齡（最年輕）</option>
              <option value="age-desc">🧓 中位年齡（最高齡）</option>
              <option value="en-asc">🔤 英文名稱 (A → Z)</option>
            </select>
          </div>

          <div class="filter-chips-row mt-10">
            <button
              class="f-chip"
              :class="{ active: atlasContinent === 'all' }"
              @click="atlasContinent = 'all'"
            >
              全部 ({{ countries.length }})
            </button>
            <button
              v-for="c in continentList"
              :key="c.id"
              class="f-chip"
              :class="{ active: atlasContinent === c.id }"
              @click="atlasContinent = c.id"
            >
              {{ c.emoji }} {{ c.label }} ({{ stats.byContinent[c.id]?.total || 0 }})
            </button>
          </div>

          <div class="filter-extra-row mt-10">
            <!-- Color Swatches -->
            <div class="color-swatches">
              <span class="fx-label">顏色：</span>
              <button
                v-for="(meta, colKey) in COLOR_META"
                :key="colKey"
                class="swatch-btn"
                :class="{ active: atlasColor === colKey }"
                :title="`篩選含「${meta.label}」色國旗`"
                @click="atlasColor = atlasColor === colKey ? 'all' : (colKey as FlagColorTag)"
              >
                <i :style="{ background: meta.hex }"></i>
              </button>
            </div>

            <!-- Pattern & Mastery -->
            <div class="extra-selects">
              <select v-model="atlasPattern" class="atlas-select sm" aria-label="構圖特徵">
                <option value="all">📐 全部構圖</option>
                <option v-for="(meta, pk) in PATTERN_META" :key="pk" :value="pk">
                  {{ meta.icon }} {{ meta.label }}
                </option>
              </select>

              <select v-model="atlasMastery" class="atlas-select sm" aria-label="記憶進度">
                <option value="all">📊 全部進度</option>
                <option value="new">🆕 尚未探索</option>
                <option value="learning">📘 學習中</option>
                <option value="mastered">🏆 已精熟</option>
                <option value="bookmarked">⭐ 重點收藏</option>
              </select>

              <button
                v-if="hasActiveAtlasFilters"
                class="btn btn-secondary btn-xs"
                @click="resetAtlasFilters"
              >
                重設
              </button>
            </div>
          </div>

          <div class="filter-count-bar mt-8">
            <span>顯示 <strong>{{ filteredAtlasCountries.length }}</strong> / {{ countries.length }} 國（點擊卡片展開地圖、GDP、幸福指數與年齡金字塔）</span>
            <button
              v-if="filteredAtlasCountries.length > 0 && filteredAtlasCountries.length <= 60"
              class="btn btn-secondary btn-xs"
              @click="sendToFlashcards(filteredAtlasCountries.map((c) => c.code))"
            >
              🃏 把這 {{ filteredAtlasCountries.length }} 國送去練閃卡
            </button>
          </div>
        </div>

        <!-- Flag Gallery Grid (Clean & Minimal — Auxiliary Info On-Demand!) -->
        <div v-if="filteredAtlasCountries.length === 0" class="card text-center p-24">
          <p class="text-muted">找不到符合篩選條件的國家 😢</p>
          <button class="btn btn-secondary btn-sm mt-12" @click="resetAtlasFilters">清除全部篩選</button>
        </div>

        <div v-else class="atlas-grid">
          <button
            v-for="c in filteredAtlasCountries"
            :key="c.code"
            class="atlas-flag-card"
            :class="getAtlasMasteryClass(c.code)"
            @click="openDossier({ code: c.code, tab: 'overview' })"
          >
            <!-- Subtle status indicator top-right -->
            <span class="atlas-status-dot" :title="getMasteryTooltip(c.code)">
              {{ getAtlasStatusIcon(c.code) }}
            </span>

            <div class="atlas-flag-box">
              <img :src="getFlagUrl(c.code)" :alt="c.nameZh" loading="lazy" class="atlas-flag-img" />
            </div>

            <div class="atlas-name-zh">{{ c.nameZh }}</div>
            <div class="atlas-name-en">{{ c.nameEn }}</div>

            <!-- Contextual Sort Metric Badge (only when user sorts by a metric) -->
            <div v-if="sortBy !== 'default' && sortBy !== 'en-asc'" class="atlas-sort-pill">
              {{ getSortPillText(c) }}
            </div>
          </button>
        </div>
      </div>

      <!-- TAB 4: VEXILLOLOGY MEMORY LAB -->
      <FlagMemoryLab
        v-else-if="activeTab === 'lab'"
        :countries="countries"
        @openDossier="openDossier"
        @practiceGroup="sendToFlashcards"
      />

      <!-- Shared On-Demand Country Dossier Modal (Auxiliary Info) -->
      <CountryDossierModal
        :country="dossierCountry"
        :allCountries="countries"
        :worldMap="worldMap"
        :initialTab="dossierTab"
        @close="dossierCountry = null"
        @switchCountry="handleSwitchDossierCountry"
        @bookmarkChanged="refreshProgress"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  ContinentId,
  FlagCardProgress,
  FlagColorTag,
  FlagCountry,
  FlagPatternTag,
  WorldMapData,
} from '../domain/flagTypes';
import {
  COLOR_META,
  CONTINENT_META,
  formatGDP,
  formatPopulation,
  PATTERN_META,
} from '../data/flagMemoryData';
import { flagRepo } from '../repositories/FlagProgressRepository';
import { useI18n } from '../utils/i18n';
import { soundFx } from '../utils/sound';
import FlagFlashcardStudio from '../components/flags/FlagFlashcardStudio.vue';
import FlagGamifiedArena from '../components/flags/FlagGamifiedArena.vue';
import FlagMemoryLab from '../components/flags/FlagMemoryLab.vue';
import WorldMapSvg, { type MapColorMode } from '../components/flags/WorldMapSvg.vue';
import CountryDossierModal from '../components/flags/CountryDossierModal.vue';

const { t } = useI18n();
const route = useRoute();

type HubTab = 'flashcards' | 'arena' | 'atlas' | 'lab';

const isLoading = ref(true);
const loadError = ref<string | null>(null);
const countries = ref<FlagCountry[]>([]);
const worldMap = ref<WorldMapData | null>(null);
const progressMap = ref<Record<string, FlagCardProgress>>({});
const activeTab = ref<HubTab>('flashcards');
const customFlashCodes = ref<string[] | null>(null);

// Dossier Modal State
const dossierCountry = ref<FlagCountry | null>(null);
const dossierTab = ref<'overview' | 'pyramid' | 'memory'>('overview');

// Atlas Filter State
const mapColorMode = ref<MapColorMode>('mastery');
const searchQuery = ref('');
const sortBy = ref<'default' | 'pop-desc' | 'gdp-desc' | 'hap-desc' | 'age-asc' | 'age-desc' | 'en-asc'>('default');
const atlasContinent = ref<'all' | ContinentId>('all');
const atlasColor = ref<'all' | FlagColorTag>('all');
const atlasPattern = ref<'all' | FlagPatternTag>('all');
const atlasMastery = ref<'all' | 'new' | 'learning' | 'mastered' | 'bookmarked'>('all');

const continentList = Object.values(CONTINENT_META);

const loadData = async () => {
  isLoading.value = true;
  loadError.value = null;
  try {
    await flagRepo.initialize();
    countries.value = flagRepo.getCountries();
    worldMap.value = flagRepo.getWorldMap();
    refreshProgress();
  } catch (e: any) {
    loadError.value = e?.message || 'LOAD_FLAGS_FAILED';
  } finally {
    isLoading.value = false;
  }
};

const refreshProgress = () => {
  progressMap.value = flagRepo.getAllProgress();
};

onMounted(() => {
  const qTab = route.query.tab as string | undefined;
  if (qTab && ['flashcards', 'arena', 'atlas', 'lab'].includes(qTab)) {
    activeTab.value = qTab as HubTab;
  }
  loadData();
});

const stats = computed(() => {
  void progressMap.value;
  return flagRepo.getStatsSummary();
});

const switchTab = (tab: HubTab) => {
  soundFx.playTap();
  activeTab.value = tab;
};

const openDossier = (payload: { code: string; tab?: 'overview' | 'pyramid' | 'memory' }) => {
  const found = flagRepo.getCountry(payload.code);
  if (!found) return;
  soundFx.playTap();
  dossierTab.value = payload.tab || 'overview';
  dossierCountry.value = found;
};

const handleSwitchDossierCountry = (code: string) => {
  const found = flagRepo.getCountry(code);
  if (found) {
    soundFx.playTap();
    dossierCountry.value = found;
  }
};

const sendToFlashcards = (codes: string[]) => {
  soundFx.playTap();
  customFlashCodes.value = [...codes];
  activeTab.value = 'flashcards';
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const jumpToDueFlashcards = () => {
  const due = countries.value.filter((c) => flagRepo.isDueForReview(c.code)).map((c) => c.code);
  if (due.length > 0) {
    sendToFlashcards(due);
  }
};

// Atlas Computed Filters
const hasActiveAtlasFilters = computed(
  () =>
    searchQuery.value.trim() !== '' ||
    atlasContinent.value !== 'all' ||
    atlasColor.value !== 'all' ||
    atlasPattern.value !== 'all' ||
    atlasMastery.value !== 'all' ||
    sortBy.value !== 'default'
);

const resetAtlasFilters = () => {
  soundFx.playTap();
  searchQuery.value = '';
  atlasContinent.value = 'all';
  atlasColor.value = 'all';
  atlasPattern.value = 'all';
  atlasMastery.value = 'all';
  sortBy.value = 'default';
};

const filteredAtlasCountries = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const list = countries.value.filter((c) => {
    if (atlasContinent.value !== 'all' && c.continent !== atlasContinent.value) return false;
    if (atlasColor.value !== 'all' && !c.colors.includes(atlasColor.value)) return false;
    if (atlasPattern.value !== 'all' && !c.patterns.includes(atlasPattern.value)) return false;

    if (atlasMastery.value !== 'all') {
      if (atlasMastery.value === 'bookmarked') {
        if (!progressMap.value[c.code]?.bookmarked) return false;
      } else {
        const lvl = flagRepo.getMasteryLevel(c.code);
        if (lvl !== atlasMastery.value) return false;
      }
    }

    if (q) {
      const hay = `${c.nameZh} ${c.nameEn} ${c.capitalZh} ${c.capitalEn} ${c.code} ${c.subregionZh}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sortBy.value === 'pop-desc') return [...list].sort((a, b) => b.population - a.population);
  if (sortBy.value === 'gdp-desc') return [...list].sort((a, b) => (b.gdpPerCapita ?? -1) - (a.gdpPerCapita ?? -1));
  if (sortBy.value === 'hap-desc') return [...list].sort((a, b) => (b.happinessScore ?? -1) - (a.happinessScore ?? -1));
  if (sortBy.value === 'age-asc') return [...list].sort((a, b) => (a.medianAge ?? 999) - (b.medianAge ?? 999));
  if (sortBy.value === 'age-desc') return [...list].sort((a, b) => (b.medianAge ?? -1) - (a.medianAge ?? -1));
  if (sortBy.value === 'en-asc') return [...list].sort((a, b) => a.nameEn.localeCompare(b.nameEn));
  return list;
});

const getFlagUrl = (code: string) => flagRepo.getFlagUrl(code);

const getAtlasMasteryClass = (code: string) => {
  const lvl = flagRepo.getMasteryLevel(code);
  if (lvl === 'mastered') return 'is-mastered';
  if (lvl === 'learning') return 'is-learning';
  return '';
};

const getAtlasStatusIcon = (code: string) => {
  if (progressMap.value[code]?.bookmarked) return '⭐';
  const lvl = flagRepo.getMasteryLevel(code);
  if (lvl === 'mastered') return '🏆';
  if (lvl === 'learning') return '📘';
  return '';
};

const getMasteryTooltip = (code: string) => {
  const lvl = flagRepo.getMasteryLevel(code);
  if (lvl === 'mastered') return '已精熟';
  if (lvl === 'learning') return '學習中';
  return '點擊探索';
};

const getSortPillText = (c: FlagCountry): string => {
  if (sortBy.value === 'pop-desc') return `👥 ${formatPopulation(c.population)}`;
  if (sortBy.value === 'gdp-desc') return `💰 ${formatGDP(c.gdpPerCapita)}`;
  if (sortBy.value === 'hap-desc') return c.happinessScore ? `😊 ${c.happinessScore.toFixed(2)} (#${c.happinessRank})` : '😊 未評';
  if (sortBy.value === 'age-asc' || sortBy.value === 'age-desc') return c.medianAge ? `⏳ ${c.medianAge} 歲` : '—';
  return '';
};
</script>

<style scoped>
.flags-container {
  padding-top: 12px;
  padding-bottom: 96px;
}

.flags-loading {
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.zen-spinner-mini {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.flags-hero {
  padding: 13px 18px;
  background: linear-gradient(135deg, var(--bg-card) 0%, var(--primary-light) 100%);
  border: 1.5px solid var(--primary-border);
}

.flags-hero.mb-16 {
  margin-bottom: 10px;
}

.flags-tabs.mb-16 {
  margin-bottom: 12px;
}

.flags-hero .mt-12 {
  margin-top: 8px;
}

.hero-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.header-badge-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.flags-page-title {
  font-size: 1.42rem;
  font-weight: 900;
  line-height: 1.25;
}

.mastery-pills {
  display: flex;
  gap: 8px;
}

.mp-chip {
  padding: 6px 12px;
  border-radius: 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  text-align: center;
  min-width: 72px;
}

.mp-chip strong {
  display: block;
  font-size: 0.96rem;
  font-weight: 900;
  color: var(--text-primary);
  line-height: 1.2;
}

.mp-chip span {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--text-muted);
}

.mp-chip.gold {
  border-color: rgba(212, 175, 55, 0.5);
  background: rgba(212, 175, 55, 0.12);
}

.mp-chip.gold strong { color: #b45309; }

.mp-chip.due {
  border-color: rgba(239, 68, 68, 0.45);
  background: var(--danger-bg);
  cursor: pointer;
}

.mp-chip.due strong { color: var(--danger); }

.flags-tabs {
  overflow-x: auto;
}

.custom-deck-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: var(--warning-bg);
  border: 1px solid rgba(217, 119, 6, 0.35);
  color: var(--warning);
  font-size: 0.84rem;
  font-weight: 700;
}

/* Atlas Section */
.map-card { padding: 16px 18px; }
.map-card-head h3 { font-size: 1.05rem; font-weight: 900; }

.atlas-filters { padding: 14px 16px; }

.filter-top-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.atlas-search-input {
  flex: 1;
  min-width: 220px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 600;
  outline: none;
  transition: border-color 0.15s ease;
}

.atlas-search-input:focus {
  border-color: var(--primary);
  background: var(--bg-card);
}

.atlas-select {
  padding: 9px 12px;
  border-radius: 10px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
}

.atlas-select.sm {
  padding: 6px 10px;
  font-size: 0.78rem;
}

.filter-chips-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.f-chip {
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

.f-chip.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}

.filter-extra-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.color-swatches {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.fx-label {
  font-size: 0.76rem;
  font-weight: 800;
  color: var(--text-muted);
}

.swatch-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
  background: var(--bg-card);
  padding: 2px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.swatch-btn i {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: block;
}

.swatch-btn.active {
  border-color: var(--primary);
  transform: scale(1.18);
  box-shadow: 0 0 0 2px var(--primary-glow);
}

.extra-selects {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.filter-count-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 0.76rem;
  color: var(--text-muted);
}

.atlas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
  gap: 12px;
}

.atlas-flag-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px 10px 12px;
  border-radius: 14px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-primary);
  cursor: pointer;
  text-align: center;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.atlas-flag-card:hover {
  transform: translateY(-3px);
  border-color: var(--primary);
  box-shadow: var(--shadow-md);
}

.atlas-flag-card.is-mastered {
  border-color: rgba(212, 175, 55, 0.55);
  background: linear-gradient(180deg, var(--bg-card) 65%, rgba(212, 175, 55, 0.08) 100%);
}

.atlas-flag-card.is-learning {
  border-color: var(--primary-border);
}

.atlas-status-dot {
  position: absolute;
  top: 6px;
  right: 8px;
  font-size: 0.78rem;
}

.atlas-flag-box {
  width: 100%;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  padding: 4px;
  border-radius: 8px;
  background: var(--bg-secondary);
}

.atlas-flag-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 3px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.12));
}

.atlas-name-zh {
  font-size: 0.92rem;
  font-weight: 800;
  line-height: 1.25;
}

.atlas-name-en {
  font-size: 0.7rem;
  color: var(--text-muted);
  margin-top: 2px;
  line-height: 1.2;
}

.atlas-sort-pill {
  margin-top: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--primary-light);
  color: var(--primary);
  font-size: 0.69rem;
  font-weight: 800;
}

@media (max-width: 600px) {
  .flags-hero { padding: 11px 13px; }
  .flags-hero .header-badge-row span.text-muted { display: none; }
  .flags-page-title { font-size: 1.12rem; }
  .mp-chip { padding: 4px 8px; min-width: 58px; }
  .mp-chip strong { font-size: 0.86rem; }
  .flags-tabs {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    border-radius: 14px;
    padding: 4px;
    gap: 4px;
  }
  .flags-tabs .tab-btn {
    padding: 8px 6px;
    font-size: 0.8rem;
    border-radius: 10px;
    white-space: nowrap;
  }
  .atlas-grid { grid-template-columns: repeat(auto-fill, minmax(115px, 1fr)); gap: 9px; }
  .atlas-flag-box { height: 56px; }
}
</style>
