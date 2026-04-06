import React, { useEffect, useRef, useState } from 'react'
import dayjs from 'dayjs'
import { computeCharacterState } from '@domain/characterState'
import { getAssetPath } from '@renderer/assets/assetMap'
import type { CharacterState, TodayStats } from '@shared/types'

const CLICK_DELAY = 220       // ms: wait before deciding single vs double click
const MAX_CLICK_MOVE = 6      // px: max mouse travel to count as click (not drag)
const MAX_CLICK_DURATION = 500 // ms: max press duration to count as click

const STATE_LABEL: Record<CharacterState, string> = {
  idle:        '😌 한가함',
  motivated:   '💪 파이팅',
  burning:     '🔥 불타는 중',
  almost_done: '😅 거의 다 됐어',
  exhausted:   '😴 완료!',
}

const STATE_BG: Record<CharacterState, string> = {
  idle:        'rgba(255,220,200,0.92)',
  motivated:   'rgba(200,230,255,0.92)',
  burning:     'rgba(255,200,170,0.92)',
  almost_done: 'rgba(200,255,210,0.92)',
  exhausted:   'rgba(230,220,255,0.92)',
}

const STATE_BORDER: Record<CharacterState, string> = {
  idle:        'rgba(200,140,100,0.7)',
  motivated:   'rgba(100,150,220,0.7)',
  burning:     'rgba(220,100,60,0.7)',
  almost_done: 'rgba(60,180,100,0.7)',
  exhausted:   'rgba(140,100,220,0.7)',
}

