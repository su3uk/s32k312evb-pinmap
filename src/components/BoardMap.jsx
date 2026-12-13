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
      <rect x={x - 28} y={y - 26} width="56" height="52" rx="4" fill="#cfd3d6" stroke="#9aa0a5" />
      {[
        [-20, -18],
        [20, -18],
        [-20, 18],
        [20, 18],
      ].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r="3" fill="#8d9297" />
      ))}
      <rect x={x - 15} y={y - 15} width="30" height="30" rx="4" fill="#3a3f44" />
      <circle cx={x} cy={y} r="11" fill="#22262a" stroke="#4b5157" strokeWidth="1.5" />
      {/* 버튼이 보드 가장자리에 붙어 있어 이름은 버튼 위 한 줄로 */}
      <text className="lbl" x={x} y={y - 33} textAnchor="middle" fontSize="12.5">
        {id}
        <tspan className="sm" dx="4" style={{ fontSize: 10 }}>
          {sub}
        </tspan>
      </text>
    </g>
  )
}

// 슬라이드 스위치 (빨간 몸체, 위로 튀어나온 손잡이, 아래 다리 3개)
function SlideSwitch() {
  return (
    <g>
      <rect x="210" y="0" width="22" height="12" rx="2" fill="#121416" stroke="#3b4046" />
      {[3, 6.5].map((dy) => (
        <rect key={dy} x="213" y={dy} width="16" height="1.6" fill="#3b4046" />
      ))}
      {[188, 220, 252].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="60" width="6" height="34" rx="2" fill="#b9bec3" />
          <circle cx={x} cy="96" r="7" fill="#c9cdd1" stroke="#8d9297" />
          <circle cx={x} cy="96" r="2.5" fill="#7d8287" />
        </g>
      ))}
      <rect x="160" y="27" width="120" height="37" rx="4" fill="#d42a3a" stroke="#9e1626" />
      <rect x="160" y="12" width="120" height="15" rx="2" fill="#c9cdd1" stroke="#8d9297" />
      <text x="220" y="22.5" textAnchor="middle" fontSize="7.5" fill="#6b7075" fontWeight="700">
        2A 250V
      </text>
      <rect x="172" y="31" width="96" height="25" rx="3" fill="#a3192a" />
      <rect x="205" y="29" width="32" height="29" rx="3" fill="#ef4a5a" stroke="#b01e2e" />
      {[211, 218, 225, 232].map((x) => (
        <rect key={x} x={x - 1} y="33" width="2" height="21" rx="1" fill="#c42536" />
      ))}
      <text className="sm" x="220" y="122" textAnchor="middle">
        슬라이드 스위치
      </text>
    </g>
  )
}

// J14 12V 전원잭 (검은 몸체, 왼쪽이 플러그 입구)
function PowerJack() {
  return (
    <g>
      <rect x="2" y="150" width="108" height="88" rx="6" fill="#2a2d31" stroke="#50565c" strokeWidth="1.5" />
      <rect x="-4" y="166" width="12" height="56" rx="3" fill="#3a3e43" stroke="#5f656b" />
      <rect x="12" y="158" width="90" height="72" rx="4" fill="#1c1e21" />
      {[168, 220].map((y) => (
        <rect key={y} x="18" y={y - 1} width="78" height="2" rx="1" fill="#33373c" />
      ))}
      <circle cx="56" cy="194" r="22" fill="#111315" stroke="#6a7077" strokeWidth="3" />
      <circle cx="56" cy="194" r="13" fill="#1c1f22" stroke="#3c4146" />
      <circle cx="56" cy="194" r="5" fill="#c9cdd1" />
      {[166, 194, 222].map((y) => (
        <rect key={y} x="106" y={y - 4} width="8" height="8" rx="1" fill="#b9bec3" />
      ))}
      <text className="lbl" x="56" y="256" textAnchor="middle" fontSize="13">
        J14 12V 전원잭
      </text>
    </g>
  )
}

