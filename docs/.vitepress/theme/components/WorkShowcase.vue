<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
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

function resolveAsset(path?: string): string {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  return withBase(path)
}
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
        <a
          class="work-cover-link"
          :href="resolveAsset(item.url)"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`打开作品：${item.title}`"
        >
          <img
            v-if="item.cover"
            class="work-cover-img"
            :src="resolveAsset(item.cover)"
            :alt="`${item.title} 主页缩略图`"
            loading="lazy"
          />
          <div v-else class="work-cover-fallback">
            <span class="fallback-icon">{{ item.icon }}</span>
          </div>

          <span v-if="item.status" class="cover-status">
            <span class="status-dot" />
            {{ item.status }}
          </span>

          <div class="cover-overlay">
            <span class="overlay-cta">立即体验 ↗</span>
          </div>
        </a>

        <div class="work-body">
          <div class="work-meta">
            <span class="work-category">{{ item.category }}</span>
            <span v-if="item.updatedAt" class="work-date">{{ item.updatedAt }}</span>
          </div>

          <h2 class="work-title">
            <a :href="resolveAsset(item.url)" target="_blank" rel="noopener noreferrer">
              {{ item.title }}
            </a>
          </h2>

          <p class="work-subtitle">{{ item.subtitle }}</p>
          <p class="work-desc">{{ item.description }}</p>

          <div class="work-tags">
            <span v-for="tag in item.tags.slice(0, 4)" :key="tag" class="work-tag">
              {{ tag }}
            </span>
          </div>

          <div class="work-footer">
            <a
              class="work-action primary"
              :href="resolveAsset(item.url)"
              target="_blank"
              rel="noopener noreferrer"
            >
              全屏打开 ↗
            </a>
            <a class="work-action secondary" :href="resolveAsset(item.url)">
              当前页进入
            </a>
            <a
              v-if="item.repo"
              class="work-action ghost"
              :href="item.repo"
              target="_blank"
              rel="noopener noreferrer"
            >
              源码
            </a>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped lang="scss">
.works-showcase {
  width: 100%;
}

.works-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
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
  grid-template-columns: repeat(auto-fill, minmax(310px, 360px));
  gap: 24px;
}

.work-card {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: var(--work-accent);
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.12);

    .work-cover-img {
      transform: scale(1.04);
    }

    .cover-overlay {
      opacity: 1;
    }
  }
}

.work-cover-link {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #0b1120;
  border-bottom: 1px solid var(--vp-c-divider);
  text-decoration: none;
}

.work-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.work-cover-fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  background: radial-gradient(
      circle at 25% 25%,
      color-mix(in srgb, var(--work-accent) 26%, transparent),
      transparent 65%
    ),
    linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
}

.fallback-icon {
  font-size: 48px;
}

.cover-status {
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f8fafc;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 6px rgba(52, 211, 153, 0.8);
}

.cover-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(9, 13, 24, 0.42);
  opacity: 0;
  transition: opacity 0.22s ease;
}

.overlay-cta {
  padding: 8px 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
}

.work-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 18px 20px 20px;
}

.work-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}

.work-category {
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-weight: 600;
}

.work-date {
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}

.work-title {
  margin: 12px 0 0;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--vp-c-text-1);

  a {
    color: inherit;
    text-decoration: none;
    transition: color 0.15s ease;

    &:hover {
      color: var(--work-accent);
    }
  }
}

.work-subtitle {
  margin: 5px 0 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--work-accent);
  line-height: 1.45;
}

.work-desc {
  margin: 10px 0 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.work-tags {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.work-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}

.work-footer {
  margin-top: auto;
  padding-top: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.work-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.16s ease;

  &.primary {
    background: var(--work-accent);
    color: #06101a;

    &:hover {
      opacity: 0.9;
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
    margin-left: auto;
    padding: 7px 8px;
    color: var(--vp-c-text-2);

    &:hover {
      color: var(--vp-c-text-1);
    }
  }
}

@media (max-width: 768px) {
  .works-grid {
    grid-template-columns: 1fr;
  }
}
</style>
