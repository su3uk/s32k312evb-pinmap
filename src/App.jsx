import { useEffect, useMemo, useRef, useState } from 'react'
import BoardMap from './components/BoardMap.jsx'
import { WIRE_COLORS, describe, parseQuery } from './data/board.js'
import './App.css'

const MARKS_KEY = 's32k312evb-pinmap:marks:v2'
const OLD_MARKS_KEY = 's32k312evb-pinmap:marks'
// 예전 이름(J? = 위쪽 가운데, J2 = 위쪽 오른쪽)으로 저장된 표시를 새 이름으로 옮김
const RENAMED = { 'J?': 'J2', J2: 'J3' }
const THEME_KEY = 's32k312evb-pinmap:theme'
const ZOOMS = [1, 1.6, 2.3]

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

function Answer({ result }) {
  if (result.empty) {
    return (
      <>
        보드를 <b>USB는 왼쪽</b>, <b>금색 터치패드는 오른쪽</b>에 오게 놓고 보세요.
        금색 테두리 칸이 <b>1번 핀</b>이에요.
      </>
    )
  }
  if (result.error === 'header') {
    return <>헤더를 못 찾았어요. J4, J2, J3, J39, J412, J38 중 하나와 번호를 적어 주세요.</>
  }
  if (result.error === 'range') {
    return <>{result.header.id}는 1~{result.header.n}번까지 있어요.</>
  }
  const h = result.header
  if (!result.n) {
    return (
      <>
        <b>{h.id}</b> → {h.where} 헤더, {h.n}핀
      </>
    )
  }
  const d = describe(h, result.n)
  return (
    <>
      <b>
        {h.id} {result.n}번
      </b>{' '}
      → {h.where} 헤더, <b>{d.row}</b>, {d.from} <b>{d.col}번째 칸</b>
    </>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const [zoom, setZoom] = useState(1)
  const [stageWidth, setStageWidth] = useState(0)
  const [marks, setMarks] = useState(loadMarks)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const stageRef = useRef(null)

  const result = useMemo(() => parseQuery(query), [query])
  const hit = result.header && !result.error ? result : null

  useEffect(() => save(MARKS_KEY, JSON.stringify(marks)), [marks])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    save(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setStageWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const cycleMark = (key) =>
    setMarks((prev) => {
      const next = { ...prev }
      const cur = prev[key]
      if (cur === undefined) next[key] = 0
      else if (cur < WIRE_COLORS.length - 1) next[key] = cur + 1
      else delete next[key]
      return next
    })

  const zoomed = zoom !== 1 && stageWidth > 0
  const isDark = theme === 'dark'

  return (
    <main className="wrap">
      <header className="top">
        <h1>S32K312EVB-Q172 핀 지도</h1>
        <button
          className="theme"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
          title={isDark ? '라이트 모드' : '다크 모드'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <div className="bar">
        <input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="예: J412 7, J4-15, J39 22"
          aria-label="헤더 이름과 핀 번호 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="zoom" role="group" aria-label="확대">
          <span>확대</span>
          {ZOOMS.map((z) => (
            <button key={z} aria-pressed={zoom === z} onClick={() => setZoom(z)}>
              {z}×
            </button>
          ))}
          <button onClick={() => setMarks({})}>색 지우기</button>
        </div>
      </div>

      <div className={`ans${result.error ? ' miss' : ''}`} role="status" aria-live="polite">
        <Answer result={result} />
      </div>

      <div className={`stage${zoomed ? ' zoomed' : ''}`} ref={stageRef}>
        <BoardMap hit={hit} marks={marks} onPin={cycleMark} width={zoomed ? stageWidth * zoom : undefined} />
      </div>

      <p className="legal">
        비공식 자료이며 NXP와 관련이 없습니다. 보드 실크 표기를 기반으로 제작된 그림이라 실제 보드와 다를 수 있어요.
      </p>
    </main>
  )
}
