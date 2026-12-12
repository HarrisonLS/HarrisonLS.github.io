---
title: 个人作品
description: 个人独立功能作品与互动实验项目集合
aside: false
---

<script setup>
import { WORKS_DATA } from './data'
</script>

# 个人作品

收录独立构建的交互式功能应用与认知实验工具。每个作品均挂载在独立子路由 `/apps/<name>/` 下，可全屏流畅体验。

<WorkShowcase :items="WORKS_DATA" />
