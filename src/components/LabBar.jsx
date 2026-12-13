// 불러온 실습 자료의 결선 목록 (부품별 색 + 핀 칩)
export default function LabBar({ lab, loading, error, focus, onFocus, onShow, onCancel, onClose, onDismissError }) {
  if (loading) {
    const pct = loading.total ? Math.round((loading.done / loading.total) * 100) : 0
    return (
      <section className="labbar busy" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <span className="file">{loading.name}</span>
        <span className="muted">{loading.total ? `${loading.done} / ${loading.total}쪽 읽는 중` : 'PDF 여는 중'}</span>
        <span className="bar" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </span>
        <button className="x" onClick={onCancel} aria-label="읽기 취소" title="취소">
          ✕
        </button>
      </section>
    )
  }

  if (error) {
    return (
      <section className="labbar warn" role="alert">
        <span className="file">{error}</span>
        <button className="x" onClick={onDismissError} aria-label="닫기" title="닫기">
          ✕
        </button>
      </section>
    )
  }

  if (!lab) return null

  const count = lab.parts.reduce((s, p) => s + p.pins.length, 0)
  return (
    <section className="labbar" aria-label="실습 자료 결선">
      <div className="labhead">
        <span className="file" title={lab.name}>
          {lab.name}
        </span>
        <span className="muted">
          {lab.pages}쪽 중 핀 {count}개
        </span>
      </div>
      <div className="parts" onMouseLeave={() => onFocus(null)}>
        {lab.parts.map((part) => (
          <div className="part" key={part.name} style={{ '--c': part.color }}>
            <span className="pname">
              <i aria-hidden="true" />
              {part.name}
            </span>
            {part.pins.map((p) => (
              <button
                key={p.key}
                className={`chip${focus === p.key ? ' on' : ''}`}
                onMouseEnter={() => onFocus(p.key)}
                onFocus={() => onFocus(p.key)}
                onClick={() => onShow(p)}
                title={`${p.signal ? `${p.signal} · ` : ''}${p.page}쪽 — 눌러서 지도에서 보기`}
              >
                <b>{p.label}</b>
                <span>
                  {p.id}-{p.n}
                </span>
                {p.signal && p.signal !== p.label && <small>{p.signal}</small>}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="hint">항목을 누르면 지도에서 그 핀으로 확대해요.</p>
      <button className="x" onClick={onClose} aria-label="실습 자료 닫기" title="실습 자료 닫기">
        ✕
      </button>
    </section>
  )
}