// R293 가변저항 (파란 몸체, 십자 홈이 있는 흰 회전자)
function Potentiometer() {
  const cx = 1175
  const cy = 445
  return (
    <g>
      {[cx - 20, cx, cx + 20].map((x) => (
        <rect key={x} x={x - 3} y="474" width="6" height="8" rx="1" fill="#b9bec3" />
      ))}
      <rect x="1144" y="413" width="62" height="64" rx="6" fill="#2f73d8" stroke="#1d4f9e" strokeWidth="1.5" />
      <rect x="1148" y="417" width="54" height="56" rx="4" fill="none" stroke="#6fa3ee" strokeOpacity="0.55" />
      <circle cx={cx} cy={cy} r="21" fill="#e9eef5" stroke="#9fb4cf" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="15" fill="#d6dee9" />
      <g transform={`rotate(35 ${cx} ${cy})`}>
        <rect x={cx - 12} y={cy - 2.5} width="24" height="5" rx="1.5" fill="#3a3f46" />
        <rect x={cx - 2.5} y={cy - 12} width="5" height="24" rx="1.5" fill="#3a3f46" />
      </g>
      <path d={`M${cx} ${cy - 24} l-4 -6 h8 z`} fill="#e9eef5" />
      <text className="lbl" x={cx} y="500" textAnchor="middle" fontSize="13">
        R293 가변저항
      </text>
      <text className="sm" x={cx} y="514" textAnchor="middle">
        PTA11
      </text>
    </g>
  )
}

