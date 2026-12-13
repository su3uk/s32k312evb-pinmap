// 스위치 효과음: 파일 없이 Web Audio로 짧게 합성
let ctx = null

function audio() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx ??= new AC()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

// 점점 줄어드는 잡음을 대역 필터로 걸러 '딸깍' 소리를 만듦
function burst(c, { freq, q = 1.5, dur = 0.03, gain = 0.4, delay = 0 }) {
  const t = c.currentTime + delay
  const len = Math.max(1, Math.ceil(c.sampleRate * dur))
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = q
  const g = c.createGain()
  g.gain.value = gain
  src.connect(f).connect(g).connect(c.destination)
  src.start(t)
}

// 짧은 저음 '툭'
function thump(c, { freq, dur = 0.05, gain = 0.2, delay = 0 }) {
  const t = c.currentTime + delay
  const o = c.createOscillator()
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.01)
}

function play(fn) {
  try {
    const c = audio()
    if (c) fn(c)
  } catch {
    /* 소리를 못 내는 환경이면 조용히 넘어감 */
  }
}

export const sound = {
  // 택트 스위치를 누를 때
  press: () =>
    play((c) => {
      burst(c, { freq: 3200, q: 2, dur: 0.022, gain: 0.55 })
      thump(c, { freq: 900, dur: 0.02, gain: 0.06 })
    }),
  // 손을 뗄 때 (조금 더 가볍게)
  release: () => play((c) => burst(c, { freq: 2300, q: 2, dur: 0.018, gain: 0.3 })),
  // 슬라이드 스위치가 끝에 '탁' 걸릴 때
  snap: () =>
    play((c) => {
      burst(c, { freq: 1500, q: 1.2, dur: 0.04, gain: 0.7 })
      thump(c, { freq: 170, dur: 0.06, gain: 0.25 })
      burst(c, { freq: 4200, q: 3, dur: 0.014, gain: 0.25, delay: 0.012 })
    }),
}
