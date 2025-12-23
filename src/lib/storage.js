const STORAGE_KEY = 'bookshelf_web_v1'

// 加载书籍数据
export function loadBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (err) {
    console.error('Failed to load books from storage:', err)
  }
  return []
}

// 保存书籍数据
export function saveBooks(books) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
  } catch (err) {
    console.error('Failed to save books to storage:', err)
  }
}

