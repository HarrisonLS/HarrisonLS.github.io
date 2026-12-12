import type { WorkItem } from '../.vitepress/theme/types'

/**
 * 个人功能作品注册表
 *
 * 扩展新作品只需 3 步：
 * 1. 将静态应用产物放入 `docs/public/apps/<slug>/`（构建后自动挂载至 `/apps/<slug>/`）
 * 2. 将作品主页缩略图放入 `docs/public/image/works/<slug>-cover.jpg`（推荐 16:10）
 * 3. 在下方 WORKS_DATA 数组中追加一条配置对象即可自动出现在 `/works/` 卡片画廊中
 */
export const WORKS_DATA: WorkItem[] = [
  {
    id: 'real-world-os',
    title: 'Real-World OS · 全球同步历史与规律图谱',
    subtitle: '3D 地球仪时空演化 × 40 条底层规律放射星环',
    description:
      '基于 Three.js 呈现公元前 1500 年至 2026 年中外同期历史演进，集成全球 177 国与中国 34 省真实边界，并以一屏星环串联 40 条经济、社科与认知底层规律。',
    category: '认知与可视化',
    url: '/apps/real-world-os/',
    icon: '🌍',
    cover: '/image/works/real-world-os-cover.jpg',
    accent: '#38bdf8',
    status: '持续迭代',
    tags: ['Three.js', 'WebGL 3D', 'SVG 星环图谱', 'GeoJSON'],
    updatedAt: '2026-12',
  },
]
