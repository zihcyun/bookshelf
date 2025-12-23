import { useState, useEffect } from 'react'
import Drawer from './ui/Drawer'
import Button from './ui/Button'
import Pill from './ui/Pill'
import ProgressBar from './ui/ProgressBar'
import { STATUS, STATUS_LABEL, STATUS_BADGE } from '../lib/constants'
import { clamp } from '../lib/utils'

export default function BookDetail({ isOpen, onClose, book, onUpdate, onDelete }) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    cover: '',
    status: STATUS.WISHLIST,
    progress: 0,
    tags: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title || '',
        author: book.author || '',
        cover: book.cover || '',
        status: book.status || STATUS.WISHLIST,
        progress: book.progress || 0,
        tags: (book.tags || []).join(', '),
        notes: book.notes || '',
      })
      setErrors({})
    }
  }, [book])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const newData = { ...prev, [name]: value }
      // Auto-adjust progress when status changes
      if (name === 'status') {
        if (value === STATUS.FINISHED) {
          newData.progress = 100
        } else if (value === STATUS.WISHLIST) {
          newData.progress = 0
        } else if (value === STATUS.READING && newData.progress >= 100) {
          newData.progress = 99
        }
      }
      return newData
    })
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handleProgressChange = (delta) => {
    if (formData.status !== STATUS.READING) return
    const newProgress = clamp((formData.progress || 0) + delta, 0, 99)
    setFormData((prev) => ({ ...prev, progress: newProgress }))
  }

  const handleMarkFinished = () => {
    setFormData((prev) => ({ ...prev, status: STATUS.FINISHED, progress: 100 }))
  }

  const handleCycleStatus = () => {
    const cycle = {
      [STATUS.READING]: STATUS.FINISHED,
      [STATUS.FINISHED]: STATUS.WISHLIST,
      [STATUS.WISHLIST]: STATUS.READING,
    }
    const newStatus = cycle[formData.status] || STATUS.WISHLIST
    setFormData((prev) => {
      const newData = { ...prev, status: newStatus }
      if (newStatus === STATUS.FINISHED) {
        newData.progress = 100
      } else if (newStatus === STATUS.WISHLIST) {
        newData.progress = 0
      } else if (newStatus === STATUS.READING && prev.progress >= 100) {
        newData.progress = 99
      }
      return newData
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Validation
    const newErrors = {}
    if (!formData.title.trim()) {
      newErrors.title = '書名為必填項'
    }
    if (!formData.author.trim()) {
      newErrors.author = '作者為必填項'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    // Prepare updated book data according to status rules
    let progressValue = 0
    let finishedAt = book.finishedAt || null

    if (formData.status === STATUS.FINISHED) {
      progressValue = 100
      // Set finishedAt if not already set
      if (!finishedAt) {
        finishedAt = Date.now()
      }
    } else if (formData.status === STATUS.READING) {
      progressValue = clamp(parseInt(formData.progress) || 0, 0, 99) // clamp 0-99
      finishedAt = null
    } else {
      // WISHLIST
      progressValue = 0
      finishedAt = null
    }

    const updatedBook = {
      ...book,
      title: formData.title.trim(),
      author: formData.author.trim(),
      cover: formData.cover.trim(),
      status: formData.status,
      progress: progressValue,
      tags: formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t),
      notes: formData.notes.trim(),
      finishedAt,
    }

    onUpdate(updatedBook)
    onClose()
  }

  const handleDelete = () => {
    if (window.confirm(`確定要刪除「${book.title}」嗎？`)) {
      onDelete(book.id)
      onClose()
    }
  }

  if (!book) return null

  const showProgress = formData.status === STATUS.READING || formData.status === STATUS.FINISHED
  const progressValue =
    formData.status === STATUS.FINISHED
      ? 100
      : clamp(parseInt(formData.progress) || 0, 0, 99)
  const badge = STATUS_BADGE[formData.status]
  const finishedDate = book.finishedAt
    ? new Date(book.finishedAt).toLocaleDateString('zh-Hant', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="編輯書籍">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cover Preview */}
        {formData.cover && (
          <div className="flex justify-center">
            <div
              className="h-48 w-32 rounded-lg bg-zinc-800 bg-cover bg-center"
              style={{ backgroundImage: `url(${formData.cover})` }}
            />
          </div>
        )}

        {/* Status Badge and Finished Date */}
        <div className="flex items-center justify-between">
          <Pill className={badge.className}>{badge.label}</Pill>
          {formData.status === STATUS.FINISHED && finishedDate && (
            <span className="text-xs text-zinc-500">完成日期：{finishedDate}</span>
          )}
        </div>

        {/* Progress Bar (if applicable) */}
        {showProgress && (
          <div>
            <div className="mb-2 flex items-center justify-between text-sm text-zinc-400">
              <span>閱讀進度</span>
              <span>{progressValue}%</span>
            </div>
            <ProgressBar value={progressValue} />
          </div>
        )}

        {/* Title */}
        <div>
          <label htmlFor="edit-title" className="mb-1 block text-sm font-medium text-zinc-300">
            書名 <span className="text-red-400">*</span>
          </label>
          <input
            id="edit-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700 ${
              errors.title ? 'border-red-500' : 'border-zinc-700'
            }`}
          />
          {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title}</p>}
        </div>

        {/* Author */}
        <div>
          <label htmlFor="edit-author" className="mb-1 block text-sm font-medium text-zinc-300">
            作者 <span className="text-red-400">*</span>
          </label>
          <input
            id="edit-author"
            name="author"
            type="text"
            value={formData.author}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700 ${
              errors.author ? 'border-red-500' : 'border-zinc-700'
            }`}
          />
          {errors.author && <p className="mt-1 text-xs text-red-400">{errors.author}</p>}
        </div>

        {/* Cover */}
        <div>
          <label htmlFor="edit-cover" className="mb-1 block text-sm font-medium text-zinc-300">
            封面圖片網址
          </label>
          <input
            id="edit-cover"
            name="cover"
            type="text"
            value={formData.cover}
            onChange={handleChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
          />
        </div>

        {/* Status */}
        <div>
          <label htmlFor="edit-status" className="mb-1 block text-sm font-medium text-zinc-300">
            狀態
          </label>
          <select
            id="edit-status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
          >
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Progress - Only for READING status */}
        {formData.status === STATUS.READING && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="edit-progress" className="text-sm font-medium text-zinc-300">
                閱讀進度 ({progressValue}%)
              </label>
              <Button
                type="button"
                variant="ghost"
                onClick={handleMarkFinished}
                className="text-xs"
              >
                標記已讀
              </Button>
            </div>

            {/* Range Slider */}
            <input
              id="edit-progress"
              name="progress"
              type="range"
              min="0"
              max="99"
              value={formData.progress}
              onChange={(e) => setFormData((prev) => ({ ...prev, progress: parseInt(e.target.value) }))}
              className="mb-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-zinc-600"
            />

            {/* Progress Controls */}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleProgressChange(-5)}
                disabled={progressValue <= 0}
                className="px-2 py-1 text-xs"
              >
                -5%
              </Button>
              <div className="flex-1 text-center text-sm text-zinc-400">{progressValue}%</div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleProgressChange(5)}
                disabled={progressValue >= 99}
                className="px-2 py-1 text-xs"
              >
                +5%
              </Button>
            </div>
          </div>
        )}

        {/* Tags */}
        <div>
          <label htmlFor="edit-tags" className="mb-1 block text-sm font-medium text-zinc-300">
            標籤（以逗號分隔）
          </label>
          <input
            id="edit-tags"
            name="tags"
            type="text"
            value={formData.tags}
            onChange={handleChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
          />
          {formData.tags && formData.tags.trim() && (
            <div className="mt-2 flex flex-wrap gap-2">
              {formData.tags
                .split(',')
                .map((t) => t.trim())
                .filter((t) => t)
                .map((tag, index) => (
                  <Pill key={index} className="border-zinc-700 bg-zinc-800 text-zinc-300">
                    {tag}
                  </Pill>
                ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="edit-notes" className="mb-1 block text-sm font-medium text-zinc-300">
            備註
          </label>
          <textarea
            id="edit-notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
            placeholder="記錄閱讀心得或行動點"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 pt-4">
          <Button type="submit" variant="primary" className="w-full">
            儲存變更
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={handleCycleStatus}
            className="w-full"
          >
            改狀態（{badge.label} →{' '}
            {formData.status === STATUS.READING
              ? STATUS_BADGE[STATUS.FINISHED].label
              : formData.status === STATUS.FINISHED
                ? STATUS_BADGE[STATUS.WISHLIST].label
                : STATUS_BADGE[STATUS.READING].label}
            ）
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={handleDelete}
            className="w-full text-red-400 hover:bg-red-500/10 hover:text-red-300"
          >
            刪除書籍
          </Button>
        </div>
      </form>
    </Drawer>
  )
}

