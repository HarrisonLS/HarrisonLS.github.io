import type { WorkItem } from '../.vitepress/theme/types'

/**
 * 个人功能作品注册表
 *
 * 扩展新作品只需 2 步：
 * 1. 将静态应用产物放入 `docs/public/apps/<slug>/`（构建后自动挂载至 `/apps/<slug>/`）
 * 2. 在下方 WORKS_DATA 数组中追加一条配置对象即可自动出现在 `/works/` 页面中
 */
export const WORKS_DATA: WorkItem[] = [
  {
    id: 'real-world-os',
    title: 'Real-World OS · 全球同步历史与规律图谱',
    subtitle: '3D 地球仪时空演化 × 40 条底层规律放射星环',
    description:
      '融合 Three.js 3D 真实国界与中国 34 省分省高亮，打通公元前 1500 年至 2026 年 18 个黄金历史时刻的中外同期演进，并以一屏星环图谱串联经济、商业、社科、历史与认知 40 条现实底层规律。',
    category: '认知与可视化',
    url: '/apps/real-world-os/',
    icon: '🌍',
    accent: '#38bdf8',
    status: '持续迭代',
    tags: ['Three.js', 'WebGL 3D', 'SVG 星环图谱', 'GeoJSON', '纯静态零构建'],
    highlights: [
      '统一 5000 年时间轴：同一时刻在 3D 地球仪同步高亮中、欧、美、亚太并行文明',
      '真实地理精度：集成全球 177 国边界与中国 34 省分省疆域立体隆起',
      '一屏规律星环：40 条现实世界底层规律连线聚焦，支持 4 行实战卡与本地笔记备份',
    ],
    updatedAt: '2026-12',
  },
]
