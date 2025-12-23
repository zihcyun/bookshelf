import { useState } from 'react'
import Modal from './ui/Modal'
import Button from './ui/Button'
import { STATUS, STATUS_LABEL } from '../lib/constants'
import { uid } from '../lib/utils'

export default function AddBookModal({ isOpen, onClose, onAdd }) {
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

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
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

    // Prepare book data according to status rules
    let progress = 0
    let finishedAt = null

    if (formData.status === STATUS.FINISHED) {
      progress = 100
      finishedAt = Date.now()
    } else if (formData.status === STATUS.READING) {
      progress = Math.min(Math.max(parseInt(formData.progress) || 0, 0), 99) // clamp 0-99
      finishedAt = null
    } else {
      // WISHLIST
      progress = 0
      finishedAt = null
    }

    const book = {
      id: uid(),
      title: formData.title.trim(),
      author: formData.author.trim(),
      cover: formData.cover.trim(),
      status: formData.status,
      progress,
      tags: formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t),
      notes: formData.notes.trim(),
      finishedAt,
      createdAt: Date.now(),
    }

    onAdd(book)
    handleClose()
  }

  const handleClose = () => {
    setFormData({
      title: '',
      author: '',
      cover: '',
      status: STATUS.WISHLIST,
      progress: 0,
      tags: '',
      notes: '',
    })
    setErrors({})
    onClose()
  }

  // Progress handling based on status
  const showProgress = formData.status === STATUS.READING || formData.status === STATUS.FINISHED
  const progressValue =
    formData.status === STATUS.FINISHED
      ? 100
      : Math.min(Math.max(parseInt(formData.progress) || 0, 0), 99)

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="新增書籍">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium text-zinc-300">
            書名 <span className="text-red-400">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700 ${
              errors.title ? 'border-red-500' : 'border-zinc-700'
            }`}
            placeholder="例如：小王子"
          />
          {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title}</p>}
        </div>

        {/* Author */}
        <div>
          <label htmlFor="author" className="mb-1 block text-sm font-medium text-zinc-300">
            作者 <span className="text-red-400">*</span>
          </label>
          <input
            id="author"
            name="author"
            type="text"
            value={formData.author}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700 ${
              errors.author ? 'border-red-500' : 'border-zinc-700'
            }`}
            placeholder="作者名稱"
          />
          {errors.author && <p className="mt-1 text-xs text-red-400">{errors.author}</p>}
        </div>

        {/* Cover */}
        <div>
          <label htmlFor="cover" className="mb-1 block text-sm font-medium text-zinc-300">
            封面圖片網址
          </label>
          <input
            id="cover"
            name="cover"
            type="text"
            value={formData.cover}
            onChange={handleChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
            placeholder="可先用網路圖片 URL"
          />
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium text-zinc-300">
            狀態
          </label>
          <select
            id="status"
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

        {/* Progress */}
        {showProgress && formData.status === STATUS.READING && (
          <div>
            <label htmlFor="progress" className="mb-1 block text-sm font-medium text-zinc-300">
              閱讀進度 ({progressValue}%)
            </label>
            <input
              id="progress"
              name="progress"
              type="number"
              min="0"
              max="99"
              value={formData.progress}
              onChange={handleChange}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
              placeholder="0-99"
            />
          </div>
        )}

        {/* Notes */}
        <div>
          <label htmlFor="notes" className="mb-1 block text-sm font-medium text-zinc-300">
            備註
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
            placeholder="記錄閱讀心得或行動點"
          />
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="mb-1 block text-sm font-medium text-zinc-300">
            標籤（以逗號分隔）
          </label>
          <input
            id="tags"
            name="tags"
            type="text"
            value={formData.tags}
            onChange={handleChange}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-700"
            placeholder="例如：小說, 科幻"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={handleClose}>
            取消
          </Button>
          <Button type="submit" variant="primary">
            新增
          </Button>
        </div>
      </form>
    </Modal>
  )
}

