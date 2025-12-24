// 生成唯一 ID
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

// 限制数值在指定范围内
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}



