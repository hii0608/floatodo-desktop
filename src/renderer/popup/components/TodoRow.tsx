import React, { useRef, useState, useEffect } from 'react'
import type { Todo } from '../../../shared/types'
import { MIME_REPARENT, decodeDragPayload, encodeDragPayload } from '../../shared/todoTree'

interface Props {
  todo:         Todo
  isChild?:     boolean
  hasChildren?: boolean  // true = this todo is a category; blocks reparent-drop
  onToggle:     (id: string) => void
  onSaveText:   (id: string, text: string) => void
  onDelete:     (id: string) => void
  onUngroup?:   (id: string) => void
  onReparent?:  (childId: string, parentId: string) => void
  onEditStart:  () => void
  onEditEnd:    () => void
}

export default function TodoRow({
  todo, isChild = false, hasChildren = false,
  onToggle, onSaveText, onDelete, onUngroup, onReparent,
  onEditStart, onEditEnd,
}: Props): React.ReactElement {
  const [editing,    setEditing]    = useState(false)
  const [draft,      setDraft]      = useState(todo.text)
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (!editing) setDraft(todo.text) }, [todo.text, editing])

  const enterEdit = () => {
    setDraft(todo.text); setEditing(true); onEditStart()
    setTimeout(() => inputRef.current?.select(), 0)
  }
  const commit = () => {
    const t = draft.trim()
    if (t && t !== todo.text) onSaveText(todo.id, t)
    else setDraft(todo.text)
    setEditing(false); onEditEnd()
  }
  const cancel = () => { setDraft(todo.text); setEditing(false); onEditEnd() }

  // ── Drop target (reparent) — only on top-level rows ──────────────────────
  const handleDragOver = (e: React.DragEvent) => {
    if (isChild) return                                   // children can't be parents
    if (!e.dataTransfer.types.includes(MIME_REPARENT)) return
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }
  const handleDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false)
  }
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation()
    setIsDragOver(false)
    const payload = decodeDragPayload(e, MIME_REPARENT)
    if (!payload || payload.id === todo.id) return
    onReparent?.(payload.id, todo.id)
  }

  return (
    <div
      draggable={!editing}
      onDragStart={(e) => { if (!editing) encodeDragPayload(todo, hasChildren, e) }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDoubleClick={editing ? undefined : enterEdit}
      style={{
        ...styles.row,
        marginLeft:   isChild ? 20 : 0,
        borderLeft:   isChild ? '2px solid #e0b890' : 'none',
        paddingLeft:  isChild ? 10 : 12,
        opacity:      todo.completed ? 0.55 : 1,
        background:   isDragOver ? 'rgba(217,123,74,0.15)' : 'rgba(255,255,255,0.7)',
        border:       isDragOver ? '1.5px dashed #d97b4a' : undefined,
        cursor:       editing ? 'default' : 'grab',
      }}
    >
      <button style={styles.check} onClick={(e) => { e.stopPropagation(); onToggle(todo.id) }}>
        {todo.completed ? '✅' : '⬜'}
      </button>

      {editing ? (
        <input
          ref={inputRef}
          style={styles.input}
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit() } if (e.key === 'Escape') cancel() }}
          onBlur={commit}
        />
      ) : (
        <span style={{ ...styles.text, textDecoration: todo.completed ? 'line-through' : 'none' }}>
          {todo.text}
        </span>
      )}

      {!editing && (
        <div style={styles.actions}>
          {isChild && onUngroup && (
            <button style={styles.actionBtn} title="그룹 해제" onClick={(e) => { e.stopPropagation(); onUngroup(todo.id) }}>
              ↑
            </button>
          )}
          <button style={styles.actionBtn} title="삭제" onClick={(e) => { e.stopPropagation(); onDelete(todo.id) }}>
            ✕
          </button>
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  row: {
    display: 'flex', alignItems: 'center', gap: 6,
    paddingRight: 8, paddingTop: 6, paddingBottom: 6,
    borderRadius: 10, marginBottom: 4, transition: 'background 0.1s',
  },
  check:     { background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, padding: 0, flexShrink: 0 },
  text:      { flex: 1, fontSize: 13, color: '#2d1b0e', wordBreak: 'break-word', lineHeight: 1.4 },
  input:     { flex: 1, fontSize: 13, color: '#2d1b0e', border: '1.5px solid #c0906a', borderRadius: 6, padding: '2px 6px', outline: 'none', background: '#fffaf7' },
  actions:   { display: 'flex', gap: 2, flexShrink: 0 },
  actionBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#c08070', padding: '0 2px', lineHeight: 1 },
}
