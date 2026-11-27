<template>
  <Teleport to="body">
    <Transition name="dossier-fade">
      <div v-if="country" class="dossier-overlay" @click.self="$emit('close')">
        <div class="dossier-panel" role="dialog" aria-modal="true" :aria-label="`${country.nameZh} 國家檔案`">
          <!-- Top Sticky Header -->
          <div class="dossier-header">
            <div class="dossier-hero-left">
              <div class="dossier-flag-frame" :class="{ 'is-square': country.aspectRatio <= 1.1 }">
                <img :src="flagUrl" :alt="country.nameZh" class="dossier-flag-img" />
              </div>
              <div class="dossier-title-col">
                <div class="dossier-name-row">
                  <h3 class="dossier-zh">{{ country.nameZh }}</h3>
                  <span class="iso-tag">{{ country.code }}</span>
                  <span v-if="country.aspectRatio <= 1.1" class="special-ratio-tag">📐 特殊比例</span>
                  <span v-else-if="country.aspectRatio >= 2.2" class="special-ratio-tag">📏 超寬比例</span>
                </div>
                <div class="dossier-en">{{ country.nameEn }}</div>
                <div class="dossier-subregion">
                  {{ continentEmoji }} {{ country.continentZh }} · {{ country.subregionZh }}
                  <span v-if="country.landlocked"> · 🏔️ 內陸國</span>
                </div>
              </div>
            </div>

            <div class="dossier-header-actions">
              <button class="mini-action-btn" @click="speakZh" title="朗讀中文國名與首都">
                🔊 中
              </button>
              <button class="mini-action-btn" @click="speakEn" title="Pronounce English Name">
                🔊 EN
              </button>
              <button
                class="mini-action-btn"
                :class="{ bookmarked: isBookmarked }"
                @click="toggleBookmark"
                :title="isBookmarked ? '移出重點特訓清單' : '加入重點特訓清單'"
              >
                {{ isBookmarked ? '⭐' : '☆' }}
              </button>
              <button class="close-btn" @click="$emit('close')" aria-label="關閉">✕</button>
            </div>
          </div>

          <!-- Sub-Tabs Navigation -->
          <div class="dossier-tabs">
            <button
              class="d-tab"
              :class="{ active: activeTab === 'overview' }"
              @click="activeTab = 'overview'"
            >
              📍 地理與國情
            </button>
            <button
              class="d-tab"
              :class="{ active: activeTab === 'pyramid' }"
              @click="activeTab = 'pyramid'"
            >
              📊 年齡金字塔
            </button>
            <button
              class="d-tab"
              :class="{ active: activeTab === 'memory' }"
              @click="activeTab = 'memory'"
            >
              🧠 國旗記憶法
              <span v-if="twinCountries.length > 0" class="tab-dot-count">{{ twinCountries.length }}</span>
            </button>
          </div>

          <!-- Scrollable Body -->
          <div class="dossier-body">
            <!-- TAB 1: OVERVIEW & MAP -->
            <div v-if="activeTab === 'overview'" class="dossier-section">
              <!-- Zoomed World Map -->
              <WorldMapSvg
                :worldMap="worldMap"
                :countries="allCountries"
                :selectedCode="country.code"
                mode="focus"
                @select="(c) => $emit('switchCountry', c)"
              />

              <!-- Bordering Neighbors -->
              <div class="neighbors-row" v-if="neighborCountries.length > 0">
                <span class="neighbors-label">🧭 陸地鄰國：</span>
                <div class="neighbors-chips">
                  <button
                    v-for="nb in neighborCountries"
                    :key="nb.code"
                    class="neighbor-chip"
                    @click="$emit('switchCountry', nb.code)"
                  >
                    <img :src="getFlagUrl(nb.code)" :alt="nb.nameZh" class="nb-flag" />
                    <span>{{ nb.nameZh }}</span>
                  </button>
                </div>
              </div>

              <!-- 6 Core Fact Tiles -->
              <div class="stats-grid">
                <div class="stat-tile">
                  <span class="st-label">🏛️ 首都</span>
                  <strong class="st-val">{{ country.capitalZh }}</strong>
                  <span class="st-sub">{{ country.capitalEn }}</span>
                </div>

                <div class="stat-tile">
                  <span class="st-label">👥 總人口</span>
                  <strong class="st-val">{{ formatPopulation(country.population) }}</strong>
                  <span class="st-sub">全球第 {{ country.populationRank }} 名</span>
                </div>

                <div class="stat-tile">
                  <span class="st-label">🗣️ 主要語言</span>
                  <strong class="st-val st-val-sm">{{ country.languagesZh.join('、') || '—' }}</strong>
                  <span class="st-sub">面積 {{ formatArea(country.areaKm2) }} (#{{ country.areaRank }})</span>
                </div>

                <div class="stat-tile">
                  <span class="st-label">💰 人均 GDP (名目)</span>
                  <strong class="st-val">{{ formatGDP(country.gdpPerCapita) }}</strong>
                  <span class="st-sub" v-if="country.gdpPerCapitaRank">
                    全球第 {{ country.gdpPerCapitaRank }} 名 · {{ country.gdpYear || 2025 }}
                  </span>
                  <span class="st-sub" v-else>微小型特殊經濟體</span>
                  <div class="mini-meter" v-if="country.gdpPerCapita">
                    <div
                      class="mini-meter-fill gdp-fill"
                      :style="{ width: `${Math.min(100, (country.gdpPerCapita / 95000) * 100)}%` }"
                    ></div>
                  </div>
                </div>

                <div class="stat-tile">
                  <span class="st-label">😊 世界幸福指數</span>
                  <strong class="st-val">
                    {{ country.happinessScore !== null ? `${country.happinessScore.toFixed(2)} / 10` : '未入榜' }}
                  </strong>
                  <span class="st-sub" v-if="country.happinessRank">
                    全球第 {{ country.happinessRank }} 名 (WHR)
                  </span>
                  <span class="st-sub" v-else>Gallup 尚未納入調查</span>
                  <div class="mini-meter" v-if="country.happinessScore !== null">
                    <div
                      class="mini-meter-fill hap-fill"
                      :style="{ width: `${Math.min(100, (country.happinessScore / 8.0) * 100)}%` }"
                    ></div>
                  </div>
                </div>

                <div class="stat-tile">
                  <span class="st-label">⏳ 中位年齡 / 壽命</span>
                  <strong class="st-val">{{ country.medianAge ? `${country.medianAge} 歲` : '—' }}</strong>
                  <span class="st-sub">
                    預期壽命 {{ country.lifeExpectancy ? `${country.lifeExpectancy} 歲` : '—' }} · {{ pyramidLabel }}
                  </span>
                </div>
              </div>

              <!-- Latest 2025-2026 Highlights -->
              <div class="highlights-card">
                <div class="hl-title">📰 最新國情與特色亮點 (2025–2026)</div>
                <ul class="hl-list">
                  <li v-for="(h, idx) in country.highlights" :key="idx">{{ h }}</li>
                </ul>
              </div>
            </div>

            <!-- TAB 2: AGE PYRAMID -->
            <div v-else-if="activeTab === 'pyramid'" class="dossier-section">
              <AgePyramidChart :country="country" />
            </div>

            <!-- TAB 3: FLAG MEMORY & TWINS -->
            <div v-else-if="activeTab === 'memory'" class="dossier-section">
              <div class="mnemonic-spotlight">
                <div class="mn-badge">🧠 一眼秒記心法</div>
                <p class="mn-text">{{ country.mnemonic }}</p>
              </div>

              <div class="symbolism-card">
                <div class="sym-title">🎨 國旗色彩與設計寓意</div>
                <p class="sym-text">{{ country.symbolism }}</p>

                <div class="tags-cluster">
                  <span v-for="col in country.colors" :key="col" class="color-tag">
                    <i class="swatch-dot" :style="{ background: COLOR_META[col]?.hex }"></i>
                    {{ COLOR_META[col]?.label }}
                  </span>
                  <span v-for="pat in country.patterns" :key="pat" class="pattern-tag">
                    {{ PATTERN_META[pat]?.icon }} {{ PATTERN_META[pat]?.label }}
                  </span>
                </div>
              </div>

              <!-- Confusable Twins Side-by-Side -->
              <div class="twins-card" v-if="twinCountries.length > 0">
                <div class="twins-title">⚠️ 易混淆「雙胞胎國旗」防呆雷達</div>
                <p class="twins-tip" v-if="country.twinTip">{{ country.twinTip }}</p>

                <div class="twins-compare-grid">
                  <!-- Current Country -->
                  <div class="twin-card is-current">
                    <span class="twin-role">本國</span>
                    <img :src="flagUrl" :alt="country.nameZh" class="twin-flag" />
                    <strong>{{ country.nameZh }}</strong>
                    <span class="twin-en">{{ country.nameEn }}</span>
                  </div>

                  <!-- Twins -->
                  <button
                    v-for="tw in twinCountries"
                    :key="tw.code"
                    class="twin-card is-clickable"
                    @click="$emit('switchCountry', tw.code)"
                  >
                    <span class="twin-role diff">易混淆</span>
                    <img :src="getFlagUrl(tw.code)" :alt="tw.nameZh" class="twin-flag" />
                    <strong>{{ tw.nameZh }}</strong>
                    <span class="twin-en">{{ tw.nameEn }}</span>
                  </button>
                </div>
              </div>
              <div v-else class="unique-flag-note">
                ✨ <strong>高辨識度國旗！</strong>這面國旗構圖獨特，幾乎不容易與其他國家混淆。
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { FlagCountry, WorldMapData } from '../../domain/flagTypes';
import {
  COLOR_META,
  CONTINENT_META,
  formatArea,
  formatGDP,
  formatPopulation,
  PATTERN_META,
  PYRAMID_META,
} from '../../data/flagMemoryData';
import { flagRepo } from '../../repositories/FlagProgressRepository';
import { speechService } from '../../utils/speech';
import { soundFx } from '../../utils/sound';
import WorldMapSvg from './WorldMapSvg.vue';
import AgePyramidChart from './AgePyramidChart.vue';

const props = withDefaults(
  defineProps<{
    country: FlagCountry | null;
    allCountries: FlagCountry[];
    worldMap: WorldMapData | null;
    initialTab?: 'overview' | 'pyramid' | 'memory';
  }>(),
  {
    initialTab: 'overview',
  }
);

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'switchCountry', code: string): void;
  (e: 'bookmarkChanged'): void;
}>();

