import React, { useState } from 'react'
import dayjs from 'dayjs'
import type { Todo } from '../../../shared/types'
import { useMainTodoStore } from '../store/mainTodoStore'
import { encodeDragPayload, decodeDragPayload } from '../../shared/todoTree'

interface Props {
  date:         string
  todos:        Todo[]
  isToday:      boolean
  isSelected:   boolean
  isExpanded:   boolean
  isOtherMonth: boolean
  onClick:      () => void
}

const PREVIEW_COLLAPSED = 2
const PREVIEW_EXPANDED  = 5

// CalendarCell uses the shared encodeDragPayload / decodeDragPayload
// and MIME_DATE ('application/floatodo') for cross-date drag operations.

export default function CalendarCell({
  date, todos, isToday, isSelected, isExpanded, isOtherMonth, onClick,
}: Props): React.ReactElement {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isHovered,  setIsHovered]  = useState(false)
  const { moveTo, copyTo } = useMainTodoStore()

  // Show only top-level items in previews; badge counts all remaining
  const topLevel  = todos.filter((t) => !t.parentId)
  const previewN  = isExpanded ? PREVIEW_EXPANDED : PREVIEW_COLLAPSED
  const shown     = topLevel.slice(0, previewN)
  const remaining = todos.filter((t) => !t.completed).length
  const day = dayjs(date).date()

  // ── Drop target handlers ──────────────────────────────────────────────────
  const handleDragOver = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes('application/floatodo') &&
        !e.dataTransfer.types.includes('application/floatodo-reparent')) return
    e.preventDefault()
    e.dataTransfer.dropEffect = e.ctrlKey ? 'copy' : 'move'
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if leaving the cell entirely (not a child element)
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const payload = decodeDragPayload(e, 'application/floatodo')
    if (!payload) return
    if (e.ctrlKey) copyTo(payload.id, payload.date, date)
    else           moveTo(payload.id, payload.date, date)
  }

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        ...styles.cell,
        background: isDragOver
          ? '#fce8c8'
          : isSelected
          ? '#fde8d4'
          : isHovered && !isOtherMonth
          ? '#fff0e4'
          : isToday
          ? '#fff3e8'
          : isOtherMonth
          ? '#f8f4f0'
          : '#fffaf6',
        border: isDragOver
          ? '2px dashed #d97b4a'
          : isSelected
          ? '1.5px solid #d97b4a'
          : isToday
          ? '1.5px solid #f0b080'
          : isHovered && !isOtherMonth
          ? '1px solid #d4b090'
          : '1px solid #e8d8c8',
        opacity: isOtherMonth ? 0.5 : 1,
        minHeight: isExpanded ? 130 : 72,
      }}
    >
      {/* Header: date number + remaining badge */}
      <div style={styles.header}>
        <span style={{
          ...styles.dayNum,
          color:      isSelected ? '#c05020' : isToday ? '#d06030' : '#3d2010',
          fontWeight: isToday || isSelected ? 700 : 500,
        }}>
          {day}
        </span>
        {remaining > 0 && (
          <span style={styles.badge}>{remaining}</span>
        )}
      </div>

      {/* Todo previews — each is a drag source */}
      <div style={styles.previews}>
        {shown.map((t) => (
          <div
            key={t.id}
            draggable
            onDragStart={(e) => { e.stopPropagation(); encodeDragPayload(t, todos.some((c) => c.parentId === t.id), e) }}
            style={{
              ...styles.previewItem,
              textDecoration: t.completed ? 'line-through' : 'none',
              opacity:        t.completed ? 0.5 : 1,
              background:     t.completed ? '#e8ddd4' : '#ffd4b0',
              cursor:         'grab',
            }}
            title={`드래그: 이동 / Ctrl+드래그: 복사\n${t.text}`}
          >
            {t.text}
          </div>
        ))}
        {topLevel.length > previewN && (
          <div style={styles.more}>+{topLevel.length - previewN}개 더</div>
        )}
      </div>

      {/* Drop hint overlay */}
      {isDragOver && (
        <div style={styles.dropHint}>여기에 놓기</div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  cell: {
    borderRadius: 8,
    padding: '5px 6px',
    cursor: 'pointer',
    overflow: 'hidden',
    transition: 'background 0.1s, border-color 0.1s, min-height 0.2s',
    userSelect: 'none',
    position: 'relative',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  dayNum: {
    fontSize: 13,
    lineHeight: 1,
  },
  badge: {
    fontSize: 10,
    fontWeight: 700,
    background: '#d97b4a',
    color: '#fff',
    borderRadius: 8,
    padding: '1px 5px',
    lineHeight: 1.4,
  },
  previews: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  previewItem: {
    fontSize: 10,
    borderRadius: 3,
    padding: '1px 4px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    color: '#3d2010',
  },
  more: {
    fontSize: 10,
    color: '#9a6840',
    paddingLeft: 2,
  },
  dropHint: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 10,
    fontWeight: 600,
    color: '#d97b4a',
    pointerEvents: 'none',
  },
}
