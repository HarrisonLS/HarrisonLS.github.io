---
layout: page
title: 个人作品
description: 个人独立功能作品与互动实验项目集合
---

<script setup>
import { WORKS_DATA } from './data'
</script>

<div class="works-page">
  <header class="works-hero">
    <h1 class="works-heading">个人作品</h1>
    <p class="works-lead">
      独立构建的交互式应用与认知实验工具，点击卡片即可全屏体验。
    </p>
  </header>

  <WorkShowcase :items="WORKS_DATA" />
</div>

<style scoped>
.works-page {
  max-width: 1152px;
  margin: 0 auto;
  padding: 48px 24px 88px;
}

.works-hero {
  margin-bottom: 32px;
}

.works-heading {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--vp-c-text-1);
}

.works-lead {
  margin: 12px 0 0;
  font-size: 15px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .works-page {
    padding: 32px 18px 64px;
  }

  .works-heading {
    font-size: 26px;
  }
}
</style>
