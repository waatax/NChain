<template>
  <div class="world-map-shell" :class="{ 'compact-mode': mode === 'focus' }">
    <!-- Top Controls Bar -->
    <div class="map-toolbar" v-if="mode === 'atlas'">
      <div class="map-lens-pills">
        <button
          v-for="m in lensModes"
          :key="m.id"
          class="map-pill-btn"
          :class="{ active: colorMode === m.id }"
          @click="$emit('update:colorMode', m.id)"
        >
          <span>{{ m.icon }}</span>
          <span>{{ m.label }}</span>
        </button>
      </div>
      <div class="map-zoom-pills">
        <button
          class="zoom-chip"
          :class="{ active: activeRegion === 'world' }"
          @click="setRegion('world')"
        >
          🌐 全球
        </button>
        <button
          v-for="c in continentList"
          :key="c.id"
          class="zoom-chip"
          :class="{ active: activeRegion === c.id }"
          @click="setRegion(c.id)"
        >
          {{ c.emoji }} {{ c.label }}
        </button>
      </div>
    </div>

    <!-- Focus mode mini toggle -->
    <div class="focus-map-controls" v-else>
      <span class="focus-coord-badge" v-if="selectedCountry">
        📍 {{ selectedCountry.lat >= 0 ? `${selectedCountry.lat}°N` : `${Math.abs(selectedCountry.lat)}°S` }},
        {{ selectedCountry.lng >= 0 ? `${selectedCountry.lng}°E` : `${Math.abs(selectedCountry.lng)}°W` }}
      </span>
      <button class="zoom-chip" @click="focusZoomed = !focusZoomed">
        {{ focusZoomed ? '🌐 切換全球視角' : '🔍 放大聚焦此國' }}
      </button>
    </div>

    <!-- Main SVG Viewport -->
    <div
      class="map-svg-frame"
      :style="{ background: isDark ? '#0a1322' : '#dbe9f6' }"
      @mouseleave="hoveredCode = null"
    >
      <svg
        v-if="worldMap"
        :viewBox="computedViewBox"
        class="world-svg"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="世界互動地圖"
      >
        <defs>
          <radialGradient :id="oceanGradId" cx="50%" cy="45%" r="65%">
            <stop offset="0%" :stop-color="isDark ? '#122038' : '#eaf4fc'" />
            <stop offset="100%" :stop-color="isDark ? '#09111f' : '#d6e7f6'" />
          </radialGradient>
        </defs>

        <!-- Ocean Background (oversized so zoomed viewBoxes never expose edge bars) -->
        <rect x="-600" y="-300" width="2200" height="1200" :fill="`url(#${oceanGradId})`" />

        <!-- Subtle Equator & Tropics Gridlines -->
        <line
          x1="10"
          :y1="equatorY"
          :x2="worldMap.width - 10"
          :y2="equatorY"
          class="map-equator-line"
        />

        <!-- Country Polygons -->
        <g class="map-land-layer">
          <path
            v-for="feat in worldMap.features"
            :key="feat.code"
            :d="feat.d"
            class="map-country-path"
            :class="{
              'is-selected': feat.code === selectedCode,
              'is-neighbor': neighborSet.has(feat.code),
              'is-hovered': feat.code === hoveredCode,
              'is-interactive': countryLookup.has(feat.code),
            }"
            :style="{ fill: getCountryFill(feat.code) }"
            @mouseenter="onHover(feat.code, $event)"
            @mousemove="onMove($event)"
            @click="onSelect(feat.code)"
          />
        </g>

        <!-- Microstate / Island Clickable Dots (countries without 110m polygon) -->
        <g class="map-microstates-layer">
          <circle
            v-for="mc in microstateCountries"
            :key="mc.code"
            :cx="mc.px"
            :cy="mc.py"
            :r="mc.code === selectedCode ? 5.5 : hoveredCode === mc.code ? 4.5 : 2.7"
            class="microstate-dot"
            :class="{ 'is-selected': mc.code === selectedCode }"
            :style="{ fill: getCountryFill(mc.code) }"
            @mouseenter="onHover(mc.code, $event)"
            @mousemove="onMove($event)"
            @click="onSelect(mc.code)"
          />
        </g>

        <!-- Selected Country Pulsing Radar Pin -->
        <g v-if="selectedCountry" class="selected-pin-layer" style="pointer-events: none;">
          <circle
            :cx="selectedCountry.px"
            :cy="selectedCountry.py"
            :r="focusZoomed && mode === 'focus' ? 11 : 16"
            class="pin-pulse-ring"
          />
          <circle
            :cx="selectedCountry.px"
            :cy="selectedCountry.py"
            :r="focusZoomed && mode === 'focus' ? 3.5 : 5"
            class="pin-core-dot"
          />
        </g>
      </svg>

      <!-- Floating Hover Tooltip -->
      <div
        v-if="hoveredCountry"
        class="map-tooltip"
        :style="{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }"
      >
        <img :src="getFlagUrl(hoveredCountry.code)" :alt="hoveredCountry.nameZh" class="tooltip-flag" />
        <div class="tooltip-info">
          <div class="tooltip-name">{{ hoveredCountry.nameZh }}</div>
          <div class="tooltip-en">{{ hoveredCountry.nameEn }}</div>
          <div class="tooltip-stat" v-if="mode === 'atlas'">
            <template v-if="colorMode === 'mastery'">
              {{ getMasteryLabel(hoveredCountry.code) }}
            </template>
            <template v-else-if="colorMode === 'gdp'">
              人均 GDP：{{ formatGDP(hoveredCountry.gdpPerCapita) }}
              <span v-if="hoveredCountry.gdpPerCapitaRank">(#{{ hoveredCountry.gdpPerCapitaRank }})</span>
            </template>
            <template v-else-if="colorMode === 'happiness'">
              幸福指數：{{ hoveredCountry.happinessScore ? `${hoveredCountry.happinessScore} / 10 (#${hoveredCountry.happinessRank})` : '未評比' }}
            </template>
            <template v-else-if="colorMode === 'age'">
              中位年齡：{{ hoveredCountry.medianAge ? `${hoveredCountry.medianAge} 歲` : '—' }}
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Legend Strip -->
    <div class="map-legend" v-if="mode === 'atlas'">
      <template v-if="colorMode === 'mastery'">
        <span class="legend-item"><i style="background:#D4AF37"></i> 已精熟 (Lv.4-5)</span>
        <span class="legend-item"><i style="background:#3B82F6"></i> 學習中</span>
        <span class="legend-item"><i style="background:var(--map-land-base)"></i> 尚未探索</span>
      </template>
      <template v-else-if="colorMode === 'gdp'">
        <span class="legend-item"><i style="background:#047857"></i> &gt;$45k</span>
        <span class="legend-item"><i style="background:#10B981"></i> $15k–45k</span>
        <span class="legend-item"><i style="background:#6EE7B7"></i> $5k–15k</span>
        <span class="legend-item"><i style="background:#CBD5E1"></i> &lt;$5k</span>
      </template>
      <template v-else-if="colorMode === 'happiness'">
        <span class="legend-item"><i style="background:#D97706"></i> ≥6.8 (極高)</span>
        <span class="legend-item"><i style="background:#F59E0B"></i> 5.8–6.8</span>
        <span class="legend-item"><i style="background:#FCD34D"></i> 4.8–5.8</span>
        <span class="legend-item"><i style="background:#94A3B8"></i> &lt;4.8 / 未評</span>
      </template>
      <template v-else-if="colorMode === 'age'">
        <span class="legend-item"><i style="background:#16A34A"></i> &lt;22 歲 (超年輕)</span>
        <span class="legend-item"><i style="background:#38BDF8"></i> 22–34 歲</span>
        <span class="legend-item"><i style="background:#6366F1"></i> 34–42 歲</span>
        <span class="legend-item"><i style="background:#DB2777"></i> ≥42 歲 (高齡)</span>
      </template>
      <span class="legend-hint">👆 點擊任一國家展開深度檔案</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { ContinentId, FlagCardProgress, FlagCountry, WorldMapData } from '../../domain/flagTypes';
import { CONTINENT_META, formatGDP } from '../../data/flagMemoryData';
import { flagRepo } from '../../repositories/FlagProgressRepository';
import { useAppStore } from '../../stores/app';

export type MapColorMode = 'mastery' | 'gdp' | 'happiness' | 'age';

const props = withDefaults(
  defineProps<{
    worldMap: WorldMapData | null;
    countries: FlagCountry[];
    selectedCode?: string | null;
    mode?: 'atlas' | 'focus';
    colorMode?: MapColorMode;
    progressMap?: Record<string, FlagCardProgress>;
  }>(),
  {
    selectedCode: null,
    mode: 'atlas',
    colorMode: 'mastery',
    progressMap: () => ({}),
  }
);

const emit = defineEmits<{
  (e: 'select', code: string): void;
  (e: 'update:colorMode', mode: MapColorMode): void;
}>();

const appStore = useAppStore();
const isDark = computed(() => appStore.settings.theme === 'dark');
const oceanGradId = computed(() => `oceanGlow-${props.mode}-${isDark.value ? 'd' : 'l'}`);

const activeRegion = ref<'world' | ContinentId>('world');
const focusZoomed = ref(true);
const hoveredCode = ref<string | null>(null);
const tooltipPos = ref({ x: 0, y: 0 });

watch(
  () => props.selectedCode,
  () => {
    if (props.mode === 'focus') {
      focusZoomed.value = true;
    }
  }
);

const lensModes: { id: MapColorMode; icon: string; label: string }[] = [
  { id: 'mastery', icon: '🏆', label: '記憶進度' },
  { id: 'gdp', icon: '💰', label: '人均 GDP' },
  { id: 'happiness', icon: '😊', label: '幸福指數' },
  { id: 'age', icon: '👥', label: '中位年齡' },
];

const continentList = Object.values(CONTINENT_META);

const countryLookup = computed(() => {
  const m = new Map<string, FlagCountry>();
  for (const c of props.countries) m.set(c.code, c);
  return m;
});

const polygonCodes = computed(() => {
  const s = new Set<string>();
  if (props.worldMap) {
    for (const f of props.worldMap.features) s.add(f.code);
  }
  return s;
});

const microstateCountries = computed(() =>
  props.countries.filter((c) => !polygonCodes.value.has(c.code))
);

const selectedCountry = computed(() =>
  props.selectedCode ? countryLookup.value.get(props.selectedCode) || null : null
);

const neighborSet = computed(() => new Set(selectedCountry.value?.borders || []));

const hoveredCountry = computed(() =>
  hoveredCode.value ? countryLookup.value.get(hoveredCode.value) || null : null
);

// Equator projected Y for Kavrayskiy VII cropped [-58, 84] into 480px
const equatorY = computed(() => {
  const yMax = (84 * Math.PI) / 180;
  const yMin = (-58 * Math.PI) / 180;
  return Number((((yMax - 0) / (yMax - yMin)) * (480 - 16) + 8).toFixed(1));
});

const computedViewBox = computed(() => {
  if (!props.worldMap) return '0 0 1000 480';
  const W = props.worldMap.width;
  const H = props.worldMap.height;

  if (props.mode === 'focus' && focusZoomed.value && selectedCountry.value) {
    const feat = props.worldMap.features.find((f) => f.code === selectedCountry.value!.code);
    let minX: number, minY: number, maxX: number, maxY: number;
    if (feat) {
      [minX, minY, maxX, maxY] = feat.bbox;
      // Guard against antimeridian-spanning giants like RU or US (Alaska+Hawaii)
      if (maxX - minX > 520) {
        const cx = selectedCountry.value.px;
        const cy = selectedCountry.value.py;
        minX = cx - 160;
        maxX = cx + 160;
        minY = cy - 95;
        maxY = cy + 95;
      }
    } else {
      const cx = selectedCountry.value.px;
      const cy = selectedCountry.value.py;
      minX = cx - 80;
      maxX = cx + 80;
      minY = cy - 50;
      maxY = cy + 50;
    }

    // Pad generously so regional context & neighbor countries are clearly visible
    const bw = Math.max(maxX - minX, 90);
    const bh = Math.max(maxY - minY, 55);
    const padX = Math.max(bw * 0.65, 95);
    const padY = Math.max(bh * 0.65, 55);
    let vx = minX - padX;
    let vy = minY - padY;
    let vw = bw + padX * 2;
    let vh = bh + padY * 2;

    // Maintain ~2:1 map aspect ratio
    const targetRatio = W / H;
    if (vw / vh < targetRatio) {
      const newW = vh * targetRatio;
      vx -= (newW - vw) / 2;
      vw = newW;
    } else {
      const newH = vw / targetRatio;
      vy -= (newH - vh) / 2;
      vh = newH;
    }

    vw = Math.min(W, Math.max(240, vw));
    vh = Math.min(H, Math.max(120, vh));
    vx = Math.max(0, Math.min(W - vw, vx));
    vy = Math.max(0, Math.min(H - vh, vy));
    return `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`;
  }

  if (props.mode === 'atlas' && activeRegion.value !== 'world') {
    return CONTINENT_META[activeRegion.value].viewBox;
  }

  return `0 0 ${W} ${H}`;
});

const setRegion = (r: 'world' | ContinentId) => {
  activeRegion.value = r;
};

const getFlagUrl = (code: string) => flagRepo.getFlagUrl(code);

const getMasteryLabel = (code: string): string => {
  const p = props.progressMap[code];
  if (!p || (p.correctCount === 0 && p.wrongCount === 0 && p.box === 0)) return '⚪ 尚未探索';
  if (p.box >= 4) return `🏆 已精熟 (箱 ${p.box})`;
  return `📘 學習中 (箱 ${p.box})`;
};

const getCountryFill = (code: string): string => {
  const landBase = isDark.value ? '#2f3c4f' : '#cbd5e1';
  const landMuted = isDark.value ? '#1e2836' : '#dfe6ee';

  if (props.mode === 'focus') {
    if (code === props.selectedCode) return '#D4AF37';
    if (neighborSet.value.has(code)) return isDark.value ? '#475b78' : '#93b4dc';
    return landBase;
  }

  if (code === props.selectedCode) return '#D4AF37';
  const c = countryLookup.value.get(code);
  if (!c) return landMuted;

  if (props.colorMode === 'mastery') {
    const p = props.progressMap[code];
    if (p && p.box >= 4) return '#D4AF37';
    if (p && (p.correctCount > 0 || p.wrongCount > 0 || p.box > 0)) return '#3B82F6';
    return landBase;
  }

  if (props.colorMode === 'gdp') {
    const g = c.gdpPerCapita;
    if (g === null) return landMuted;
    if (g >= 45000) return '#059669';
    if (g >= 15000) return '#10B981';
    if (g >= 5000) return '#6EE7B7';
    return isDark.value ? '#475569' : '#CBD5E1';
  }

  if (props.colorMode === 'happiness') {
    const h = c.happinessScore;
    if (h === null) return landMuted;
    if (h >= 6.8) return '#D97706';
    if (h >= 5.8) return '#F59E0B';
    if (h >= 4.8) return '#FCD34D';
    return isDark.value ? '#475569' : '#94A3B8';
  }

  if (props.colorMode === 'age') {
    const a = c.medianAge;
    if (a === null) return landMuted;
    if (a < 22) return '#16A34A';
    if (a < 34) return '#38BDF8';
    if (a < 42) return '#6366F1';
    return '#DB2777';
  }

  return landBase;
};

const onHover = (code: string, ev: MouseEvent) => {
  if (!countryLookup.value.has(code)) return;
  hoveredCode.value = code;
  onMove(ev);
};

const onMove = (ev: MouseEvent) => {
  const target = (ev.currentTarget as Element)?.closest('.map-svg-frame');
  if (!target) return;
  const rect = target.getBoundingClientRect();
  let x = ev.clientX - rect.left + 14;
  let y = ev.clientY - rect.top - 12;
  if (x > rect.width - 190) x = Math.max(8, ev.clientX - rect.left - 190);
  if (y > rect.height - 80) y = Math.max(8, rect.height - 85);
  if (y < 8) y = 8;
  tooltipPos.value = { x, y };
};

const onSelect = (code: string) => {
  if (!countryLookup.value.has(code)) return;
  emit('select', code);
};
</script>

<style scoped>
.world-map-shell {
  --map-ocean-inner: #eaf3fb;
  --map-ocean-outer: #dbe9f6;
  --map-land-base: #cbd5e1;
  --map-land-muted: #dfe6ee;
  --map-stroke: #ffffff;
  width: 100%;
}

:global(html.dark) .world-map-shell {
  --map-ocean-inner: #0f1b2d;
  --map-ocean-outer: #09111f;
  --map-land-base: #2d3848;
  --map-land-muted: #1f2836;
  --map-stroke: #111827;
}

.map-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.map-lens-pills,
.map-zoom-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.map-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s ease;
}

