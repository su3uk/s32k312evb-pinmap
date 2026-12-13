// 실습 자료(PDF) 글자에서 "J38 17번" 같은 결선 정보를 찾아내는 규칙.
// 모든 처리는 브라우저 안에서 하며, 파일은 어디에도 올라가지 않는다.
import { HEADERS, pinKey } from '../data/board.js'

const HEADER_N = Object.fromEntries(HEADERS.map((h) => [h.id, h.n]))

// 부품(표)마다 다른 색
export const PART_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#14b8a6', '#ef4444', '#84cc16']

// J38 17번 · J38의 17번 · J38 17번 핀 · J38-17 · J38.17 · J38 pin 17
const PIN_RE =
  /J\s?(\d{1,3})\s*(?:(?:의\s*)?(?:핀\s*)?(\d{1,2})\s*번|[-–.:]\s?(\d{1,2})(?!\d)|\s*pin\s*(\d{1,2}))/gi

// 표 머리줄로 보기 어려운 일반 단어
const GENERIC = /^(?:신호|이름|핀|기능|연결|부품|항목|구분|번호|헤더|signal|name|pin|no\.?)$/i

function findPins(text) {
  const out = []
  for (const m of text.matchAll(PIN_RE)) {
    const id = `J${m[1]}`
    const n = Number(m[2] ?? m[3] ?? m[4])
    if (HEADER_N[id] && n >= 1 && n <= HEADER_N[id]) out.push({ id, n, index: m.index, end: m.index + m[0].length })
  }
  return out
}

// 같은 높이의 글자 조각을 한 줄로, 간격이 넓은 곳은 칸으로 나눔
export function groupRows(items) {
  const rows = []
  for (const it of items) {
    if (!it.str || !it.str.trim()) continue
    const x = it.transform[4]
    const y = it.transform[5]
    const h = Math.abs(it.transform[3]) || it.height || 10
    let row = rows.find((r) => Math.abs(r.y - y) < Math.max(2, h * 0.4))
    if (!row) rows.push((row = { y, h, parts: [] }))
    row.parts.push({ x, w: it.width || 0, str: it.str })
  }
  rows.sort((a, b) => b.y - a.y)
  return rows.map((r) => {
    r.parts.sort((a, b) => a.x - b.x)
    const cells = []
    let last = null
    for (const p of r.parts) {
      const gap = last ? p.x - (last.x + last.w) : Infinity
      if (last && gap < r.h * 1.6) {
        const cell = cells[cells.length - 1]
        cell.text += (gap > r.h * 0.15 ? ' ' : '') + p.str
      } else {
        cells.push({ x: p.x, text: p.str })
      }
      last = p
    }
    cells.forEach((c) => (c.text = c.text.replace(/\s+/g, ' ').trim()))
    return { cells, text: cells.map((c) => c.text).join(' | ') }
  })
}

const short = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}…` : s)

// 한 쪽(page)의 줄들에서 결선을 뽑음
export function parsePage(rows, page) {
  const found = []
  let header = null // 가장 가까운 위쪽 표 머리줄
  for (const row of rows) {
    const pins = findPins(row.text)
    if (!pins.length) {
      const first = row.cells[0]?.text
      if (row.cells.length >= 2 && first && !GENERIC.test(first) && first.length <= 24) header = first
      continue
    }
    // 첫 칸이 핀 번호가 아니면 그 칸을 이름표로 사용
    const pinCell = row.cells.findIndex((c) => findPins(c.text).length)
    const label = pinCell > 0 ? row.cells[0].text : ''
    const signal = row.cells
      .slice(1, pinCell > 0 ? pinCell : undefined)
      .map((c) => c.text)
      .join(' ')
    for (const p of pins) {
      found.push({
        key: pinKey(p.id, p.n),
        id: p.id,
        n: p.n,
        label: short(label || row.text.slice(0, p.index).replace(/[|:·\-–\s]+$/, '').trim() || `${p.id}-${p.n}`, 16),
        signal: short(signal, 40),
        part: header || `${page}쪽`,
        page,
      })
    }
  }
  return found
}

// 같은 핀이 여러 번 나오면 처음 것만, 부품마다 색을 붙여서 정리
export function summarize(found) {
  const seen = new Set()
  const parts = []
  for (const f of found) {
    if (seen.has(f.key)) continue
    seen.add(f.key)
    let part = parts.find((p) => p.name === f.part)
    if (!part) {
      part = { name: f.part, color: PART_COLORS[parts.length % PART_COLORS.length], pins: [] }
      parts.push(part)
    }
    part.pins.push({ key: f.key, id: f.id, n: f.n, label: f.label, signal: f.signal, page: f.page })
  }
  return parts
}

// 핀 키 → { 색, 이름표, 부품 } 표
export function pinIndex(parts) {
  const map = {}
  for (const part of parts) for (const p of part.pins) map[p.key] = { ...p, color: part.color, part: part.name }
  return map
}
