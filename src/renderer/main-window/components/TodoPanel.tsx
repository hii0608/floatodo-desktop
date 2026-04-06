import React, { useEffect, useRef, useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/ko'
import { useCalendarStore } from '../store/calendarStore'
import { useMainTodoStore } from '../store/mainTodoStore'
import { buildTree, encodeDragPayload, decodeDragPayload, MIME_REPARENT } from '../../shared/todoTree'
import type { Todo } from '../../../shared/types'

dayjs.locale('ko')

// ── Row ──────────────────────────────────────────────────────────────────────

interface RowProps {
  todo:         Todo
  isChild?:     boolean
  hasChildren?: boolean
  onToggle:     (t: Todo) => void
  onSave:       (t: Todo, text: string) => void
  onDelete:     (t: Todo) => void
  onUngroup?:   (t: Todo) => void
  onReparent?:  (childId: string, parentId: string) => void
  onEditing:    (v: boolean) => void
}

function TodoRow({ todo, isChild, hasChildren = false, onToggle, onSave, onDelete, onUngroup, onReparent, onEditing }: RowProps) {
  const [editing,    setEditing]    = useState(false)
  const [draft,      setDraft]      = useState(todo.text)
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (!editing) setDraft(todo.text) }, [todo.text, editing])

  const enter  = () => { setDraft(todo.text); setEditing(true); onEditing(true); setTimeout(() => inputRef.current?.select(), 0) }
  const commit = () => { onSave(todo, draft.trim() || todo.text); setEditing(false); onEditing(false) }
  const cancel = () => { setDraft(todo.text); setEditing(false); onEditing(false) }

  const handleDragOver = (e: React.DragEvent) => {
    if (isChild) return
    if (!e.dataTransfer.types.includes(MIME_REPARENT)) return
    e.preventDefault(); e.stopPropagation(); setIsDragOver(true)
  }
  const handleDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false)
  }
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragOver(false)
    const p = decodeDragPayload(e, MIME_REPARENT)
    if (!p || p.id === todo.id) return
    onReparent?.(p.id, todo.id)
  }

  return (
    <div
      draggable={!editing}
      onDragStart={(e) => { if (!editing) encodeDragPayload(todo, hasChildren, e) }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDoubleClick={editing ? undefined : enter}
      style={{
        ...R.row,
        marginLeft:  isChild ? 18 : 0,
        borderLeft:  isChild ? '2px solid #e0b890' : 'none',
        paddingLeft: isChild ? 10 : 10,
        opacity:     todo.completed ? 0.55 : 1,
        background:  isDragOver ? 'rgba(217,123,74,0.15)' : 'rgba(255,255,255,0.7)',
        outline:     isDragOver ? '1.5px dashed #d97b4a' : 'none',
        cursor:      editing ? 'default' : 'grab',
      }}
    >
      <button style={R.check} onClick={() => onToggle(todo)}>
        {todo.completed ? '✅' : '⬜'}
      </button>
      {editing ? (
        <input ref={inputRef} style={R.input} value={draft} autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit() } if (e.key === 'Escape') cancel() }}
          onBlur={commit}
        />
      ) : (
        <span style={{ ...R.text, textDecoration: todo.completed ? 'line-through' : 'none' }}>
          {todo.text}
        </span>
      )}
      {!editing && (
        <div style={R.actions}>
          {isChild && onUngroup && (
            <button style={R.btn} title="그룹 해제" onClick={() => onUngroup(todo)}>↑</button>
          )}
          <button style={R.btn} title="삭제" onClick={() => onDelete(todo)}>✕</button>
        </div>
      )}
    </div>
  )
}

const R: Record<string, React.CSSProperties> = {
  row:     { display:'flex', alignItems:'center', gap:6, paddingRight:8, paddingTop:5, paddingBottom:5, borderRadius:10, marginBottom:4, transition:'background 0.1s' },
  check:   { background:'none', border:'none', cursor:'pointer', fontSize:15, padding:0, flexShrink:0 },
  text:    { flex:1, fontSize:13, color:'#2d1b0e', wordBreak:'break-word' },
  input:   { flex:1, fontSize:13, color:'#2d1b0e', border:'1.5px solid #c0906a', borderRadius:6, padding:'2px 6px', outline:'none', background:'#fffaf7' },
  actions: { display:'flex', gap:2, flexShrink:0 },
  btn:     { background:'none', border:'none', cursor:'pointer', fontSize:11, color:'#c08070', padding:'0 2px', lineHeight:1 },
}

// ── Panel ─────────────────────────────────────────────────────────────────────

