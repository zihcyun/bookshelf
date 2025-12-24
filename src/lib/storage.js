import { supabase, TABLE_NAME } from './supabase'

// 加载书籍数据（从 Supabase）
export async function loadBooks() {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to load books from Supabase:', error)
      return []
    }

    // 转换字段名从 snake_case 到 camelCase
    return (data || []).map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover,
      status: book.status,
      progress: book.progress,
      tags: book.tags || [],
      notes: book.notes,
      createdAt: book.created_at,
      finishedAt: book.finished_at,
    }))
  } catch (err) {
    console.error('Failed to load books from storage:', err)
    return []
  }
}

// 保存单本书籍（新增或更新）
export async function saveBook(book) {
  try {
    // 转换字段名从 camelCase 到 snake_case
    const dbBook = {
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover || null,
      status: book.status,
      progress: book.progress || 0,
      tags: book.tags || [],
      notes: book.notes || null,
      created_at: book.createdAt || Date.now(),
      finished_at: book.finishedAt || null,
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .upsert(dbBook, { onConflict: 'id' })
      .select()
      .single()

    if (error) {
      console.error('Failed to save book to Supabase:', error)
      throw error
    }

    // 转换回 camelCase
    return {
      id: data.id,
      title: data.title,
      author: data.author,
      cover: data.cover,
      status: data.status,
      progress: data.progress,
      tags: data.tags || [],
      notes: data.notes,
      createdAt: data.created_at,
      finishedAt: data.finished_at,
    }
  } catch (err) {
    console.error('Failed to save book:', err)
    throw err
  }
}

// 删除书籍
export async function deleteBook(bookId) {
  try {
    const { error } = await supabase.from(TABLE_NAME).delete().eq('id', bookId)

    if (error) {
      console.error('Failed to delete book from Supabase:', error)
      throw error
    }
  } catch (err) {
    console.error('Failed to delete book:', err)
    throw err
  }
}

// 批量保存书籍（用于初始化或迁移）
export async function saveBooks(books) {
  try {
    if (books.length === 0) return []

    // 转换字段名从 camelCase 到 snake_case
    const dbBooks = books.map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover || null,
      status: book.status,
      progress: book.progress || 0,
      tags: book.tags || [],
      notes: book.notes || null,
      created_at: book.createdAt || Date.now(),
      finished_at: book.finishedAt || null,
    }))

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .upsert(dbBooks, { onConflict: 'id' })
      .select()

    if (error) {
      console.error('Failed to save books to Supabase:', error)
      throw error
    }

    // 转换回 camelCase
    return (data || []).map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover,
      status: book.status,
      progress: book.progress,
      tags: book.tags || [],
      notes: book.notes,
      createdAt: book.created_at,
      finishedAt: book.finished_at,
    }))
  } catch (err) {
    console.error('Failed to save books:', err)
    throw err
  }
}