.map-pill-btn:hover {
  border-color: var(--primary-border);
  color: var(--primary);
}

.map-pill-btn.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
  box-shadow: 0 3px 10px var(--primary-glow);
}

.zoom-chip {
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.zoom-chip:hover {
  border-color: var(--primary-border);
  color: var(--primary);
}

.zoom-chip.active {
  background: var(--primary-light);
  color: var(--primary);
  border-color: var(--primary-border);
}

.focus-map-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.focus-coord-badge {
  font-family: var(--font-family-mono);
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-secondary);
  background: var(--bg-secondary);
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
}

.map-svg-frame {
  position: relative;
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  box-shadow: inset 0 1px 4px rgba(15, 23, 42, 0.06);
}

.world-svg {
  display: block;
  width: 100%;
  height: auto;
  max-height: 410px;
  transition: all 0.35s ease;
}

.compact-mode .world-svg {
  max-height: 245px;
}

.map-equator-line {
  stroke: var(--primary-border);
  stroke-width: 0.6;
  stroke-dasharray: 4 4;
  opacity: 0.45;
}

.map-country-path {
  stroke: var(--map-stroke);
  stroke-width: 0.55;
  vector-effect: non-scaling-stroke;
  transition: fill 0.2s ease, opacity 0.15s ease;
}

