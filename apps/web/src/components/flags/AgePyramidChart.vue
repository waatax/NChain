<template>
  <div class="pyramid-wrapper">
    <!-- Top Archetype & Summary Header -->
    <div class="pyramid-header-row">
      <div class="archetype-pill" :style="{ '--arch-color': meta.color }">
        <span class="arch-emoji">{{ meta.badge }}</span>
        <span class="arch-label">{{ meta.label }}</span>
      </div>
      <div class="median-chip" v-if="country.medianAge !== null">
        中位年齡 <strong>{{ country.medianAge }} 歲</strong>
        <span class="world-diff" :class="ageDiffClass">
          ({{ ageDiffText }})
        </span>
      </div>
    </div>

    <p class="archetype-desc">{{ meta.desc }}</p>

    <!-- 3-Tier Population Structure Bar -->
    <div class="structure-bar-box" v-if="country.youthPct !== null">
      <div class="structure-labels">
        <span class="s-lbl youth">👶 0–14歲 <strong>{{ country.youthPct }}%</strong></span>
        <span class="s-lbl working">💼 15–64歲 <strong>{{ country.workingPct }}%</strong></span>
        <span class="s-lbl senior">🧓 65歲+ <strong>{{ country.seniorPct }}%</strong></span>
      </div>
      <div class="structure-stacked-bar">
        <div class="seg-youth" :style="{ width: `${country.youthPct}%` }"></div>
        <div class="seg-working" :style="{ width: `${country.workingPct}%` }"></div>
        <div class="seg-senior" :style="{ width: `${country.seniorPct}%` }"></div>
      </div>
    </div>

    <!-- Interactive Age Pyramid Chart -->
    <div class="pyramid-chart-card" v-if="reversedBands.length > 0">
      <div class="pyramid-axis-header">
        <span class="axis-male">♂ 男性 (Male)</span>
        <span class="axis-center">年齡層</span>
        <span class="axis-female">女性 (Female) ♀</span>
      </div>

      <div class="pyramid-rows">
        <div
          v-for="band in reversedBands"
          :key="band.label"
          class="pyramid-row"
          :class="{ 'is-active': activeBand?.label === band.label }"
          @mouseenter="activeBand = band"
          @click="activeBand = band"
        >
          <!-- Male Bar (right-aligned toward center) -->
          <div class="bar-side left">
            <span class="bar-val">{{ band.male.toFixed(1) }}%</span>
            <div class="bar-track left-track">
              <div
                class="bar-fill male-fill"
                :style="{ width: `${(band.male / maxBarPct) * 100}%` }"
              ></div>
            </div>
          </div>

          <!-- Center Age Label -->
          <div class="age-label">{{ band.label }}</div>

          <!-- Female Bar (left-aligned from center) -->
          <div class="bar-side right">
            <div class="bar-track right-track">
              <div
                class="bar-fill female-fill"
                :style="{ width: `${(band.female / maxBarPct) * 100}%` }"
              ></div>
            </div>
            <span class="bar-val">{{ band.female.toFixed(1) }}%</span>
          </div>
        </div>
      </div>

      <!-- Hover / Tap Cohort Inspector -->
      <div class="cohort-inspector">
        <template v-if="activeBand">
          <strong>{{ activeBand.label }} 歲世代：</strong>
          佔總人口 <strong>{{ (activeBand.male + activeBand.female).toFixed(1) }}%</strong>
          （約 {{ formatCohortPop(activeBand.male + activeBand.female) }}）｜
          男 {{ activeBand.male.toFixed(1) }}% · 女 {{ activeBand.female.toFixed(1) }}%
        </template>
        <template v-else>
          👆 點選或滑動任一年齡橫條，查看該世代人口佔比與人數推估
        </template>
      </div>
    </div>

    <!-- Extra Demographic Indicators Row -->
    <div class="demo-mini-grid">
      <div class="demo-mini-card">
        <span class="mini-k">預期壽命</span>
        <strong class="mini-v">{{ country.lifeExpectancy ? `${country.lifeExpectancy} 歲` : '—' }}</strong>
        <span class="mini-sub">全球均線 {{ WORLD_BENCHMARKS.lifeExpectancy }} 歲</span>
      </div>
      <div class="demo-mini-card">
        <span class="mini-k">總生育率</span>
        <strong class="mini-v">{{ country.fertilityRate ? `${country.fertilityRate} 胎` : '—' }}</strong>
        <span class="mini-sub">人口替代線 2.1 胎</span>
      </div>
      <div class="demo-mini-card">
        <span class="mini-k">中位年齡全球排名</span>
        <strong class="mini-v">{{ country.medianAgeRank ? `第 ${country.medianAgeRank} 老` : '—' }}</strong>
        <span class="mini-sub">共 197 國（均線 {{ WORLD_BENCHMARKS.medianAge }} 歲）</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { AgePyramidBand, FlagCountry } from '../../domain/flagTypes';