export default function WidgetApp(): React.ReactElement {
  const today = dayjs().format('YYYY-MM-DD')

  const [alwaysOnTop, setAlwaysOnTop] = useState(true)
  const [stats, setStats] = useState<TodayStats>({ remaining: 0, highestRemaining: 0, recentCompletions: 0 })

  const characterState = computeCharacterState(stats)

  // Click detection (mouseup-based, NOT onClick/onDoubleClick)
  const clickTimer     = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastUpTime     = useRef(0)

  // Drag detection
  const dragStart   = useRef<{ screenX: number; screenY: number; winX: number; winY: number } | null>(null)
  const mouseDownAt = useRef<{ screenX: number; screenY: number; time: number } | null>(null)
  const isDragging  = useRef(false)

  useEffect(() => {
    window.api.getAlwaysOnTop().then(setAlwaysOnTop)
    const unsubPin = window.api.onAlwaysOnTopChanged(setAlwaysOnTop)

    window.api.getTodosForDate(today).then((todos) => {
      const remaining = todos.filter((t) => !t.completed).length
      setStats((prev) => ({
        remaining,
        highestRemaining: Math.max(prev.highestRemaining, remaining),
      }))
    })

    const unsubStats = window.api.onTodayStatsChanged(setStats)
    return () => { unsubPin(); unsubStats() }
  }, [today])

  // ── Unified mousedown handler ─────────────────────────────────────────────
  const handleMouseDown = async (e: React.MouseEvent) => {
    if (e.button !== 0) return
    // Do NOT call preventDefault here — it would block native text selection
    // and more importantly, we want the OS to know where the mousedown is.

    const settings = await window.api.getSettings()
    const now = Date.now()

    mouseDownAt.current = { screenX: e.screenX, screenY: e.screenY, time: now }
    dragStart.current   = { screenX: e.screenX, screenY: e.screenY, winX: settings.widgetX, winY: settings.widgetY }
    isDragging.current  = false

    const onMove = (ev: MouseEvent) => {
      if (!dragStart.current) return
      const dx = ev.screenX - dragStart.current.screenX
      const dy = ev.screenY - dragStart.current.screenY

      if (!isDragging.current && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        isDragging.current = true
        // Cancel pending single-click
        if (clickTimer.current) { clearTimeout(clickTimer.current); clickTimer.current = null }
      }
      if (isDragging.current) {
        window.api.moveWidget(dragStart.current.winX + dx, dragStart.current.winY + dy)
      }
    }

    const onUp = (ev: MouseEvent) => {
      const upTime = Date.now()

      // Persist final widget position after drag
      if (isDragging.current && dragStart.current) {
        const dx = ev.screenX - dragStart.current.screenX
        const dy = ev.screenY - dragStart.current.screenY
        window.api.setWidgetPosition(dragStart.current.winX + dx, dragStart.current.winY + dy)
      }

      // Click detection — only if:
      //  1. This mousedown started ON the widget (mouseDownAt is set)
      //  2. Mouse didn't travel far
      //  3. Press was short (not a sustained press)
      if (!isDragging.current && mouseDownAt.current) {
        const dx       = Math.abs(ev.screenX - mouseDownAt.current.screenX)
        const dy       = Math.abs(ev.screenY - mouseDownAt.current.screenY)
        const duration = upTime - mouseDownAt.current.time

        if (dx <= MAX_CLICK_MOVE && dy <= MAX_CLICK_MOVE && duration <= MAX_CLICK_DURATION) {
          const sinceLastUp = upTime - lastUpTime.current

          if (sinceLastUp < CLICK_DELAY * 2 && lastUpTime.current > 0) {
            // Double click — cancel pending single-click and open main window
            if (clickTimer.current) { clearTimeout(clickTimer.current); clickTimer.current = null }
            window.api.openMainWindow()
          } else {
            // Single click — wait to see if double follows
            if (!clickTimer.current) {
              clickTimer.current = setTimeout(() => {
                clickTimer.current = null
                window.api.openPopup()
              }, CLICK_DELAY)
            }
          }

          lastUpTime.current = upTime
        }
      }

      isDragging.current  = false
      dragStart.current   = null
      mouseDownAt.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    window.api.showContextMenu()
  }

  return (
    <div
      style={styles.container}
      onMouseDown={handleMouseDown}
      // onClick / onDoubleClick intentionally omitted — handled in mouseup above
      onContextMenu={handleContextMenu}
    >
      <div style={{
        ...styles.character,
        background: STATE_BG[characterState],
        border: `2px solid ${STATE_BORDER[characterState]}`,
      }}>
        <div style={styles.imageArea}>
          <img
            src={getAssetPath(characterState)}
            alt={characterState}
            style={styles.characterImg}
            draggable={false}
          />
        </div>
        <span style={{ ...styles.stateBadge, color: STATE_BORDER[characterState].replace('0.7', '1') }}>
          {STATE_LABEL[characterState]}
        </span>
      </div>

      <div style={styles.bubble}>
        <img
          src={getAssetPath('speech_bubble')}
          alt=""
          style={styles.bubbleImg}
          draggable={false}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
        />
        <span style={styles.bubbleCount}>
          {stats.remaining > 0 ? stats.remaining : '✓'}
        </span>
      </div>

      {alwaysOnTop && <div style={styles.pin}>📌</div>}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'grab',
    WebkitUserSelect: 'none',
    userSelect: 'none',
  },
  character: {
    width: 120,
    height: 148,
    borderRadius: 18,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    boxShadow: '0 4px 18px rgba(0,0,0,0.28)',
    transition: 'background 0.4s, border-color 0.4s',
  },
  imageArea: {
    width: 80,
    height: 80,
    borderRadius: 12,
    background: 'rgba(255,255,255,0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  characterImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    borderRadius: 10,
    transition: 'opacity 0.3s',
  },
  stateBadge: {
    fontSize: 10,
    fontWeight: 600,
    background: 'rgba(255,255,255,0.6)',
    borderRadius: 6,
    padding: '2px 7px',
  },
  bubble: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 42,
    height: 42,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleImg: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  bubbleCount: {
    position: 'relative',   // above the bubble image
    fontSize: 13,
    fontWeight: 700,
    color: '#5a2d0c',
    zIndex: 1,
  },
  pin: {
    position: 'absolute',
    bottom: 4,
    right: 6,
    fontSize: 11,
    opacity: 0.75,
  },
}