.map-country-path.is-interactive {
  cursor: pointer;
}

.map-country-path.is-interactive:hover {
  filter: brightness(1.09);
  stroke: var(--primary);
  stroke-width: 1.25;
}

.map-country-path.is-selected {
  stroke: #b45309;
  stroke-width: 1.5;
  filter: drop-shadow(0 0 4px rgba(212, 175, 55, 0.6));
}

.microstate-dot {
  stroke: var(--map-stroke);
  stroke-width: 0.8;
  cursor: pointer;
  transition: r 0.15s ease;
}

.microstate-dot.is-selected {
  stroke: #b45309;
  stroke-width: 1.4;
}

.pin-pulse-ring {
  fill: rgba(239, 68, 68, 0.22);
  stroke: #ef4444;
  stroke-width: 1.4;
  vector-effect: non-scaling-stroke;
  animation: radarPulse 1.8s ease-out infinite;
  transform-box: fill-box;
  transform-origin: center;
}

.pin-core-dot {
  fill: #dc2626;
  stroke: #ffffff;
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
}

@keyframes radarPulse {
  0% {
    transform: scale(0.75);
    opacity: 0.95;
  }
  100% {
    transform: scale(1.85);
    opacity: 0;
  }
}

.map-tooltip {
  position: absolute;
  pointer-events: none;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 11px;
  border-radius: 10px;
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-md);
  min-width: 155px;
  max-width: 230px;
}

.tooltip-flag {
  width: 34px;
  height: 24px;
  object-fit: contain;
  border-radius: 3px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
  background: #fff;
}

.tooltip-name {
  font-size: 0.84rem;
  font-weight: 800;
  color: var(--text-primary);
  line-height: 1.2;
}

.tooltip-en {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.tooltip-stat {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--primary);
  margin-top: 2px;
}

.map-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
  font-size: 0.74rem;
  color: var(--text-secondary);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}

.legend-item i {
  width: 11px;
  height: 11px;
  border-radius: 3px;
  display: inline-block;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.legend-hint {
  margin-left: auto;
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 600;
}
</style>