// 왼쪽 가장자리 밖으로 튀어나온 4핀 커넥터 (LIN, CAN)
function EdgeConnector({ y, id, sub }) {
  const cy = y + 46
  return (
    <g>
      {[-25.5, -8.5, 8.5, 25.5].map((d) => (
        <rect key={d} x="12" y={cy + d - 2} width="50" height="4" rx="1.5" fill="#c9a24a" />
      ))}
      <rect x="-36" y={y} width="50" height="92" rx="3" fill="#0a0b0c" stroke="#55595e" />
      <rect x="-30" y={y + 8} width="38" height="76" rx="2" fill="#16181b" />
      <text className="lbl" x="72" y={cy - 2} fontSize="14">
        {id}
      </text>
      <text className="sm" x="72" y={cy + 14}>
        {sub}
      </text>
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
      <text className="lbl" x={cx} y={top ? h.y + hh + 17 : h.y - 9} textAnchor="middle" fontSize="17">
        {h.id}
        <tspan className="sm" dx="5">
          {h.n}핀
        </tspan>
        <tspan className="arw" dx="9">
          {top ? '← 1번(오른쪽)부터' : '1번(왼쪽)부터 →'}
        </tspan>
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
      <rect x="604" y="243" width="140" height="140" rx="6" fill="#26292d" stroke="#555" />
      <circle cx="618" cy="257" r="4" fill="#666" />
      <text className="lbl" x="674" y="309" textAnchor="middle" fontSize="20">
        S32K312
      </text>
      <text className="sm" x="674" y="329" textAnchor="middle">
        MCU (U9)
      </text>

      {/* 왼쪽: 스위치, 전원, 커넥터 */}
      <SlideSwitch />
      <PowerJack />
      <EdgeConnector y={274} id="J23" sub="LIN 출력" />
      <EdgeConnector y={380} id="CAN0_OUT" sub="CAN 출력" />

      <rect x="-8" y="507" width="56" height="66" rx="4" fill="#c4c7ca" stroke="#8d9297" />
      <rect x="-8" y="521" width="14" height="38" rx="2" fill="#4a4f55" />
      <rect x="10" y="516" width="30" height="48" rx="2" fill="#d4d7da" />
      <text className="lbl" x="14" y="600" fontSize="12.5">
        OpenSDA USB
      </text>
      <text className="sm" x="14" y="614">
        디버그·전원·시리얼
      </text>

      <rect x="113" y="503" width="85" height="82" rx="4" fill="#202326" stroke="#3a3f44" />
      <circle cx="122" cy="512" r="3" fill="#555" />
      <text className="lbl" x="155" y="549" textAnchor="middle" fontSize="14">
        K26
      </text>
      <text className="sm" x="155" y="601" textAnchor="middle">
        OpenSDA 칩
      </text>

      <rect x="241" y="368" width="60" height="60" rx="4" fill="#202326" stroke="#3a3f44" />
      <text className="lbl" x="271" y="403" textAnchor="middle" fontSize="13">
        FS26
      </text>
      <text className="sm" x="271" y="444" textAnchor="middle">
        전원 SBC
      </text>

      {/* 점퍼 */}
      <Jumper id="J5" x={306} y={58} pins={3} dir="v" sub="VDBG_MODE" lx={306} ly={126} />
      <Jumper id="J1" x={338} y={30} pins={2} dir="h" lx={372} ly={35} anchor="start" />
      <Jumper id="J9" x={563} y={130} pins={2} dir="v" lx={550} ly={146} anchor="end" />
      <Jumper id="J8" x={594} y={147} pins={3} dir="h" lx={613} ly={178} />
      <Jumper id="J10" x={792} y={145} pins={2} dir="h" lx={801} ly={176} />
      <Jumper id="J15" x={806} y={199} pins={2} dir="h" lx={846} ly={204} anchor="start" />
      <Jumper id="J18" x={809} y={231} pins={3} dir="v" lx={796} ly={256} anchor="end" />
      <Jumper id="J19" x={833} y={231} pins={3} dir="v" lx={846} ly={256} anchor="start" />
      <Jumper id="J22" x={399} y={306} pins={3} dir="h" sub="P5V0" lx={386} ly={304} anchor="end" />
      <Jumper id="J26" x={425} y={330} pins={3} dir="v" sub="P3V3" lx={412} ly={348} anchor="end" />
      <Jumper id="J31" x={777} y={410} pins={3} dir="h" lx={796} ly={440} />

      {/* JTAG J12 (2x5, 1.27mm 간격) */}
      <rect x="962" y="194" width="32" height="58" rx="3" fill="#0a0b0c" stroke="#555" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={i}
          x={972.5 + (i % 2) * 11.3 - 3}
          y={200.5 + Math.floor(i / 2) * 11.3 - 3}
          width="6"
          height="6"
          fill="#c9a24a"
        />
      ))}
      <text className="sm" x="956" y="204" textAnchor="end">
        1
      </text>
      <text className="sm" x="1000" y="204">
        2
      </text>
      <text className="sm" x="956" y="250" textAnchor="end">
        9
      </text>
      <text className="sm" x="1000" y="250">
        10
      </text>
      <text className="lbl" x="978" y="272" textAnchor="middle" fontSize="13">
        J12
      </text>
      <text className="sm" x="978" y="286" textAnchor="middle">
        JTAG 10핀
      </text>

      {/* 터치패드, 가변저항 */}
      <rect x="1076" y="100" width="132" height="141" rx="4" fill="#e1bd57" />
      <text className="lbl pad" x="1142" y="168" textAnchor="middle" fontSize="14">
        터치패드 A
      </text>
      <text className="sm pad" x="1142" y="186" textAnchor="middle">
        SW2
      </text>
      <rect x="1076" y="250" width="132" height="141" rx="4" fill="#e1bd57" />
      <text className="lbl pad" x="1142" y="318" textAnchor="middle" fontSize="14">
        터치패드 B
      </text>
      <text className="sm pad" x="1142" y="336" textAnchor="middle">
        SW3
      </text>
      <Potentiometer />

      {/* LED, 버튼 */}
      <rect x="575" y="586" width="42" height="42" rx="4" fill="#202326" stroke="#3a3f44" />
      <circle cx="596" cy="607" r="15" fill="#f0f0f0" />
      <circle cx="591" cy="602" r="5" fill="#fff" />
      <text className="lbl" x="566" y="603" textAnchor="end" fontSize="13">
        D13 RGB LED
      </text>
      <text className="sm" x="566" y="618" textAnchor="end">
        PTA29·30·31
      </text>
      <Button x={854} y={622} id="SW4" sub="리셋" />
      <Button x={944} y={622} id="SW5" sub="사용자 버튼" />
      <Button x={1034} y={622} id="SW6" sub="사용자 버튼" />

      <text className="sm" x="680" y="653" textAnchor="middle">
        ↓ 보드 아래쪽 가장자리 (버튼 쪽)
      </text>
    </svg>
  )
}