const activeTab = ref<'overview' | 'pyramid' | 'memory'>(props.initialTab);
const bookmarkVersion = ref(0);

watch(
  () => [props.country?.code, props.initialTab],
  () => {
    activeTab.value = props.initialTab || 'overview';
  }
);

const countryMap = computed(() => {
  const m = new Map<string, FlagCountry>();
  for (const c of props.allCountries) m.set(c.code, c);
  return m;
});

const flagUrl = computed(() => (props.country ? flagRepo.getFlagUrl(props.country.code) : ''));
const getFlagUrl = (code: string) => flagRepo.getFlagUrl(code);

const continentEmoji = computed(() =>
  props.country ? CONTINENT_META[props.country.continent]?.emoji || '🌍' : '🌍'
);

const pyramidLabel = computed(() =>
  props.country ? PYRAMID_META[props.country.pyramidType]?.label || '' : ''
);

const neighborCountries = computed(() => {
  if (!props.country) return [];
  return props.country.borders
    .map((b) => countryMap.value.get(b))
    .filter((x): x is FlagCountry => Boolean(x));
});

const twinCountries = computed(() => {
  if (!props.country) return [];
  return props.country.confusableWith
    .map((code) => countryMap.value.get(code))
    .filter((x): x is FlagCountry => Boolean(x));
});

