<template>
  <div class="memory-lab">
    <!-- Intro Hero -->
    <div class="lab-hero card mb-16">
      <div class="lab-hero-badge">🧠 記憶大師的 197 國速記藍圖</div>
      <h3>用「家族分群」與「雙胞胎防呆」征服全地球國旗</h3>
      <p class="text-secondary mt-6">
        別死背 197 面零散國旗！利用 NChain 的「組塊化記憶 (Chunking)」與「差異對比編碼」，先認識 6 大色系家族，再一次攻克 12 組世紀撞臉大魔王，記憶效率立刻提升 5 倍！
      </p>
    </div>

    <!-- Section 1: 12 Twin Trap Groups -->
    <div class="lab-section mb-24">
      <div class="lab-sec-header">
        <h4>👯 12 組「世紀大撞臉」防呆解剖圖</h4>
        <span class="text-muted text-xs">點擊任一面國旗展開深度檔案，或直接把該組送進閃卡特訓！</span>
      </div>

      <div class="twins-lab-grid mt-12">
        <div v-for="group in TWIN_FLAG_GROUPS" :key="group.id" class="twin-group-card card">
          <div class="tg-head">
            <h5>{{ group.title }}</h5>
            <button
              class="btn btn-secondary btn-xs"
              @click="$emit('practiceGroup', group.codes)"
            >
              🃏 閃卡特訓
            </button>
          </div>
          <p class="tg-trap">{{ group.trapReason }}</p>

          <div class="tg-flags-row">
            <button
              v-for="code in group.codes"
              :key="code"
              class="tg-flag-btn"
              @click="$emit('openDossier', { code, tab: 'memory' })"
            >
              <img :src="getFlagUrl(code)" :alt="getNameZh(code)" class="tg-flag-img" />
              <span class="tg-flag-name">{{ getNameZh(code) }}</span>
            </button>
          </div>

          <div class="tg-key">
            <strong>💡 一秒分辨口訣：</strong>{{ group.memoryKey }}
          </div>
        </div>
      </div>
    </div>

    <!-- Section 2: 6 Major Flag Families -->
    <div class="lab-section">
      <div class="lab-sec-header">
        <h4>🎨 6 大國旗色系家族與世界奇觀</h4>
        <span class="text-muted text-xs">看懂背後的歷史基因，記住一面就能串聯整個區域！</span>
      </div>

      <div class="families-grid mt-12">
        <div v-for="fam in FLAG_FAMILIES" :key="fam.id" class="family-card card">
          <div class="fam-head">
            <div>
              <h5>{{ fam.title }}</h5>
              <p class="fam-sub">{{ fam.subtitle }}</p>
            </div>
            <button
              class="btn btn-secondary btn-xs"
              @click="$emit('practiceGroup', fam.codes)"
            >
              🃏 練這組
            </button>
          </div>

          <div class="fam-flags-wrap">
            <button
              v-for="code in fam.codes"
              :key="code"
              class="fam-flag-chip"
              @click="$emit('openDossier', { code, tab: 'overview' })"
            >
              <img :src="getFlagUrl(code)" :alt="getNameZh(code)" class="fam-flag-img" />
              <span>{{ getNameZh(code) }}</span>
            </button>
          </div>

          <div class="fam-tip">
            <span>📌</span>
            <span>{{ fam.tip }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { FlagCountry } from '../../domain/flagTypes';
import { FLAG_FAMILIES, TWIN_FLAG_GROUPS } from '../../data/flagMemoryData';
import { flagRepo } from '../../repositories/FlagProgressRepository';

const props = defineProps<{
  countries: FlagCountry[];
}>();

defineEmits<{
  (e: 'openDossier', payload: { code: string; tab?: 'overview' | 'pyramid' | 'memory' }): void;
  (e: 'practiceGroup', codes: string[]): void;
}>();

const nameMap = computed(() => {
  const m = new Map<string, string>();
  for (const c of props.countries) m.set(c.code, c.nameZh);
  return m;
});

const getNameZh = (code: string) => nameMap.value.get(code) || code;
const getFlagUrl = (code: string) => flagRepo.getFlagUrl(code);
</script>

<style scoped>
.lab-hero {
  background: linear-gradient(135deg, var(--primary-light), var(--bg-card));
  border: 1.5px solid var(--primary-border);
  padding: 20px 22px;
}

.lab-hero-badge {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 900;
  color: var(--primary);
  margin-bottom: 6px;
}

.lab-hero p {
  font-size: 0.88rem;
  line-height: 1.65;
}

.lab-sec-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}

.lab-sec-header h4 {
  font-size: 1.08rem;
  font-weight: 900;
}

.twins-lab-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.twin-group-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tg-head,
.fam-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.tg-head h5,
.fam-head h5 {
  font-size: 0.98rem;
  font-weight: 900;
}

.tg-trap,
.fam-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
  line-height: 1.45;
}

.tg-flags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tg-flag-btn {
  flex: 1;
  min-width: 72px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 6px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.tg-flag-btn:hover {
  border-color: var(--primary);
  background: var(--primary-light);
  transform: translateY(-2px);
}

.tg-flag-img {
  width: 58px;
  height: 38px;
  object-fit: contain;
  border-radius: 3px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.14));
}

.tg-flag-name {
  font-size: 0.75rem;
  font-weight: 800;
  text-align: center;
}

.tg-key {
  font-size: 0.81rem;
  line-height: 1.55;
  color: var(--text-primary);
  background: var(--primary-light);
  border: 1px solid var(--primary-border);
  border-radius: 10px;
  padding: 9px 11px;
  margin-top: auto;
}

.families-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.family-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fam-flags-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.fam-flag-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 9px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.fam-flag-chip:hover {
  border-color: var(--primary);
  background: var(--primary-light);
}

.fam-flag-img {
  width: 24px;
  height: 16px;
  object-fit: contain;
  border-radius: 2px;
}

.fam-tip {
  display: flex;
  gap: 6px;
  font-size: 0.81rem;
  color: var(--text-secondary);
  line-height: 1.55;
  background: var(--bg-secondary);
  padding: 9px 11px;
  border-radius: 10px;
  margin-top: auto;
}

@media (max-width: 760px) {
  .twins-lab-grid,
  .families-grid {
    grid-template-columns: 1fr;
  }
}
</style>
