<script setup lang="ts">
import { computed, ref } from 'vue'
import type { WorkItem } from '../types'

const props = defineProps<{
  items: WorkItem[]
}>()

const activeCategory = ref<string>('全部')

const categories = computed<string[]>(() => {
  const set = new Set<string>(['全部'])
  for (const item of props.items) {
    if (item.category) set.add(item.category)
  }
  return Array.from(set)
})

const filteredItems = computed<WorkItem[]>(() => {
  if (activeCategory.value === '全部') return props.items
  return props.items.filter((item) => item.category === activeCategory.value)
})
</script>

<template>
  <div class="works-showcase">
    <div v-if="categories.length > 2" class="works-filters">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        class="filter-pill"
        :class="{ active: activeCategory === cat }"
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div class="works-grid">
      <article
        v-for="item in filteredItems"
        :key="item.id"
        class="work-card"
        :style="{ '--work-accent': item.accent || 'var(--vp-c-brand-1)' }"
      >
        <div class="work-card-head">
          <div class="work-icon">{{ item.icon }}</div>
          <div class="work-meta">
            <span class="work-category">{{ item.category }}</span>
            <span v-if="item.status" class="work-status">{{ item.status }}</span>
            <span v-if="item.updatedAt" class="work-date">{{ item.updatedAt }}</span>
          </div>
        </div>

        <h2 class="work-title">{{ item.title }}</h2>
        <p class="work-subtitle">{{ item.subtitle }}</p>
        <p class="work-desc">{{ item.description }}</p>

        <ul v-if="item.highlights?.length" class="work-highlights">
          <li v-for="(hl, idx) in item.highlights" :key="idx">{{ hl }}</li>
        </ul>

        <div class="work-tags">
          <span v-for="tag in item.tags" :key="tag" class="work-tag">{{ tag }}</span>
        </div>

        <div class="work-actions">
          <a class="work-btn primary" :href="item.url" target="_blank" rel="noopener noreferrer">
            🚀 全屏打开作品
          </a>
          <a class="work-btn secondary" :href="item.url">
            当前页进入 →
          </a>
          <a
            v-if="item.repo"
            class="work-btn ghost"
            :href="item.repo"
            target="_blank"
            rel="noopener noreferrer"
          >
            源码
          </a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped lang="scss">
.works-showcase {
  margin-top: 24px;
}

.works-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.filter-pill {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    border-color: var(--vp-c-brand-1);
    color: var(--vp-c-text-1);
  }

  &.active {
    background: var(--vp-c-brand-1);
    border-color: var(--vp-c-brand-1);
    color: #fff;
  }
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.work-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 22px 24px;
  border-radius: 16px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 20px;
    right: 20px;
    height: 3px;
    border-radius: 0 0 4px 4px;
    background: var(--work-accent);
    opacity: 0.85;
  }

  &:hover {
    transform: translateY(-2px);
    border-color: var(--work-accent);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
  }
}

.work-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.work-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 22px;
  background: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
}

.work-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
}

.work-category {
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.work-status {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.14);
  color: #10b981;
  font-weight: 600;
}

.work-date {
  color: var(--vp-c-text-3);
}

.work-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--vp-c-text-1);
}

.work-subtitle {
  margin: 6px 0 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--work-accent);
}

.work-desc {
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.work-highlights {
  margin: 14px 0 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.work-tags {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.work-tag {
  font-size: 11.5px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}

.work-actions {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--vp-c-divider);
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.work-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none !important;
  transition: all 0.16s ease;

  &.primary {
    background: var(--work-accent);
    color: #06101a;

    &:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
  }

  &.secondary {
    background: var(--vp-c-bg-elv);
    border: 1px solid var(--vp-c-divider);
    color: var(--vp-c-text-1);

    &:hover {
      border-color: var(--work-accent);
      color: var(--work-accent);
    }
  }

  &.ghost {
    color: var(--vp-c-text-2);

    &:hover {
      color: var(--vp-c-text-1);
    }
  }
}

@media (max-width: 640px) {
  .works-grid {
    grid-template-columns: 1fr;
  }

  .work-card {
    padding: 18px;
  }
}
</style>