import { formatPopulation, PYRAMID_META, WORLD_BENCHMARKS } from '../../data/flagMemoryData';

const props = defineProps<{
  country: FlagCountry;
}>();

const activeBand = ref<AgePyramidBand | null>(null);

watch(
  () => props.country.code,
  () => {
    activeBand.value = null;
  }
);

const meta = computed(() => PYRAMID_META[props.country.pyramidType] || PYRAMID_META.stationary);

const reversedBands = computed(() => [...(props.country.agePyramid || [])].reverse());

const maxBarPct = computed(() => {
  let m = 8;
  for (const b of props.country.agePyramid || []) {
    if (b.male > m) m = b.male;
    if (b.female > m) m = b.female;
  }
  return Math.ceil(m + 1);
});

const ageDiffText = computed(() => {
  if (props.country.medianAge === null) return '';
  const diff = props.country.medianAge - WORLD_BENCHMARKS.medianAge;
  if (Math.abs(diff) < 0.4) return '接近世界平均';
  return diff > 0 ? `比全球平均老 ${diff.toFixed(1)} 歲` : `比全球平均年輕 ${Math.abs(diff).toFixed(1)} 歲`;
});

const ageDiffClass = computed(() => {
  if (props.country.medianAge === null) return '';
  return props.country.medianAge >= WORLD_BENCHMARKS.medianAge ? 'older' : 'younger';
});

const formatCohortPop = (pct: number): string => {
  if (!props.country.population) return '—';
  return formatPopulation(Math.round((props.country.population * pct) / 100));
};
</script>

<style scoped>
.pyramid-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pyramid-header-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.archetype-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--arch-color);
  background: color-mix(in srgb, var(--arch-color) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--arch-color) 32%, transparent);
}

.median-chip {
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.world-diff.older {
  color: #d97706;
  font-weight: 700;
}

.world-diff.younger {
  color: #16a34a;
  font-weight: 700;
}

.archetype-desc {
  font-size: 0.82rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.structure-bar-box {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 10px 12px;
}

.structure-labels {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.76rem;
  margin-bottom: 6px;
}

.s-lbl.youth { color: #059669; }
.s-lbl.working { color: #2563eb; }
.s-lbl.senior { color: #d97706; }

.structure-stacked-bar {
  display: flex;
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  gap: 2px;
}

.seg-youth { background: #10b981; transition: width 0.35s ease; }
.seg-working { background: #3b82f6; transition: width 0.35s ease; }
.seg-senior { background: #f59e0b; transition: width 0.35s ease; }

.pyramid-chart-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 12px 14px;
}

.pyramid-axis-header {
  display: grid;
  grid-template-columns: 1fr 56px 1fr;
  align-items: center;
  font-size: 0.75rem;
  font-weight: 800;
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--border-color);
}

.axis-male { text-align: right; padding-right: 8px; color: #2563eb; }
.axis-center { text-align: center; color: var(--text-muted); }
.axis-female { text-align: left; padding-left: 8px; color: #e11d48; }

.pyramid-rows {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pyramid-row {
  display: grid;
  grid-template-columns: 1fr 56px 1fr;
  align-items: center;
  padding: 3px 4px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.pyramid-row:hover,
.pyramid-row.is-active {
  background: var(--primary-light);
}

.bar-side {
  display: flex;
  align-items: center;
  gap: 6px;
}

.bar-side.left {
  justify-content: flex-end;
}

.bar-side.right {
  justify-content: flex-start;
}

.bar-track {
  flex: 1;
  height: 13px;
  background: color-mix(in srgb, var(--border-color) 45%, transparent);
  border-radius: 4px;
  overflow: hidden;
  display: flex;
}

.left-track {
  justify-content: flex-end;
}

.right-track {
  justify-content: flex-start;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.male-fill {
  background: linear-gradient(90deg, #60a5fa, #2563eb);
}

.female-fill {
  background: linear-gradient(90deg, #e11d48, #fb7185);
}

.bar-val {
  font-family: var(--font-family-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-secondary);
  width: 34px;
  flex-shrink: 0;
}

.bar-side.left .bar-val {
  text-align: right;
}

.age-label {
  text-align: center;
  font-family: var(--font-family-mono);
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--text-primary);
}

.cohort-inspector {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--bg-card);
  border: 1px dashed var(--primary-border);
  font-size: 0.76rem;
  color: var(--text-secondary);
  text-align: center;
}

.demo-mini-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.demo-mini-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: center;
}

.mini-k {
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 700;
}

.mini-v {
  font-size: 0.96rem;
  font-weight: 900;
  color: var(--text-primary);
}

.mini-sub {
  font-size: 0.68rem;
  color: var(--text-muted);
}

@media (max-width: 560px) {
  .demo-mini-grid {
    grid-template-columns: 1fr;
  }
  .bar-val {
    width: 30px;
    font-size: 0.66rem;
  }
}
</style>
