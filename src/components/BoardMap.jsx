import { HEADERS, PITCH, WIRE_COLORS, pinCenter, pinKey } from '../data/board.js'

function Jumper({ id, x, y, pins, dir, sub, lx, ly, anchor = 'middle' }) {
  const d = 19
  const horiz = dir === 'h'
  return (
    <g>
      {Array.from({ length: pins }, (_, i) => (
        <rect key={i} x={(horiz ? x + i * d : x) - 7} y={(horiz ? y : y + i * d) - 7} width="14" height="14" rx="2" fill="#c9a24a" />
      ))}
      <rect
        x={x - 9}
        y={y - 9}
        width={horiz ? d + 18 : 18}
        height={horiz ? 18 : d + 18}
        rx="3"
        fill="#222"
        stroke="#666"
      />
      <text className="lbl" x={lx} y={ly} textAnchor={anchor} fontSize="13">{id}</text>
      {sub && <text className="sm" x={lx} y={ly + 14} textAnchor={anchor}>{sub}</text>}
    </g>
  )
}

function Button({ x, y, id, sub }) {
  return (
    <g>
      <rect x={x - 24} y={y - 22} width="48" height="44" rx="4" fill="#cfd3d6" />
      <circle cx={x} cy={y} r="13" fill="#2b2f33" />
      <text className="lbl" x={x} y={y + 40} textAnchor="middle" fontSize="13">{id}</text>
      <text className="sm" x={x} y={y + 54} textAnchor="middle">{sub}</text>
    </g>
  )
}

// 밝은 색 위에는 어두운 글자
function inkFor(hex) {
  const v = parseInt(hex.slice(1), 16)
  const lum = 0.2126 * (v >> 16) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255)
  return lum > 150 ? '#111' : '#fff'
}

function PinLabel({ x, y, text, fill }) {
  const t = text.length > 6 ? `${text.slice(0, 5)}…` : text
  const fit = t.length > 3 ? { textLength: 17, lengthAdjust: 'spacingAndGlyphs' } : {}
  return (
    <text className="plabel" x={x} y={y} style={{ fill }} {...fit}>
      {t}
    </text>
  )
}

function Header({ h, marks, onPin, lab, focus }) {
  const cols = h.n / 3
  const w = cols * PITCH + 6
  const hh = 3 * PITCH + 6
  const top = h.side === 'top'
  const cx = h.x + w / 2

  return (
    <g className="hdr">
      <rect className="body" x={h.x} y={h.y} width={w} height={hh} rx="4" fill="#0a0b0c" stroke="#55595e" />
      {Array.from({ length: h.n }, (_, i) => {
        const n = i + 1
        const [px, py] = pinCenter(h, n)
        const k = pinKey(h.id, n)
        const color = WIRE_COLORS[marks[k]] ?? null
        const l = lab?.[k]
        const fill = color?.hex ?? l?.color
        const ink = color ? (color.dark ? '#111' : '#fff') : l ? inkFor(l.color) : undefined
        return (
          <g
            key={k}
            className={`pin${n === 1 ? ' p1' : ''}${l ? ' lab' : ''}${focus === k ? ' focus' : ''}`}
            onClick={() => onPin(k)}
          >
            {l && <title>{`${h.id} ${n}번 · ${l.label}${l.signal ? ` (${l.signal})` : ''} · ${l.part}`}</title>}
            {l && <rect className="ring" x={px - 13} y={py - 13} width="26" height="26" rx="5" style={{ stroke: l.color }} />}
            <rect className="s" x={px - 9.5} y={py - 9.5} width="19" height="19" rx="3" style={fill ? { fill } : undefined} />
            {l ? <PinLabel x={px} y={py} text={l.label} fill={ink} /> : <text x={px} y={py} style={ink ? { fill: ink } : undefined}>{n}</text>}
          </g>
        )
      })}
      <text className="lbl" x={cx} y={top ? h.y + hh + 20 : h.y - 12} textAnchor="middle" fontSize="18">
        {h.id}
        <tspan className="sm" dx="6">{h.n}핀</tspan>
      </text>
      <text className="arw" x={cx} y={top ? h.y + hh + 38 : h.y - 30} textAnchor="middle">
        {top ? '← 1번(오른쪽)부터 왼쪽으로' : '1번(왼쪽)부터 오른쪽으로 →'}
      </text>
    </g>
  )
}

