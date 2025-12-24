// 书籍状态常量
export const STATUS = {
  READING: 'reading',
  FINISHED: 'finished',
  WISHLIST: 'wishlist',
}

// 状态标签
export const STATUS_LABEL = {
  [STATUS.READING]: '閱讀中',
  [STATUS.FINISHED]: '已讀',
  [STATUS.WISHLIST]: '想讀',
}

// 状态 Badge 样式配置
export const STATUS_BADGE = {
  [STATUS.READING]: {
    label: STATUS_LABEL[STATUS.READING],
    className: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
  },
  [STATUS.FINISHED]: {
    label: STATUS_LABEL[STATUS.FINISHED],
    className: 'bg-green-500/10 text-green-500 border-green-500/30',
  },
  [STATUS.WISHLIST]: {
    label: STATUS_LABEL[STATUS.WISHLIST],
    className: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
  },
}

// 排序选项
export const SORT_OPTIONS = {
  RECENT: 'recent',
  TITLE: 'title',
  AUTHOR: 'author',
  PROGRESS: 'progress',
}

export const SORT_LABELS = {
  [SORT_OPTIONS.RECENT]: '最近添加',
  [SORT_OPTIONS.TITLE]: '書名',
  [SORT_OPTIONS.AUTHOR]: '作者',
  [SORT_OPTIONS.PROGRESS]: '進度',
}



