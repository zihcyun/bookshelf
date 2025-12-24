import { useState, useEffect, useMemo, useRef } from 'react'
import AddBookModal from './components/AddBookModal'
import BookDetail from './components/BookDetail'
import Button from './components/ui/Button'
import Pill from './components/ui/Pill'
import Cover from './components/ui/Cover'
import ProgressBar from './components/ui/ProgressBar'
import Icon from './components/ui/Icon'
import { STATUS, STATUS_BADGE, SORT_OPTIONS, SORT_LABELS } from './lib/constants'
import { loadBooks, saveBook, deleteBook } from './lib/storage'
import { clamp } from './lib/utils'

const VIEW_MODE = {
  GRID: 'grid',
  LIST: 'list',
}

function App() {
  const [books, setBooks] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState(null)
  const [selectedTag, setSelectedTag] = useState(null)
  const [sortBy, setSortBy] = useState(SORT_OPTIONS.RECENT)
  const [viewMode, setViewMode] = useState(VIEW_MODE.GRID)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingBook, setEditingBook] = useState(null)
  const searchInputRef = useRef(null)

  // Load books from storage on mount
  useEffect(() => {
    const fetchBooks = async () => {
      const loadedBooks = await loadBooks()
      setBooks(loadedBooks)
    }
    fetchBooks()
  }, [])

  // 注意：不再自动保存所有书籍，改为在操作时单独保存/删除

  // Keyboard shortcut: '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && !isAddModalOpen && !editingBook) {
        // Don't trigger if user is typing in an input
        if (
          e.target.tagName !== 'INPUT' &&
          e.target.tagName !== 'TEXTAREA' &&
          e.target.tagName !== 'SELECT'
        ) {
          e.preventDefault()
          searchInputRef.current?.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isAddModalOpen, editingBook])

  // Get all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set()
    books.forEach((book) => {
      if (book.tags && Array.isArray(book.tags)) {
        book.tags.forEach((tag) => tagSet.add(tag))
      }
    })
    return Array.from(tagSet).sort()
  }, [books])

  // Filter and sort books
  const filteredBooks = useMemo(() => {
    let result = [...books]

    // Status filter
    if (selectedStatus) {
      result = result.filter((book) => book.status === selectedStatus)
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (book) =>
          book.title.toLowerCase().includes(query) || book.author.toLowerCase().includes(query)
      )
    }

    // Tag filter
    if (selectedTag) {
      result = result.filter(
        (book) => book.tags && Array.isArray(book.tags) && book.tags.includes(selectedTag)
      )
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case SORT_OPTIONS.RECENT:
          return (b.createdAt || 0) - (a.createdAt || 0)
        case SORT_OPTIONS.TITLE:
          return a.title.localeCompare(b.title, 'zh-Hant')
        case SORT_OPTIONS.AUTHOR:
          return a.author.localeCompare(b.author, 'zh-Hant')
        case SORT_OPTIONS.PROGRESS:
          return (b.progress || 0) - (a.progress || 0)
        default:
          return 0
      }
    })

    return result
  }, [books, searchQuery, selectedStatus, selectedTag, sortBy])

  // Book status counts
  const statusCounts = useMemo(() => {
    return {
      all: books.length,
      [STATUS.READING]: books.filter((b) => b.status === STATUS.READING).length,
      [STATUS.FINISHED]: books.filter((b) => b.status === STATUS.FINISHED).length,
      [STATUS.WISHLIST]: books.filter((b) => b.status === STATUS.WISHLIST).length,
    }
  }, [books])

  // CRUD operations
  const handleAddBook = async (book) => {
    try {
      const savedBook = await saveBook(book)
      setBooks((prev) => [savedBook, ...prev])
      // Open detail drawer for the newly added book
      setEditingBook(savedBook)
    } catch (error) {
      console.error('Failed to add book:', error)
      alert('新增書籍失敗，請稍後再試')
    }
  }

  const handleUpdateBook = async (updatedBook) => {
    try {
      const savedBook = await saveBook(updatedBook)
      setBooks((prev) => prev.map((b) => (b.id === savedBook.id ? savedBook : b)))
      // Update editing book if it's the same one
      if (editingBook && editingBook.id === savedBook.id) {
        setEditingBook(savedBook)
      }
    } catch (error) {
      console.error('Failed to update book:', error)
      alert('更新書籍失敗，請稍後再試')
    }
  }

  const handleDeleteBook = async (bookId) => {
    try {
      await deleteBook(bookId)
      setBooks((prev) => prev.filter((b) => b.id !== bookId))
      // Close drawer if the deleted book is currently being edited
      if (editingBook && editingBook.id === bookId) {
        setEditingBook(null)
      }
    } catch (error) {
      console.error('Failed to delete book:', error)
      alert('刪除書籍失敗，請稍後再試')
    }
  }

  const handleEditBook = (book) => {
    setEditingBook(book)
  }

  const handleCloseEdit = () => {
    setEditingBook(null)
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">我的書架</h1>
            <p className="mt-1 text-sm text-zinc-400">管理想讀、正在讀、已讀與收藏的書單</p>
          </div>
          <Button onClick={() => setIsAddModalOpen(true)} variant="primary">
            <Icon name="plus" className="h-4 w-4" />
            新增書籍
          </Button>
        </header>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Search */}
          <div className="relative">
            <Icon
              name="search"
              className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋書名或作者（按 / 聚焦）"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 pl-10 pr-4 py-2.5 text-zinc-100 placeholder-zinc-500 focus:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-800"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Status Filter */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setSelectedStatus(null)
                  setSelectedTag(null)
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  selectedStatus === null
                    ? 'border-zinc-700 bg-zinc-800 text-zinc-100'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-300'
                }`}
              >
                全部 ({statusCounts.all})
              </button>
              {Object.entries(STATUS_BADGE).map(([status, badge]) => {
                const count = statusCounts[status]
                return (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(selectedStatus === status ? null : status)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${badge.className} ${
                      selectedStatus === status
                        ? 'opacity-100 ring-2 ring-offset-2 ring-offset-zinc-950'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    {badge.label} ({count})
                  </button>
                )
              })}
            </div>

            {/* Tag Filter */}
            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => {
                  const tagCount = books.filter(
                    (b) => b.tags && Array.isArray(b.tags) && b.tags.includes(tag)
                  ).length
                  return (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        selectedTag === tag
                          ? 'border-zinc-700 bg-zinc-800 text-zinc-100'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-300'
                      }`}
                    >
                      {tag} ({tagCount})
                    </button>
                  )
                })}
              </div>
            )}

            {/* Sort */}
            <div className="ml-auto flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-800"
              >
                {Object.entries(SORT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              {/* View Mode Toggle */}
              <div className="flex rounded-lg border border-zinc-800 bg-zinc-900 p-1">
                <button
                  onClick={() => setViewMode(VIEW_MODE.GRID)}
                  className={`rounded p-1.5 transition-colors ${
                    viewMode === VIEW_MODE.GRID
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Icon name="grid" className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode(VIEW_MODE.LIST)}
                  className={`rounded p-1.5 transition-colors ${
                    viewMode === VIEW_MODE.LIST
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Icon name="list" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Books List/Grid */}
        {filteredBooks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/50 p-12 text-center">
            <p className="text-zinc-500">
              {books.length === 0
                ? '書架是空的。試著點擊「新增書籍」開始建立自己的閱讀宇宙 📚'
                : '沒有找到符合條件的書籍'}
            </p>
          </div>
        ) : (
          <div
            className={
              viewMode === VIEW_MODE.GRID
                ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
                : 'space-y-3'
            }
          >
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                viewMode={viewMode}
                onEdit={handleEditBook}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <AddBookModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddBook}
      />

      {editingBook && (
        <BookDetail
          isOpen={!!editingBook}
          onClose={handleCloseEdit}
          book={editingBook}
          onUpdate={handleUpdateBook}
          onDelete={handleDeleteBook}
        />
      )}
    </div>
  )
}

// Book Card Component
function BookCard({ book, viewMode, onEdit }) {
  const badge = STATUS_BADGE[book.status] || STATUS_BADGE[STATUS.WISHLIST]
  const showProgress = book.status === STATUS.READING || book.status === STATUS.FINISHED

  if (viewMode === VIEW_MODE.LIST) {
    return (
      <div
        className="group flex cursor-pointer gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 transition-all hover:border-zinc-700 hover:bg-zinc-900"
        onClick={() => onEdit(book)}
      >
        <Cover src={book.cover} className="h-24 w-16 flex-shrink-0" />
        <div className="flex flex-1 flex-col gap-2">
          <div>
            <h3 className="font-semibold text-zinc-100">{book.title}</h3>
            <p className="text-sm text-zinc-400">{book.author}</p>
          </div>
          {showProgress && (
            <div className="flex items-center gap-3">
              <ProgressBar value={book.progress || 0} className="flex-1" />
              <span className="text-xs text-zinc-500">{book.progress || 0}%</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Pill className={badge.className}>{badge.label}</Pill>
            {book.tags && book.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {book.tags.slice(0, 3).map((tag, index) => (
                  <Pill key={index} className="border-zinc-800 bg-zinc-800/50 text-zinc-400">
                    {tag}
                  </Pill>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-start">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEdit(book)
            }}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
          >
            <Icon name="edit" className="h-5 w-5" />
          </button>
        </div>
      </div>
    )
  }

  // Grid view
  return (
    <div className="group relative rounded-lg border border-zinc-800 bg-gradient-to-br from-zinc-900/50 to-zinc-950/50 p-3 transition-all hover:border-zinc-700 hover:shadow-lg">
      <div className="flex gap-3">
        <Cover src={book.cover} className="h-24 w-16 flex-shrink-0" />
        <div className="flex flex-1 flex-col gap-2 min-w-0">
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-sm text-zinc-100">{book.title}</h3>
            <p className="truncate text-xs text-zinc-400">{book.author}</p>
          </div>

          {showProgress && (
            <div>
              <ProgressBar value={book.progress || 0} className="mb-1" />
              <span className="text-xs text-zinc-500">{book.progress || 0}%</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <Pill className={`${badge.className} text-xs`}>{badge.label}</Pill>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onEdit(book)
              }}
              className="rounded p-1.5 text-zinc-500 opacity-0 transition-opacity hover:bg-zinc-800 hover:text-zinc-300 group-hover:opacity-100"
            >
              <Icon name="edit" className="h-4 w-4" />
            </button>
          </div>

          {book.tags && book.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {book.tags.slice(0, 2).map((tag, index) => (
                <Pill key={index} className="border-zinc-800 bg-zinc-800/50 text-xs text-zinc-400">
                  {tag}
                </Pill>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App

