import { create } from 'zustand'
import dayjs from 'dayjs'

interface CalendarStore {
  currentMonth:      string        // 'YYYY-MM'
  selectedDate:      string        // 'YYYY-MM-DD'
  expandedWeekIndex: number | null // which week row is expanded

  prevMonth:  () => void
  nextMonth:  () => void
  selectDate: (date: string, weekIndex: number) => void
}

const today = dayjs().format('YYYY-MM-DD')

export const useCalendarStore = create<CalendarStore>((set, get) => ({
  currentMonth:      dayjs().format('YYYY-MM'),
  selectedDate:      today,
  expandedWeekIndex: null,

  prevMonth() {
    set((s) => ({
      currentMonth:      dayjs(s.currentMonth).subtract(1, 'month').format('YYYY-MM'),
      expandedWeekIndex: null,
    }))
  },

  nextMonth() {
    set((s) => ({
      currentMonth:      dayjs(s.currentMonth).add(1, 'month').format('YYYY-MM'),
      expandedWeekIndex: null,
    }))
  },

  selectDate(date, weekIndex) {
    const { expandedWeekIndex } = get()
    set({
      selectedDate:      date,
      expandedWeekIndex: expandedWeekIndex === weekIndex ? weekIndex : weekIndex,
    })
  },
}))