const isBookmarked = computed(() => {
  void bookmarkVersion.value;
  if (!props.country) return false;
  return flagRepo.getProgress(props.country.code).bookmarked;
});

const toggleBookmark = () => {
  if (!props.country) return;
  soundFx.playTap();
  flagRepo.toggleBookmark(props.country.code);
  bookmarkVersion.value++;
  emit('bookmarkChanged');
};

const speakZh = () => {
  if (!props.country) return;
  speechService.speak(`${props.country.nameZh}，首都${props.country.capitalZh}`, { lang: 'zh-TW' });
};

const speakEn = () => {
  if (!props.country) return;
  speechService.speak(`${props.country.nameEn}, capital ${props.country.capitalEn}`, { lang: 'en-US' });
};

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.country) {
    emit('close');
  }
};

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<style scoped>
.dossier-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.dossier-panel {
  width: 100%;
  max-width: 720px;
  max-height: 90vh;
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  border-radius: 22px;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dossier-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border-color);
  background: linear-gradient(180deg, var(--bg-secondary) 0%, var(--bg-card) 100%);
}

.dossier-hero-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.dossier-flag-frame {
  width: 84px;
  height: 58px;
  flex-shrink: 0;
  border-radius: 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3px;
  box-shadow: var(--shadow-xs);
}

.dossier-flag-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
}

.dossier-title-col {
  min-width: 0;
}

.dossier-name-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.dossier-zh {
  font-size: 1.32rem;
  font-weight: 900;
  line-height: 1.2;
}

.iso-tag {
  font-family: var(--font-family-mono);
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--primary-light);
  color: var(--primary);
  border: 1px solid var(--primary-border);
}

.special-ratio-tag {
  font-size: 0.68rem;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--warning-bg);
  color: var(--warning);
}

.dossier-en {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin-top: 2px;
}

.dossier-subregion {
  font-size: 0.76rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.dossier-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.mini-action-btn,
.close-btn {
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  border-radius: 9px;
  padding: 6px 9px;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.15s ease;
}

.mini-action-btn:hover,
.close-btn:hover {
  border-color: var(--primary-border);
  color: var(--primary);
  background: var(--primary-light);
}

.mini-action-btn.bookmarked {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(245, 158, 11, 0.45);
  color: #d97706;
}

.dossier-tabs {
  display: flex;
  gap: 6px;
  padding: 10px 20px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card);
}

