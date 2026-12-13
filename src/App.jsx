import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import BoardMap from './components/BoardMap.jsx'
import LabBar from './components/LabBar.jsx'
import { HEADERS, WIRE_COLORS, pinCenter } from './data/board.js'
import { pinIndex } from './lib/wiring.js'
import './App.css'

const MARKS_KEY = 's32k312evb-pinmap:marks:v2'
const OLD_MARKS_KEY = 's32k312evb-pinmap:marks'
// 예전 이름(J? = 위쪽 가운데, J2 = 위쪽 오른쪽)으로 저장된 표시를 새 이름으로 옮김
const RENAMED = { 'J?': 'J2', J2: 'J3' }
const THEME_KEY = 's32k312evb-pinmap:theme'
const LAB_KEY = 's32k312evb-pinmap:lab:v1'

const RATIO = 1320 / 670 // 보드 지도 viewBox 가로세로 비
const ZOOM_MIN = 1
const ZOOM_MAX = 4
const ZOOM_STEP = 0.25
const FOCUS_ZOOM = 2.5 // 결선 칩을 눌렀을 때 핀을 보여 줄 배율
const clampZoom = (z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z))
const GAP = 14 // 결선 목록과 지도 사이 간격
const BAR_H = 64 // 위쪽에 둘 때 결선 막대 높이(대략)
const sideWidth = (w) => Math.round(Math.min(280, Math.max(210, w * 0.17)))
const NARROW = '(max-width: 640px), (max-height: 480px)'

// 결선 목록을 옆에 둘지 위에 둘지: 좌우 여백을 쓰는 옆을 우선하고, 지도가 10% 넘게 작아질 때만 위
function pickPlacement(w, h) {
  if (!w || !h || matchMedia(NARROW).matches) return 'top'
  const side = Math.min(w - sideWidth(w) - GAP, h * RATIO)
  const top = Math.min(w, (h - BAR_H - GAP) * RATIO)
  return side >= top * 0.9 ? 'side' : 'top'
}
const isPdf = (f) => f && (f.type === 'application/pdf' || /\.pdf$/i.test(f.name))

function loadLab() {
  try {
    const lab = JSON.parse(localStorage.getItem(LAB_KEY) || 'null')
    return lab && Array.isArray(lab.parts) ? lab : null
  } catch {
    return null
  }
}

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

function OpenIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 17v-6M9.5 13.5 12 11l2.5 2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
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
  const [area, setArea] = useState({ w: 0, h: 0 }) // 결선 목록 + 지도 영역
  const [marks, setMarks] = useState(loadMarks)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [lab, setLab] = useState(loadLab) // 실습 자료에서 찾은 결선
  const [loading, setLoading] = useState(null) // { name, done, total }
  const [error, setError] = useState('')
  const [focus, setFocus] = useState(null)
  const [dropping, setDropping] = useState(false)
  const stageRef = useRef(null)
  const layoutRef = useRef(null)
  const fileRef = useRef(null)
  const abortRef = useRef(null)
  const anchorRef = useRef(null) // 확대할 때 제자리에 둘 지점
  const dragRef = useRef(null)

  const labPins = useMemo(() => (lab ? pinIndex(lab.parts) : null), [lab])

  useEffect(() => save(MARKS_KEY, JSON.stringify(marks)), [marks])

  useEffect(() => {
    if (lab) save(LAB_KEY, JSON.stringify(lab))
    else localStorage.removeItem(LAB_KEY)
  }, [lab])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    save(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    const el = stageRef.current
    const lay = layoutRef.current
    const ro = new ResizeObserver(() => {
      setBox({ w: el.clientWidth, h: el.clientHeight })
      setArea({ w: lay.clientWidth, h: lay.clientHeight })
    })
    ro.observe(el)
    ro.observe(lay)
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

  const applyAnchor = useCallback(() => {
    const a = anchorRef.current
    if (!a) return
    anchorRef.current = null
    const el = stageRef.current
    const b = el.querySelector('.board').getBoundingClientRect()
    el.scrollLeft += b.left + a.fx * b.width - a.x
    el.scrollTop += b.top + a.fy * b.height - a.y
  }, [])

  useLayoutEffect(applyAnchor, [zoom, applyAnchor])

  // 결선 칩을 누르면 그 핀을 확대해서 가운데로
  const showPin = useCallback(
    (p) => {
      const h = HEADERS.find((x) => x.id === p.id)
      if (!h) return
      const [px, py] = pinCenter(h, p.n)
      const s = stageRef.current.getBoundingClientRect()
      anchorRef.current = { fx: (px + 40) / 1320, fy: py / 670, x: s.left + s.width / 2, y: s.top + s.height / 2 }
      const next = Math.max(zoom, FOCUS_ZOOM)
      if (next === zoom) applyAnchor()
      else setZoom(next)
      setFocus(p.key)
    },
    [zoom, applyAnchor],
  )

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
    if (e.target.closest?.('.ctl')) return // 스위치를 누르는 중에는 지도 끌기 안 함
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

  const openFile = useCallback(async (file) => {
    if (!file) return
    if (!isPdf(file)) {
      setError('PDF 파일만 열 수 있어요.')
      return
    }
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setError('')
    setLoading({ name: file.name, done: 0, total: 0 })
    try {
      const { readWiringPdf } = await import('./lib/readPdf.js')
      const res = await readWiringPdf(file, {
        signal: ctrl.signal,
        onProgress: (done, total) => setLoading({ name: file.name, done, total }),
      })
      if (ctrl.signal.aborted) return
      if (!res.parts.length) {
        setError(
          res.hasText
            ? `“${file.name}”에서 “J38 17번” 같은 헤더 핀 번호를 찾지 못했어요.`
            : `“${file.name}”은 글자가 없는(그림으로 된) PDF라 읽을 수 없어요.`,
        )
      } else {
        setLab({ name: file.name, pages: res.pages, parts: res.parts })
        setFocus(null)
      }
    } catch (e) {
      if (!ctrl.signal.aborted) setError(`PDF를 읽지 못했어요. (${e?.message || e})`)
    } finally {
      if (abortRef.current === ctrl) {
        abortRef.current = null
        setLoading(null)
      }
    }
  }, [])

  const cancelLoad = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setLoading(null)
  }

  // 창 어디에나 PDF를 끌어다 놓으면 열기
  useEffect(() => {
    let depth = 0
    const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files')
    const enter = (e) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth++
      setDropping(true)
    }
    const over = (e) => hasFiles(e) && e.preventDefault()
    const leave = (e) => {
      if (!hasFiles(e)) return
      depth = Math.max(0, depth - 1)
      if (!depth) setDropping(false)
    }
    const drop = (e) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth = 0
      setDropping(false)
      openFile(e.dataTransfer.files[0])
    }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragover', over)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragenter', enter)
      window.removeEventListener('dragover', over)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
    }
  }, [openFile])

  const clearLab = () => {
    cancelLoad()
    setLab(null)
    setError('')
    setFocus(null)
  }

  const reset = () => {
    setZoom(1)
    setMarks({})
    clearLab()
    stageRef.current.scrollTo(0, 0)
  }

  // 테마 전환: 버튼 위치에서 원이 퍼지며 바뀜 (지원하지 않는 브라우저는 색만 부드럽게)
  const toggleTheme = (e) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement
    const apply = () => {
      root.dataset.theme = next
      flushSync(() => setTheme(next))
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
    if (!document.startViewTransition) {
      root.classList.add('theme-fade')
      apply()
      setTimeout(() => root.classList.remove('theme-fade'), 450)
      return
    }
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    root.style.setProperty('--vt-x', `${x}px`)
    root.style.setProperty('--vt-y', `${y}px`)
    root.style.setProperty('--vt-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
    document.startViewTransition(apply)
  }

  const hasPanel = Boolean(lab || loading || error)
  const placement = pickPlacement(area.w, area.h)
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
        <div className="actions">
          <button className="open" onClick={() => fileRef.current.click()} title="실습 자료 PDF를 열어 결선 핀을 표시해요">
            <OpenIcon />
            <span>실습 자료 열기</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            hidden
            onChange={(e) => {
              openFile(e.target.files[0])
              e.target.value = ''
            }}
          />
          <button
            className="theme"
            onClick={toggleTheme}
            aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
            title={isDark ? '라이트 모드' : '다크 모드'}
          >
            <span className="theme-icon" key={theme}>
              {isDark ? <SunIcon /> : <MoonIcon />}
            </span>
          </button>
        </div>
      </header>

      <div
        className={`layout${hasPanel ? ` with-${placement}` : ''}`}
        ref={layoutRef}
        style={{ '--side': `${sideWidth(area.w)}px`, '--gap': `${GAP}px` }}
      >
        <LabBar
          lab={lab}
          loading={loading}
          error={error}
          focus={focus}
          onFocus={setFocus}
          onShow={showPin}
          onCancel={cancelLoad}
          onClose={clearLab}
          onDismissError={() => setError('')}
        />

        <div
          className={`stage${zoom > 1 ? ' pannable' : ''}`}
          ref={stageRef}
          onPointerDown={onPointerDown}
          onClickCapture={onClickCapture}
        >
          <BoardMap marks={marks} onPin={cycleMark} size={size} lab={labPins} focus={focus} />
        </div>
      </div>

      {dropping && (
        <div className="dropzone" aria-hidden="true">
          <div>
            <OpenIcon />
            <b>실습 자료 PDF를 놓으세요</b>
            <span>파일은 이 브라우저 안에서만 읽어요</span>
          </div>
        </div>
      )}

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
          <button className="reset" onClick={reset} title="확대 배율, 칠한 색, 불러온 실습 자료를 모두 지워요">
            <ResetIcon />
            초기화
          </button>
        </div>
      </footer>
    </main>
  )
}
