import React, { useEffect } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/ko'
import { useCalendarStore } from '../store/calendarStore'
import { useMainTodoStore } from '../store/mainTodoStore'
import CalendarCell from './CalendarCell'

dayjs.locale('ko')

const DOW_LABELS = ['월', '화', '수', '목', '금', '토', '일']

/** Build a 6-row × 7-col grid starting from Monday for the given month. */
function buildWeeks(month: string): string[][] {
  const first = dayjs(`${month}-01`)
  // dayjs: 0=Sun…6=Sat → remap to Mon=0
  const startDow = (first.day() + 6) % 7
  const start = first.subtract(startDow, 'day')

  const weeks: string[][] = []
  for (let w = 0; w < 6; w++) {
    const week: string[] = []
    for (let d = 0; d < 7; d++) {
      week.push(start.add(w * 7 + d, 'day').format('YYYY-MM-DD'))
    }
    weeks.push(week)
  }
  // Drop last row if entirely outside the month
  const last = weeks[5]
  if (last.every((d) => !d.startsWith(month))) weeks.pop()
  return weeks
}

export default function Calendar(): React.ReactElement {
  const { currentMonth, selectedDate, expandedWeekIndex, prevMonth, nextMonth, selectDate } =
    useCalendarStore()
  const { todosByDate, loadMonth } = useMainTodoStore()

  const today        = dayjs().format('YYYY-MM-DD')
  const todayMonth   = dayjs().format('YYYY-MM')
  const weeks        = buildWeeks(currentMonth)
  const displayMonth = dayjs(`${currentMonth}-01`).format('YYYY년 M월')
  const isCurrentMonth = currentMonth === todayMonth

  const goToToday = () => {
    useCalendarStore.setState({ currentMonth: todayMonth })
    // find today's week index in the new month grid and select it
    const todayWeeks = buildWeeks(todayMonth)
    const wi = todayWeeks.findIndex((w) => w.includes(today))
    if (wi >= 0) selectDate(today, wi)
  }

  useEffect(() => {
    loadMonth(currentMonth)
  }, [currentMonth]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={styles.root}>
      {/* Navigation header */}
      <div style={styles.navBar}>
        <button style={styles.navBtn} onClick={prevMonth}>‹</button>
        <span style={styles.monthLabel}>{displayMonth}</span>
        <button style={styles.navBtn} onClick={nextMonth}>›</button>
        {!isCurrentMonth && (
          <button style={styles.todayBtn} onClick={goToToday}>오늘</button>
        )}
      </div>

      {/* Day-of-week labels */}
      <div style={styles.dowRow}>
        {DOW_LABELS.map((d) => (
          <div key={d} style={styles.dowCell}>{d}</div>
        ))}
      </div>

      {/* Week rows */}
      <div style={styles.grid}>
        {weeks.map((week, wi) => {
          const isExpanded = expandedWeekIndex === wi
          return (
            <div
              key={wi}
              style={{
                ...styles.weekRow,
                minHeight: isExpanded ? 140 : 76,
              }}
            >
              {week.map((date) => (
                <div key={date} style={styles.cellWrap}>
                  <CalendarCell
                    date={date}
                    todos={todosByDate[date] ?? []}
                    isToday={date === today}
                    isSelected={date === selectedDate}
                    isExpanded={isExpanded}
                    isOtherMonth={!date.startsWith(currentMonth)}
                    onClick={() => selectDate(date, wi)}
                  />
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '12px 14px',
    overflow: 'hidden',
  },
  navBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  navBtn: {
    background: 'none',
    border: '1px solid #d4c4b0',
    borderRadius: 8,
    width: 32,
    height: 32,
    fontSize: 18,
    cursor: 'pointer',
    color: '#6a3d20',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBtn: {
    marginLeft: 8,
    background: '#d97b4a',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '4px 12px',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },
  monthLabel: {
    fontSize: 18,
    fontWeight: 700,
    color: '#3d2010',
  },
  dowRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: 4,
    marginBottom: 4,
  },
  dowCell: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: 600,
    color: '#9a7060',
    padding: '2px 0',
  },
  grid: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    overflowY: 'auto',
  },
  weekRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: 4,
    transition: 'min-height 0.2s ease',
    flexShrink: 0,
  },
  cellWrap: {
    minWidth: 0,
  },
}