.d-tab {
  flex: 1;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: all 0.15s ease;
}

.d-tab.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
  box-shadow: 0 3px 10px var(--primary-glow);
}

.tab-dot-count {
  font-size: 0.7rem;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.25);
  font-weight: 900;
}

.d-tab:not(.active) .tab-dot-count {
  background: var(--warning-bg);
  color: var(--warning);
}

.dossier-body {
  padding: 16px 20px 22px;
  overflow-y: auto;
  flex: 1;
}

.dossier-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.neighbors-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.neighbors-label {
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--text-muted);
}

.neighbors-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.neighbor-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.neighbor-chip:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-light);
}

.nb-flag {
  width: 18px;
  height: 13px;
  object-fit: contain;
  border-radius: 2px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.stat-tile {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.st-label {
  font-size: 0.73rem;
  font-weight: 700;
  color: var(--text-muted);
}

.st-val {
  font-size: 1.02rem;
  font-weight: 900;
  color: var(--text-primary);
  line-height: 1.25;
}

.st-val-sm {
  font-size: 0.88rem;
}

.st-sub {
  font-size: 0.71rem;
  color: var(--text-secondary);
}

.mini-meter {
  height: 5px;
  background: var(--border-color);
  border-radius: 999px;
  overflow: hidden;
  margin-top: 4px;
}

.mini-meter-fill {
  height: 100%;
  border-radius: 999px;
}

.gdp-fill {
  background: linear-gradient(90deg, #10b981, #047857);
}

.hap-fill {
  background: linear-gradient(90deg, #f59e0b, #ea580c);
}

.highlights-card {
  background: var(--primary-light);
  border: 1px solid var(--primary-border);
  border-radius: 14px;
  padding: 13px 15px;
}

.hl-title {
  font-size: 0.86rem;
  font-weight: 900;
  color: var(--primary);
  margin-bottom: 6px;
}

.hl-list {
  margin-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.85rem;
  color: var(--text-primary);
  line-height: 1.55;
}

.mnemonic-spotlight {
  background: linear-gradient(135deg, var(--primary-light), rgba(212, 175, 55, 0.14));
  border: 1.5px solid var(--primary-border);
  border-radius: 14px;
  padding: 14px 16px;
}

.mn-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 900;
  color: var(--primary);
  margin-bottom: 6px;
}

.mn-text {
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.6;
}

.symbolism-card,
.twins-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 14px 16px;
}

.sym-title,
.twins-title {
  font-size: 0.88rem;
  font-weight: 900;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.sym-text,
.twins-tip {
  font-size: 0.85rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.tags-cluster {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.color-tag,
.pattern-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.swatch-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.2);
}

.twins-compare-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(125px, 1fr));
  gap: 10px;
  margin-top: 12px;
}

.twin-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 28px 8px 10px;
  border-radius: 12px;
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  text-align: center;
  color: var(--text-primary);
}

.twin-card.is-current {
  border-color: var(--primary);
  background: var(--primary-light);
}

.twin-card.is-clickable {
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease;
}

.twin-card.is-clickable:hover {
  transform: translateY(-2px);
  border-color: var(--primary);
}

.twin-role {
  position: absolute;
  top: 6px;
  right: 6px;
  font-size: 0.64rem;
  font-weight: 900;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--primary);
  color: #fff;
}

.twin-role.diff {
  background: var(--warning-bg);
  color: var(--warning);
}

.twin-flag {
  width: 78px;
  height: 52px;
  object-fit: contain;
  margin-top: 2px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.12));
}

.twin-en {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.unique-flag-note {
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--success-bg);
  color: var(--success);
  font-size: 0.85rem;
}

.dossier-fade-enter-active,
.dossier-fade-leave-active {
  transition: opacity 0.2s ease;
}
.dossier-fade-enter-active .dossier-panel,
.dossier-fade-leave-active .dossier-panel {
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
.dossier-fade-enter-from,
.dossier-fade-leave-to {
  opacity: 0;
}
.dossier-fade-enter-from .dossier-panel,
.dossier-fade-leave-to .dossier-panel {
  transform: translateY(18px) scale(0.97);
}

@media (max-width: 640px) {
  .dossier-overlay {
    padding: 0;
    align-items: flex-end;
  }
  .dossier-panel {
    max-height: 92vh;
    border-radius: 20px 20px 0 0;
  }
  .dossier-header {
    flex-direction: column;
    padding: 14px 16px 12px;
  }
  .dossier-header-actions {
    width: 100%;
    justify-content: flex-end;
  }
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
