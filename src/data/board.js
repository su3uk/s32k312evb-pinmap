// 헤더 배치와 핀 번호 규칙 (보드 실크 표기 기준)
// 모든 헤더는 3줄이며, 번호는 세로 3칸씩 묶어서 매겨진다.
// 위쪽 헤더: 1번 = 오른쪽 끝 아랫줄(칩 쪽), 번호가 왼쪽으로 증가
// 아래쪽 헤더: 1번 = 왼쪽 끝 윗줄(칩 쪽), 번호가 오른쪽으로 증가

export const PITCH = 22.6

export const HEADERS = [
  { id: 'J4', side: 'top', n: 30, x: 402, y: 26, where: '위쪽 왼쪽' },
  { id: 'J?', side: 'top', n: 24, x: 633, y: 26, where: '위쪽 가운데' },
  { id: 'J2', side: 'top', n: 30, x: 828, y: 26, where: '위쪽 오른쪽' },
  { id: 'J39', side: 'bot', n: 24, x: 478, y: 500, where: '아래쪽 왼쪽' },
  { id: 'J412', side: 'bot', n: 24, x: 671, y: 500, where: '아래쪽 가운데' },
  { id: 'J38', side: 'bot', n: 30, x: 866, y: 500, where: '아래쪽 오른쪽' },
]

const ROW_NAME = {
  top: ['칩 쪽(맨 아랫줄)', '가운데 줄', '가장자리 쪽(맨 윗줄)'],
  bot: ['칩 쪽(맨 윗줄)', '가운데 줄', '가장자리 쪽(맨 아랫줄)'],
}

export const WIRE_COLORS = [
  { name: '보라', hex: '#8b4fd8' },
  { name: '초록', hex: '#1faa72' },
  { name: '파랑', hex: '#2f6fe4' },
  { name: '흰색', hex: '#eeeeee', dark: true },
  { name: '검정', hex: '#111111' },
]

export const pinKey = (id, n) => `${id}-${n}`

export function geometry(h, n) {
  const cols = h.n / 3
  const c = Math.ceil(n / 3)
  const r = (n - 1) % 3
  const ci = h.side === 'top' ? cols - c : c - 1
  const ri = h.side === 'top' ? 2 - r : r
  return { c, r, ci, ri, cols }
}

export function pinCenter(h, n) {
  const { ci, ri } = geometry(h, n)
  return [h.x + 3 + (ci + 0.5) * PITCH, h.y + 3 + (ri + 0.5) * PITCH]
}

export function describe(h, n) {
  const { c, r } = geometry(h, n)
  return {
    row: ROW_NAME[h.side][r],
    from: h.side === 'top' ? '오른쪽 끝에서' : '왼쪽 끝에서',
    col: c,
  }
}

// "J412 7", "j4-15", "J39.22", "J? 3", "가운데 5" 등을 해석
export function parseQuery(raw) {
  const s = raw.trim().toUpperCase().replace(/\s+/g, ' ')
  if (!s) return { empty: true }
  const m = s.match(/^(J\s*\d+|J\s*\?|\?|가운데)\s*[-.#:,_ 번]*\s*(\d+)?/)
  if (!m) return { error: 'header' }
  const name = m[1].replace(/\s/g, '')
  const h =
    HEADERS.find((x) => x.id === name) ||
    (['J?', '?', '가운데'].includes(name) ? HEADERS[1] : null)
  if (!h) return { error: 'header' }
  if (!m[2]) return { header: h }
  const n = Number(m[2])
  if (n < 1 || n > h.n) return { error: 'range', header: h }
  return { header: h, n }
}
