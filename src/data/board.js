// 헤더 배치와 핀 번호 규칙 (보드 실크 표기 기준)
// 모든 헤더는 3줄이며, 번호는 세로 3칸씩 묶어서 매겨진다.
// 위쪽 헤더: 1번 = 오른쪽 끝 아랫줄(칩 쪽), 번호가 왼쪽으로 증가
// 아래쪽 헤더: 1번 = 왼쪽 끝 윗줄(칩 쪽), 번호가 오른쪽으로 증가

export const PITCH = 22.6

export const HEADERS = [
  { id: 'J4', side: 'top', n: 30, x: 394, y: 26 },
  { id: 'J2', side: 'top', n: 24, x: 637, y: 26 },
  { id: 'J3', side: 'top', n: 30, x: 835, y: 26 },
  { id: 'J39', side: 'bot', n: 24, x: 478, y: 500 },
  { id: 'J412', side: 'bot', n: 24, x: 671, y: 500 },
  { id: 'J38', side: 'bot', n: 30, x: 866, y: 500 },
]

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
