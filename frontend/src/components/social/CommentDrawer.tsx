import React, { useState } from 'react'
import { X, Send, Heart, Trash2, Loader2 } from 'lucide-react'
import type { MomentComment } from '../../types/contracts'

interface CommentDrawerProps {
  isOpen: boolean
  onClose: () => void
  momentId: string
  comments: (MomentComment & { userId?: number })[]
  currentUserId?: number
  isLoading?: boolean
  errorMsg?: string | null
  onAddComment: (momentId: string, text: string) => void | Promise<void>
  onDeleteComment?: (commentId: string) => void | Promise<void>
  onLikeComment?: (commentId: string) => void
}

export const CommentDrawer: React.FC<CommentDrawerProps> = ({
  isOpen,
  onClose,
  momentId,
  comments,
  currentUserId,
  isLoading = false,
  errorMsg = null,
  onAddComment,
  onDeleteComment,
  onLikeComment,
}) => {
  const [inputText, setInputText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen) return null

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = inputText.trim()
    if (!clean || isSubmitting) return

    setIsSubmitting(true)
    try {
      await onAddComment(momentId, clean)
      setInputText('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[471px] h-[72vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-black/10 dark:border-white/10 bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xl animate-in slide-in-from-bottom-6 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 px-4 py-3.5 shrink-0">
          <span className="text-sm font-black text-[var(--text-primary)]">
            Comments ({comments.length})
          </span>
          <button
            type="button"
            onClick={onClose}
            className="neu-btn flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Inline error */}
        {errorMsg && (
          <div className="mx-4 mt-2.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-[11px] font-medium">
            {errorMsg}
          </div>
        )}

        {/* Comment Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {isLoading ? (
            <div className="flex h-full items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading comments...</span>
            </div>
          ) : comments.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-[var(--text-muted)] text-xs">
              <p>No comments yet.</p>
              <p className="mt-1">Be the first to share your thoughts!</p>
            </div>
          ) : (
            comments.map((c) => {
              const canDelete =
                onDeleteComment &&
                currentUserId &&
                c.userId !== undefined &&
                Number(c.userId) === Number(currentUserId)
              return (
                <div key={c.id} className="flex items-start gap-2.5 text-xs">
                  <img
                    src={c.authorAvatar}
                    alt={c.authorName}
                    className="h-8 w-8 rounded-full object-cover border border-black/10 dark:border-white/15 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--text-primary)] truncate">
                        {c.authorName}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                        {c.createdAt}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[var(--text-primary)]/90 break-words leading-relaxed">
                      {c.text}
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0">
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteComment(c.id)}
                        className="p-1 text-[var(--text-muted)] hover:text-rose-500 transition-colors cursor-pointer"
                        title="Delete comment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {onLikeComment && (
                      <button
                        type="button"
                        onClick={() => onLikeComment(c.id)}
                        className={`flex flex-col items-center gap-0.5 text-[10px] cursor-pointer ${
                          c.isLiked ? 'text-rose-400' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${c.isLiked ? 'fill-current' : ''}`} />
                        <span>{c.likesCount}</span>
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Bottom Input Field */}
        <form
          onSubmit={handleSend}
          className="border-t border-black/5 dark:border-white/10 p-3 bg-[var(--bg-primary)] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Add a comment..."
            maxLength={200}
            className="neu-inset flex-1 rounded-full px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSubmitting}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-white disabled:opacity-40 cursor-pointer transition-opacity"
          >
            {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </button>
        </form>
      </div>
    </div>
  )
}
