export interface NavLink {
  /** 站点图标 */
  icon?: string | { svg: string }
  badge?:
    | string
    | {
        text?: string
        type?: 'info' | 'tip' | 'warning' | 'danger'
      }
  /** 站点名称 */
  title: string
  /** 站点名称 */
  desc?: string
  /** 站点链接 */
  link: string
}

export interface NavData {
  title: string
  items: NavLink[]
}

export interface WorkItem {
  /** 唯一标识，建议与 docs/public/apps/<id>/ 目录名一致 */
  id: string
  /** 作品标题 */
  title: string
  /** 副标题或一句话定位 */
  subtitle: string
  /** 简要介绍 */
  description: string
  /** 分类（用于筛选） */
  category: string
  /** 独立应用路由（如 /apps/real-world-os/）或外链 */
  url: string
  /** 源码仓库或说明链接（可选） */
  repo?: string
  /** 图标 Emoji（无封面图时作为降级占位） */
  icon: string
  /** 作品主页封面缩略图路径（建议 16:10，放在 docs/public/image/works/ 下） */
  cover?: string
  /** 主题强调色 */
  accent?: string
  /** 状态标签 */
  status?: '已上线' | '持续迭代' | '实验中'
  /** 技术栈或主题标签 */
  tags: string[]
  /** 核心亮点（可选） */
  highlights?: string[]
  /** 更新时间 */
  updatedAt?: string
}