export default function BoardMap({ marks, onPin, size, lab, focus }) {
  return (
    <svg
      className="board"
      viewBox="-40 0 1320 670"
      role="img"
      aria-label="S32K312EVB-Q172 보드 윗면 지도"
      style={size ? { width: size.w, height: size.h } : undefined}
    >
      <rect x="8" y="10" width="1224" height="652" rx="34" fill="#17191c" stroke="#3a3f44" strokeWidth="2" />

      {HEADERS.map((h) => (
        <Header key={h.id} h={h} marks={marks} onPin={onPin} lab={lab} focus={focus} />
      ))}

      {/* MCU */}
      <rect x="606" y="226" width="140" height="140" rx="6" fill="#26292d" stroke="#555" />
      <circle cx="620" cy="240" r="4" fill="#666" />
      <text className="lbl" x="676" y="290" textAnchor="middle" fontSize="20">S32K312</text>
      <text className="sm" x="676" y="310" textAnchor="middle">MCU (U9)</text>

      {/* 왼쪽: 스위치, 전원, 커넥터 */}
      <rect x="190" y="42" width="96" height="40" rx="4" fill="#d6283a" />
      <rect x="214" y="50" width="22" height="24" fill="#ff8a95" />
      <text className="sm" x="238" y="98" textAnchor="middle">슬라이드 스위치</text>

      <rect x="10" y="150" width="104" height="86" rx="6" fill="#b9bcbf" />
      <circle cx="62" cy="193" r="20" fill="#2a2d30" />
      <text className="lbl" x="62" y="256" textAnchor="middle" fontSize="13">J14 12V 전원잭</text>

      <rect x="0" y="272" width="96" height="84" rx="4" fill="#0a0b0c" stroke="#555" />
      <text className="lbl" x="104" y="302" fontSize="14">J23</text>
      <text className="sm" x="104" y="318">LIN 출력</text>

      <rect x="0" y="382" width="96" height="84" rx="4" fill="#0a0b0c" stroke="#555" />
      <text className="lbl" x="104" y="414" fontSize="14">CAN0_OUT</text>
      <text className="sm" x="104" y="430">CAN 출력</text>

      <rect x="14" y="494" width="56" height="58" rx="5" fill="#c4c7ca" />
      <rect x="22" y="512" width="40" height="22" rx="4" fill="#555" />
      <text className="lbl" x="42" y="572" textAnchor="middle" fontSize="13">OpenSDA USB</text>
      <text className="sm" x="42" y="586" textAnchor="middle">디버그·전원·시리얼</text>

      <rect x="146" y="488" width="72" height="72" rx="4" fill="#202326" />
      <text className="lbl" x="182" y="528" textAnchor="middle" fontSize="14">K26</text>
      <text className="sm" x="182" y="575" textAnchor="middle">OpenSDA 칩</text>

      <rect x="270" y="356" width="70" height="60" rx="4" fill="#202326" />
      <text className="lbl" x="305" y="390" textAnchor="middle" fontSize="13">FS26</text>
      <text className="sm" x="305" y="432" textAnchor="middle">전원 SBC</text>

      {/* 점퍼 */}
      <Jumper id="J5" x={300} y={108} pins={3} dir="v" sub="VDBG_MODE" lx={300} ly={178} />
      <Jumper id="J1" x={336} y={52} pins={2} dir="h" lx={366} ly={82} anchor="start" />
      <Jumper id="J9" x={568} y={146} pins={2} dir="v" lx={590} ly={180} anchor="start" />
      <Jumper id="J8" x={612} y={160} pins={3} dir="h" lx={650} ly={192} />
      <Jumper id="J10" x={798} y={160} pins={2} dir="h" lx={808} ly={192} />
      <Jumper id="J15" x={840} y={206} pins={2} dir="h" lx={850} ly={238} />
      <Jumper id="J18" x={806} y={262} pins={3} dir="v" lx={806} ly={330} />
      <Jumper id="J19" x={846} y={262} pins={3} dir="v" lx={846} ly={330} />
      <Jumper id="J22" x={420} y={300} pins={3} dir="h" sub="P5V0" lx={440} ly={286} />
      <Jumper id="J26" x={420} y={352} pins={3} dir="h" sub="P3V3" lx={440} ly={384} />
      <Jumper id="J31" x={790} y={418} pins={3} dir="h" lx={810} ly={450} />

      {/* JTAG J12 (2x5) */}
      <rect x="958" y="188" width="44" height="92" rx="3" fill="#0a0b0c" stroke="#555" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={966 + (i % 2) * 17} y={196 + Math.floor(i / 2) * 17} width="11" height="11" fill="#c9a24a" />
      ))}
      <text className="lbl" x="980" y="298" textAnchor="middle" fontSize="13">J12</text>
      <text className="sm" x="980" y="312" textAnchor="middle">JTAG 10핀</text>
      <text className="sm" x="950" y="204" textAnchor="end">1</text>
      <text className="sm" x="1010" y="204">2</text>
      <text className="sm" x="950" y="276" textAnchor="end">9</text>
      <text className="sm" x="1010" y="276">10</text>

      {/* 터치패드, 가변저항 */}
      <rect x="1074" y="108" width="122" height="128" rx="4" fill="#e1bd57" />
      <text className="lbl pad" x="1135" y="178" textAnchor="middle" fontSize="14">터치패드 A</text>
      <text className="sm pad" x="1135" y="196" textAnchor="middle">SW2</text>
      <rect x="1074" y="246" width="122" height="128" rx="4" fill="#e1bd57" />
      <text className="lbl pad" x="1135" y="316" textAnchor="middle" fontSize="14">터치패드 B</text>
      <text className="sm pad" x="1135" y="334" textAnchor="middle">SW3</text>

      <rect x="1120" y="400" width="48" height="48" rx="4" fill="#2f73d8" />
      <circle cx="1144" cy="424" r="14" fill="#e8eef7" />
      <rect x="1138" y="414" width="12" height="20" fill="#2a2d30" />
      <text className="lbl" x="1144" y="470" textAnchor="middle" fontSize="13">R293 가변저항</text>
      <text className="sm" x="1144" y="484" textAnchor="middle">PTA11</text>

      {/* LED, 버튼 */}
      <rect x="588" y="588" width="40" height="40" rx="4" fill="#202326" />
      <circle cx="608" cy="608" r="12" fill="#f0f0f0" />
      <text className="lbl" x="560" y="604" textAnchor="end" fontSize="13">D13 RGB LED</text>
      <text className="sm" x="560" y="619" textAnchor="end">PTA29·30·31</text>
      <Button x={796} y={604} id="SW4" sub="리셋" />
      <Button x={908} y={604} id="SW5" sub="사용자 버튼" />
      <Button x={1024} y={604} id="SW6" sub="사용자 버튼" />

      <text className="sm" x="620" y="660" textAnchor="middle" fontSize="12">↓ 보드 아래쪽 가장자리 (버튼 쪽)</text>
    </svg>
  )
}
