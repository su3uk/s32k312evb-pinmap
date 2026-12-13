import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import BoardMap from './components/BoardMap.jsx'
import { WIRE_COLORS } from './data/board.js'
import './App.css'

const MARKS_KEY = 's32k312evb-pinmap:marks:v2'
const OLD_MARKS_KEY = 's32k312evb-pinmap:marks'
// 예전 이름(J? = 위쪽 가운데, J2 = 위쪽 오른쪽)으로 저장된 표시를 새 이름으로 옮김
const RENAMED = { 'J?': 'J2', J2: 'J3' }
const THEME_KEY = 's32k312evb-pinmap:theme'

const RATIO = 1320 / 670 // 보드 지도 viewBox 가로세로 비
const ZOOM_MIN = 1
const ZOOM_MAX = 4
const ZOOM_STEP = 0.25
const clampZoom = (z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z))

function loadMarks() {
  try {
    const saved = localStorage.getItem(MARKS_KEY)
    if (saved) return JSON.parse(saved) || {}
    const old = JSON.parse(localStorage.getItem(OLD_MARKS_KEY) || '{}') || {}
    localStorage.removeItem(OLD_MARKS_KEY)
    return Object.fromEntries(
      Object.entries(old).map(([key, color]) => {
        const i = key.lastIndexOf('-')
        const id = key.slice(0, i)
        return [`${RENAMED[id] ?? id}${key.slice(i)}`, color]
      }),
    )
  } catch {
    return {}
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* 저장소를 못 쓰면 화면 상태만 유지 */
  }
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" fill="currentColor" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="11" y="1.5" width="2" height="4" rx="1" fill="currentColor" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" fill="currentColor" />
    </svg>
  )
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4v4.5H9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PinMark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" className="mark-bg" />
      {[6, 13.5, 21].map((y) =>
        [5, 13.5, 22].map((x) =>
          x === 22 && y === 21 ? null : <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" rx="1" className="mark-pin" />,
        ),
      )}
      <rect x="21" y="20" width="7" height="7" rx="1.5" fill="none" className="mark-p1" strokeWidth="1.6" />
    </svg>
  )
}

export default function App() {
  const [zoom, setZoom] = useState(1)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [marks, setMarks] = useState(loadMarks)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const stageRef = useRef(null)
  const anchorRef = useRef(null) // 확대할 때 제자리에 둘 지점
  const dragRef = useRef(null)

  useEffect(() => save(MARKS_KEY, JSON.stringify(marks)), [marks])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    save(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    const el = stageRef.current
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 확대 기준점(지도 위 위치)을 기억해 두었다가, 크기가 바뀐 뒤 같은 화면 위치로 스크롤
  const zoomAt = useCallback((next, clientX, clientY) => {
    const el = stageRef.current
    const board = el.querySelector('.board')
    const s = el.getBoundingClientRect()
    const b = board.getBoundingClientRect()
    const x = clientX ?? s.left + s.width / 2
    const y = clientY ?? s.top + s.height / 2
    anchorRef.current = { fx: (x - b.left) / b.width, fy: (y - b.top) / b.height, x, y }
    setZoom((z) => clampZoom(typeof next === 'function' ? next(z) : next))
  }, [])

  useLayoutEffect(() => {
    const a = anchorRef.current
    if (!a) return
    anchorRef.current = null
    const el = stageRef.current
    const b = el.querySelector('.board').getBoundingClientRect()
    el.scrollLeft += b.left + a.fx * b.width - a.x
    el.scrollTop += b.top + a.fy * b.height - a.y
  }, [zoom])

  // 마우스 휠·트랙패드 핀치로 확대
  useEffect(() => {
    const el = stageRef.current
    const onWheel = (e) => {
      e.preventDefault()
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      zoomAt((z) => z * Math.exp(-delta * 0.0015), e.clientX, e.clientY)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  // 확대했을 때 마우스로 끌어서 이동 (터치는 기본 스크롤 사용)
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = stageRef.current
    dragRef.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false }
    const move = (ev) => {
      const d = dragRef.current
      const dx = ev.clientX - d.x
      const dy = ev.clientY - d.y
      if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return
      d.moved = true
      el.classList.add('dragging')
      el.scrollLeft = d.left - dx
      el.scrollTop = d.top - dy
    }
    const up = () => {
      el.classList.remove('dragging')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  // 끌어서 이동한 직후의 클릭은 핀 색칠로 처리하지 않음
  const onClickCapture = (e) => {
    if (dragRef.current?.moved) {
      e.stopPropagation()
      dragRef.current = null
    }
  }

  const cycleMark = (key) =>
    setMarks((prev) => {
      const next = { ...prev }
      const cur = prev[key]
      if (cur === undefined) next[key] = 0
      else if (cur < WIRE_COLORS.length - 1) next[key] = cur + 1
      else delete next[key]
      return next
    })

  const reset = () => {
    setZoom(1)
    setMarks({})
    stageRef.current.scrollTo(0, 0)
  }

  const fit = Math.min(box.w, box.h * RATIO)
  const size = fit > 0 ? { w: Math.floor(fit * zoom), h: Math.floor((fit * zoom) / RATIO) } : undefined
  const isDark = theme === 'dark'
  const fill = `${((zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100}%`

  return (
    <main className="wrap">
      <header className="top">
        <h1 className="title">
          <PinMark />
          <span className="model">S32K312EVB-Q172</span>
          <span className="tag">핀 지도</span>
        </h1>
        <button
          className="theme"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
          title={isDark ? '라이트 모드' : '다크 모드'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <p className="note">
        보드를 <b>USB는 왼쪽</b>, <b>금색 터치패드는 오른쪽</b>에 오게 놓고 보세요. 금색 테두리 칸이 <b>1번 핀</b>이에요.
      </p>

      <div
        className={`stage${zoom > 1 ? ' pannable' : ''}`}
        ref={stageRef}
        onPointerDown={onPointerDown}
        onClickCapture={onClickCapture}
      >
        <BoardMap marks={marks} onPin={cycleMark} size={size} />
      </div>

      <footer className="foot">
        <p className="legal">
          비공식 자료이며 NXP와 관련이 없습니다. 보드 실크 표기를 기반으로 제작된 그림이라 실제 보드와 다를 수 있어요.
        </p>
        <div className="tools">
          <div className="zoombox" title="마우스 휠로도 확대할 수 있어요">
            <button className="icon" onClick={() => zoomAt((z) => z - ZOOM_STEP)} disabled={zoom <= ZOOM_MIN} aria-label="축소">
              −
            </button>
            <input
              type="range"
              min={ZOOM_MIN}
              max={ZOOM_MAX}
              step="0.05"
              value={zoom}
              onChange={(e) => zoomAt(Number(e.target.value))}
              style={{ '--fill': fill }}
              aria-label="확대 배율"
            />
            <button className="icon" onClick={() => zoomAt((z) => z + ZOOM_STEP)} disabled={zoom >= ZOOM_MAX} aria-label="확대">
              +
            </button>
            <output className="pct">{Math.round(zoom * 100)}%</output>
          </div>
          <button className="reset" onClick={reset} title="확대 배율과 칠한 색을 모두 지워요">
            <ResetIcon />
            초기화
          </button>
        </div>
      </footer>
    </main>
  )
}