export default function TodoPanel(): React.ReactElement {
  const { selectedDate } = useCalendarStore()
  const { todosByDate, add, toggle, updateText, remove, setParent } = useMainTodoStore()

  const todos   = todosByDate[selectedDate] ?? []
  const tree    = buildTree(todos)
  const display = dayjs(selectedDate).format('M월 D일 (ddd)')

  const [newText,   setNewText]   = useState('')
  const [showInput, setShowInput] = useState(false)
  const [expanded,  setExpanded]  = useState<Record<string, boolean>>({})
  const inputRef  = useRef<HTMLInputElement>(null)
  const editCount = useRef(0)

  useEffect(() => { setShowInput(false); setNewText('') }, [selectedDate])

  const openAdd = () => { setShowInput(true); setNewText(''); setTimeout(() => inputRef.current?.focus(), 0) }
  const commitAdd = async () => {
    const t = newText.trim()
    if (t) await add(selectedDate, t)
    setShowInput(false); setNewText('')
  }

  const isExp = (id: string) => expanded[id] ?? true
  const toggleExp = (id: string) => setExpanded((s) => ({ ...s, [id]: !isExp(id) }))

  const remaining = todos.filter((t) => !t.completed).length

  return (
    <div style={S.root}>
      <div style={S.header}>
        <div>
          <div style={S.dateLabel}>{display}</div>
          <div style={S.countLabel}>
            {remaining > 0 ? `남은 할 일 ${remaining}개` : todos.length > 0 ? '모두 완료! 🎉' : '할 일 없음'}
          </div>
        </div>
        <button style={S.addBtn} onClick={openAdd}>＋</button>
      </div>

      {showInput && (
        <div style={S.inputWrap}>
          <input ref={inputRef} style={S.addInput}
            placeholder="새 항목 입력 후 Enter" value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitAdd() } if (e.key === 'Escape') setShowInput(false) }}
            onBlur={commitAdd}
          />
        </div>
      )}

      <div style={S.list}>
        {todos.length === 0 && !showInput && <div style={S.empty}>＋ 버튼으로 추가</div>}

        {tree.map(({ todo, children }) => (
          <React.Fragment key={todo.id}>
            <div style={{ display:'flex', alignItems:'center' }}>
              {children.length > 0 && (
                <button style={S.expandBtn} onClick={() => toggleExp(todo.id)}>
                  {isExp(todo.id) ? '▾' : '▸'}
                </button>
              )}
              {children.length === 0 && <div style={S.expandSpacer} />}
              <div style={{ flex:1 }}>
                <TodoRow
                  todo={todo}
                  hasChildren={children.length > 0}
                  onToggle={toggle} onSave={(t, text) => updateText(t, text)} onDelete={remove}
                  onReparent={(childId, parentId) => setParent(childId, parentId, selectedDate)}
                  onEditing={(v) => { editCount.current = Math.max(0, editCount.current + (v ? 1 : -1)) }}
                />
              </div>
            </div>
            {isExp(todo.id) && children.map((child) => (
              <TodoRow key={child.id} todo={child} isChild
                onToggle={toggle} onSave={(t, text) => updateText(t, text)} onDelete={remove}
                onUngroup={(t) => setParent(t.id, null, selectedDate)}
                onEditing={(v) => { editCount.current = Math.max(0, editCount.current + (v ? 1 : -1)) }}
              />
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

const S: Record<string, React.CSSProperties> = {
  root:        { display:'flex', flexDirection:'column', height:'100%', background:'#fdf6ef', borderLeft:'1px solid #e0c8b0' },
  header:      { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 14px 10px', borderBottom:'1px solid #e8d8c8', background:'#fff9f3', flexShrink:0 },
  dateLabel:   { fontSize:14, fontWeight:700, color:'#3d2010' },
  countLabel:  { fontSize:11, color:'#9a6840', marginTop:2 },
  addBtn:      { width:30, height:30, borderRadius:9, background:'#d97b4a', color:'#fff', border:'none', cursor:'pointer', fontSize:18, lineHeight:'28px', textAlign:'center', flexShrink:0 },
  inputWrap:   { padding:'8px 12px 4px', flexShrink:0 },
  addInput:    { width:'100%', fontSize:13, padding:'5px 9px', border:'1.5px solid #c0906a', borderRadius:8, outline:'none', background:'#fffaf7', color:'#2d1b0e' },
  list:        { flex:1, overflowY:'auto', padding:'8px 10px 4px' },
  empty:       { textAlign:'center', color:'#b09880', fontSize:12, marginTop:40 },
  expandBtn:   { background:'none', border:'none', cursor:'pointer', fontSize:11, color:'#9a7060', padding:'0 2px', flexShrink:0 },
  expandSpacer:{ width:16, flexShrink:0 },
}
