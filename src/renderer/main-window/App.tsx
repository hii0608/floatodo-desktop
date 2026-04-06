import React, { useEffect } from 'react'
import Calendar from './components/Calendar'
import TodoPanel from './components/TodoPanel'
import { useMainTodoStore } from './store/mainTodoStore'

export default function MainWindowApp(): React.ReactElement {
  const patchDate = useMainTodoStore((s) => s.patchDate)

  // Keep calendar in sync when popup or other windows mutate todos
  useEffect(() => {
    const unsub = window.api.onTodosUpdate(({ date, todos }) => {
      patchDate(date, todos)
    })
    return unsub
  }, [patchDate])

  return (
    <div style={styles.root}>
      <div style={styles.calendarPane}>
        <Calendar />
      </div>
      <div style={styles.todoPane}>
        <TodoPanel />
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    width: '100%',
    height: '100%',
    background: '#f5f0eb',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  calendarPane: {
    flex: '0 0 75%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  todoPane: {
    flex: '0 0 25%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
}
