import { useEffect, useState } from 'react'
import { content, initialCafes } from './content'
import './App.css'

function App() {
  const [filter, setFilter] = useState('전체')
  const [role, setRole] = useState('visitor')
  const [selectedCafeId, setSelectedCafeId] = useState(initialCafes[0].id)
  const [selectedTableId, setSelectedTableId] = useState(initialCafes[0].tables[0].id)
  const [now, setNow] = useState(() => Date.now())
  const [cafes, setCafes] = useState(() =>
    initialCafes.map((cafe) => ({
      ...cafe,
      tables: cafe.tables.map((table) => ({
        ...table,
        status: 'empty',
        source: '데모 초기 상태',
        checkedAt: null,
      })),
    })),
  )

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  const selectedCafe = cafes.find((cafe) => cafe.id === selectedCafeId)
  const selectedTable = selectedCafe?.tables.find((table) => table.id === selectedTableId)

  const elapsed = (checkedAt) => {
    if (!checkedAt) return '시작 시'
    const minutes = Math.max(0, Math.floor((now - checkedAt) / 60000))
    if (minutes === 0) return '방금'
    return `${minutes}분 전`
  }
  const isStale = (checkedAt) => Boolean(checkedAt && now - checkedAt >= 30 * 60000)

  const cafeSeatCount = (cafe) =>
    cafe.tables
      .filter((table) => table.status === 'empty')
      .reduce((sum, table) => sum + table.capacity, 0)

  const availableTableText = (cafe) => {
    const counts = {}
    cafe.tables.filter((table) => table.status === 'empty').forEach((table) => {
      counts[table.capacity] = (counts[table.capacity] || 0) + 1
    })
    const parts = []
    if (counts[1]) parts.push(`1인 테이블 ${counts[1]}개`)
    if (counts[2]) parts.push(`2인 테이블 ${counts[2]}개`)
    if (counts[4]) parts.push(`4인 테이블 ${counts[4]}개`)
    return parts.length ? parts.join(' · ') : '이용 가능한 테이블 없음'
  }

  const matchesFilter = (cafe) => {
    const emptyTables = cafe.tables.filter((table) => table.status === 'empty')
    if (filter === '전체') return emptyTables.length > 0
    const requested = Number(filter[0])
    return emptyTables.some((table) => table.capacity >= requested)
  }
  const filteredCafes = cafes.filter(matchesFilter)

  const recentInfo = (cafe) => {
    const checked = cafe.tables
      .filter((table) => table.checkedAt)
      .sort((a, b) => b.checkedAt - a.checkedAt)
    if (!checked.length) return '데모 초기 상태 · 시작 시'
    const latest = checked[0]
    return `${latest.source} · ${elapsed(latest.checkedAt)}`
  }
  const cafeHasStaleInfo = (cafe) => cafe.tables.some((table) => isStale(table.checkedAt))

  const updateTable = (status, source) => {
    const timestamp = Date.now()
    setNow(timestamp)
    setCafes((current) =>
      current.map((cafe) =>
        cafe.id !== selectedCafeId
          ? cafe
          : {
              ...cafe,
              tables: cafe.tables.map((table) =>
                table.id === selectedTableId
                  ? { ...table, status, source, checkedAt: timestamp }
                  : table,
              ),
            },
      ),
    )
  }

  const chooseCafe = (cafeId) => {
    setSelectedCafeId(cafeId)
    const cafe = cafes.find((item) => item.id === cafeId)
    setSelectedTableId(cafe.tables[0].id)
  }

  const setVisitorEmpty = (action) => {
    if (action === 'observed' && selectedTable?.status === 'occupied') return
    updateTable('empty', '방문자 제보')
  }

  const ageSelectedTable = (minutes) => {
    setCafes((current) =>
      current.map((cafe) =>
        cafe.id !== selectedCafeId
          ? cafe
          : {
              ...cafe,
              tables: cafe.tables.map((table) =>
                table.id === selectedTableId
                  ? { ...table, checkedAt: minutes ? Date.now() - minutes * 60000 : Date.now() }
                  : table,
              ),
            },
      ),
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="지금몇석 홈">{content.brand}</a>
        <nav aria-label="섹션 이동">
          {content.nav.map((item) => (
            <a key={item.id} href={`#${item.id}`}>{item.label}</a>
          ))}
        </nav>
      </header>

      <main>
        <section className="hero-section" id="top">
          <div className="hero-copy">
            <p className="eyebrow">공강과 시험 기간을 위한 빈자리 확인</p>
            <h1>{content.hero.title}</h1>
            <p className="hero-description">{content.hero.description}</p>
            <button
              className="primary-button"
              type="button"
              onClick={() => document.querySelector('#seat-demo')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {content.hero.button}
            </button>
          </div>
          <div className="hero-visual" aria-label="카페 좌석 현황 예시">
            <div className="visual-status">
              <span>캠퍼스커피</span>
              <strong>빈자리 6석</strong>
            </div>
            <div className="table-grid" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((seat) => <span key={seat}>빈자리</span>)}
            </div>
          </div>
        </section>

        <section className="section demo-section" id="seat-demo">
          <div className="section-heading">
            <p className="section-kicker">예시 매장 · 좌석 현황 데모</p>
            <h2>{content.demo.title}</h2>
            <p>{content.demo.description}</p>
          </div>
          <div className="filter-row" role="group" aria-label="인원 필터">
            {['전체', '1명', '2명', '4명'].map((option) => (
              <button
                key={option}
                type="button"
                className={filter === option ? 'filter-button active' : 'filter-button'}
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="result-meta">
            <strong>{filteredCafes.length}곳</strong>
            <span>{filter} 기준 검색 결과</span>
          </div>
          {filteredCafes.length ? (
            <div className="cafe-grid">
              {filteredCafes.map((cafe) => {
                const seatCount = cafeSeatCount(cafe)
                const stale = cafeHasStaleInfo(cafe)
                return (
                  <article className="cafe-card" key={cafe.id}>
                    <div className="cafe-card-head">
                      <div>
                        <p className="demo-label">예시 매장 · 좌석 현황 데모</p>
                        <h3>{cafe.name}</h3>
                      </div>
                      <span className={stale ? 'status-badge stale' : 'status-badge'}>
                        {seatCount === 0 ? '확인된 빈자리 없음' : `${seatCount}석`}
                      </span>
                    </div>
                    <p className="seat-count">최근 확인된 빈자리 <strong>{seatCount}석</strong></p>
                    <p className="available-tables">
                      <span>이용 가능한 테이블</span>
                      {availableTableText(cafe)}
                    </p>
                    <p className="recent-info">{recentInfo(cafe)}</p>
                    {stale && <p className="stale-notice">현재 상태 확인 필요</p>}
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-result" role="status">
              선택한 인원이 함께 앉을 수 있는 빈 테이블이 있는 카페가 없어요. 다른 인원으로 확인해 보세요.
            </div>
          )}
        </section>

        <section className="section update-section" id="how-to-use">
          <div className="section-heading">
            <h2>{content.update.title}</h2>
            <p>{content.update.description}</p>
          </div>
          <div className="role-row" role="group" aria-label="체험 역할">
            {[
              ['visitor', '손님으로 체험'],
              ['staff', '직원으로 체험'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={role === value ? 'role-button active' : 'role-button'}
                aria-pressed={role === value}
                onClick={() => setRole(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="update-panel">
            <div className="select-grid">
              <label>
                매장
                <select value={selectedCafeId} onChange={(event) => chooseCafe(event.target.value)}>
                  {cafes.map((cafe) => <option key={cafe.id} value={cafe.id}>{cafe.name}</option>)}
                </select>
              </label>
              <label>
                테이블
                <select value={selectedTableId} onChange={(event) => setSelectedTableId(event.target.value)}>
                  {selectedCafe?.tables.map((table) => (
                    <option key={table.id} value={table.id}>{table.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {selectedTable && (
              <div className="selected-table">
                <span className={selectedTable.status === 'empty' ? 'table-dot empty' : 'table-dot occupied'} />
                <div>
                  <strong>{selectedTable.label}</strong>
                  <p>{selectedTable.status === 'empty' ? '비어 있어요' : '사용 중이에요'}</p>
                </div>
                {selectedTable.checkedAt && (
                  <small>{selectedTable.source} · {elapsed(selectedTable.checkedAt)}</small>
                )}
                {isStale(selectedTable.checkedAt) && <b>현재 상태 확인 필요</b>}
              </div>
            )}

            {role === 'visitor' ? (
              <div className="action-block">
                <div className="action-buttons">
                  <button
                    type="button"
                    onClick={() => setVisitorEmpty('observed')}
                    disabled={selectedTable?.status === 'occupied'}
                  >
                    지금 본 빈자리 제보
                  </button>
                  <button type="button" onClick={() => setVisitorEmpty('left')}>
                    방금 비웠어요
                  </button>
                </div>
                <p className="action-note">
                  직접 확인한 빈자리만 제보해 주세요. 방금 비운 테이블을 제보할 때는 다른 손님이 계속 앉아 있지 않은지 확인해 주세요.
                </p>
              </div>
            ) : (
              <div className="action-block">
                <div className="action-buttons">
                  <button type="button" onClick={() => updateTable('empty', '직원 확인')}>비어 있음</button>
                  <button type="button" onClick={() => updateTable('occupied', '직원 확인')}>사용 중</button>
                </div>
                <p className="action-note">매장에서 확인한 테이블 상태를 선택해 주세요.</p>
              </div>
            )}

            <div className="time-test">
              <span>시간 테스트</span>
              <button type="button" onClick={() => ageSelectedTable(0)}>방금으로 갱신</button>
              <button type="button" onClick={() => ageSelectedTable(31)}>31분 전으로 조정</button>
            </div>
          </div>
        </section>

        <section className="section guide-section">
          <div className="section-heading"><h2>{content.guide.title}</h2></div>
          <div className="guide-grid">
            <article>
              <span>01</span>
              <p>빈자리 수와 함께 앉을 수 있는 테이블은 달라요. 빈자리 수가 네 석이어도 네 명이 한 테이블에 앉을 수 있다는 뜻은 아니에요.</p>
            </article>
            <article>
              <span>02</span>
              <h3>확인된 빈자리 없음</h3>
              <p>최근 확인된 모든 테이블이 사용 중일 때 표시합니다. 이때 빈자리 수는 0석입니다.</p>
            </article>
            <article>
              <span>03</span>
              <h3>아직 제보 없음</h3>
              <p>아직 확인된 상태가 없을 때 표시합니다. 제보가 없다는 이유만으로 만석이라고 표시하지 않습니다.</p>
            </article>
          </div>
          <p className="disclaimer">
            좌석 정보는 제보 또는 직원 확인 시점의 상태이며, 도착했을 때의 자리나 실제 좌석 확보를 보장하지 않아요.
          </p>
        </section>
      </main>

      <footer>
        <strong>{content.brand}</strong>
        <span>·</span>
        <span>{content.footer}</span>
      </footer>
    </div>
  )
}

export default App
