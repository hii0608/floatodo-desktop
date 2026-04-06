import React, { useEffect, useRef, useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/ko'
import { useTodoStore } from './store/todoStore'
import TodoRow from './components/TodoRow'
import { buildTree } from '../shared/todoTree'

dayjs.locale('ko')

export default function PopupApp(): React.ReactElement {
  const today       = dayjs().format('YYYY-MM-DD')
  const displayDate = dayjs().format('M월 D일 (ddd)')

  const { todos, loading, load, add, toggle, updateText, remove, setParent } = useTodoStore()

  const [newText,   setNewText]   = useState('')
  const [showInput, setShowInput] = useState(false)
  const [showDone,  setShowDone]  = useState(false)
  // per-parent collapse state: parentId → expanded?
  const [expanded, setExpanded]   = useState<Record<string, boolean>>({})

  const inputRef    = useRef<HTMLInputElement>(null)
  const editingCount = useRef(0)

  useEffect(() => { load(today) }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && editingCount.current === 0 && !showInput)
        window.api.closePopup()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showInput])

  // ── Add ───────────────────────────────────────────────────────────────────
  const openAdd = () => {
    setShowInput(true); setNewText('')
    window.api.setEditing(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }
  const commitAdd = async () => {
    const t = newText.trim()
    if (t) await add(t)
    setNewText(''); setShowInput(false)
    window.api.setEditing(editingCount.current > 0)
  }
  const cancelAdd = () => {
    setNewText(''); setShowInput(false)
    window.api.setEditing(editingCount.current > 0)
  }

  // ── Edit lock ─────────────────────────────────────────────────────────────
  const onEditStart = () => { editingCount.current += 1; window.api.setEditing(true) }
  const onEditEnd   = () => {
    editingCount.current = Math.max(0, editingCount.current - 1)
    if (editingCount.current === 0 && !showInput) window.api.setEditing(false)
  }

  // ── Tree ──────────────────────────────────────────────────────────────────
  const tree    = buildTree(todos)
  const pending  = tree.filter((n) => !n.todo.completed || n.children.some((c) => !c.completed))
  const done     = tree.filter((n) =>  n.todo.completed && n.children.every((c) => c.completed))
  const remaining = todos.filter((t) => !t.completed).length

  const toggleExpand = (id: string) =>
    setExpanded((s) => ({ ...s, [id]: !(s[id] ?? true) }))

  const isExpanded = (id: string) => expanded[id] ?? true

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <div>
          <div style={styles.dateLabel}>{displayDate}</div>
          <div style={styles.countLabel}>
            {remaining > 0 ? `남은 할 일 ${remaining}개` : todos.length > 0 ? '모두 완료! 🎉' : '할 일이 없습니다'}
          </div>
        </div>
        <button style={styles.addBtn} onClick={openAdd} title="새 항목 추가">＋</button>
      </div>

      {showInput && (
        <div style={styles.addInputWrap}>
          <input
            ref={inputRef} style={styles.addInput}
            placeholder="새 항목 입력 후 Enter"
            value={newText} onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitAdd() } if (e.key === 'Escape') cancelAdd() }}
            onBlur={commitAdd}
          />
        </div>
      )}

      <div style={styles.list}>
        {loading && <div style={styles.empty}>불러오는 중…</div>}
        {!loading && todos.length === 0 && !showInput && (
          <div style={styles.empty}>＋ 버튼으로 항목을 추가해보세요</div>
        )}

        {/* Pending nodes */}
        {!loading && pending.map(({ todo, children }) => (
          <React.Fragment key={todo.id}>
            {/* Parent / standalone row */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {children.length > 0 && (
                <button style={styles.expandBtn} onClick={() => toggleExpand(todo.id)}>
                  {isExpanded(todo.id) ? '▾' : '▸'}
                </button>
              )}
              {children.length === 0 && <div style={styles.expandSpacer} />}
              <div style={{ flex: 1 }}>
                <TodoRow
                  todo={todo}
                  hasChildren={children.length > 0}
                  onToggle={toggle} onSaveText={updateText} onDelete={remove}
                  onReparent={(childId, parentId) => setParent(childId, parentId)}
                  onEditStart={onEditStart} onEditEnd={onEditEnd}
                />
              </div>
            </div>

            {/* Children */}
            {isExpanded(todo.id) && children.map((child) => (
              <TodoRow
                key={child.id}
                todo={child}
                isChild
                onToggle={toggle} onSaveText={updateText} onDelete={remove}
                onUngroup={(id) => setParent(id, null)}
                onEditStart={onEditStart} onEditEnd={onEditEnd}
              />
            ))}
          </React.Fragment>
        ))}

        {/* Completed section */}
        {!loading && done.length > 0 && (
          <>
            <button style={styles.doneToggle} onClick={() => setShowDone((v) => !v)}>
              {showDone ? '▾' : '▸'} 완료된 항목 {done.length}개
            </button>
            {showDone && done.map(({ todo, children }) => (
              <React.Fragment key={todo.id}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {children.length > 0 && (
                    <button style={styles.expandBtn} onClick={() => toggleExpand(todo.id)}>
                      {isExpanded(todo.id) ? '▾' : '▸'}
                    </button>
                  )}
                  {children.length === 0 && <div style={styles.expandSpacer} />}
                  <div style={{ flex: 1 }}>
                    <TodoRow
                      todo={todo}
                      hasChildren={children.length > 0}
                      onToggle={toggle} onSaveText={updateText} onDelete={remove}
                      onReparent={(childId, parentId) => setParent(childId, parentId)}
                      onEditStart={onEditStart} onEditEnd={onEditEnd}
                    />
                  </div>
                </div>
                {isExpanded(todo.id) && children.map((child) => (
                  <TodoRow key={child.id} todo={child} isChild
                    onToggle={toggle} onSaveText={updateText} onDelete={remove}
                    onUngroup={(id) => setParent(id, null)}
                    onEditStart={onEditStart} onEditEnd={onEditEnd}
                  />
                ))}
              </React.Fragment>
            ))}
          </>
        )}
      </div>

      <div style={styles.footer}>
        더블클릭으로 편집 · 드래그해서 항목 위에 놓으면 하위 항목 · Esc로 닫기
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  root:        { display:'flex', flexDirection:'column', height:'100%', background:'#fdf6ef', borderRadius:14, border:'1.5px solid #e0c8b0', boxShadow:'0 8px 32px rgba(0,0,0,0.22)', overflow:'hidden' },
  header:      { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 16px 10px', borderBottom:'1px solid #e8d8c8', background:'#fff9f3', flexShrink:0 },
  dateLabel:   { fontSize:15, fontWeight:700, color:'#3d2010' },
  countLabel:  { fontSize:12, color:'#9a6840', marginTop:2 },
  addBtn:      { width:32, height:32, borderRadius:10, background:'#d97b4a', color:'#fff', border:'none', cursor:'pointer', fontSize:20, lineHeight:'30px', textAlign:'center', flexShrink:0, boxShadow:'0 2px 6px rgba(0,0,0,0.15)' },
  addInputWrap:{ padding:'8px 12px 4px', flexShrink:0 },
  addInput:    { width:'100%', fontSize:13, padding:'6px 10px', border:'1.5px solid #c0906a', borderRadius:8, outline:'none', background:'#fffaf7', color:'#2d1b0e' },
  list:        { flex:1, overflowY:'auto', padding:'8px 10px 4px' },
  empty:       { textAlign:'center', color:'#b09880', fontSize:13, marginTop:40, lineHeight:1.6 },
  expandBtn:   { background:'none', border:'none', cursor:'pointer', fontSize:11, color:'#9a7060', padding:'0 2px', flexShrink:0, lineHeight:1 },
  expandSpacer:{ width:16, flexShrink:0 },
  doneToggle:  { width:'100%', background:'none', border:'none', borderTop:'1px solid #e8d8c8', padding:'6px 4px', fontSize:11, color:'#9a7860', cursor:'pointer', textAlign:'left', marginTop:4 },
  footer:      { padding:'5px 12px', fontSize:10, color:'#c0a880', textAlign:'center', borderTop:'1px solid #e8d8c8', background:'#fff9f3', flexShrink:0 },
}
