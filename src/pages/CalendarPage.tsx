import { Fragment, useMemo, useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ListFilter, X } from 'lucide-react'
import heroEarthImg from '../assets/hero-earth.jpg'
import { EARNINGS_CALENDAR, FEATURED_IPOS } from '../data/marketData'
import './morePages.css'
import {
  CAL_CATEGORIES,
  CAL_DAYS,
  CAL_DIVIDENDS,
  CAL_EVENTS,
  CAL_FAQ,
  CAL_TIMEZONES,
  type CalCategory,
} from '../data/extraPagesData'

const CAL_TABS = [
  { id: 'economic', label: 'Economic' },
  { id: 'earnings', label: 'Earnings' },
  { id: 'dividends', label: 'Dividends' },
  { id: 'ipos', label: 'IPOs' },
] as const

type CalTab = (typeof CAL_TABS)[number]['id']

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEK_START = Date.UTC(2026, 11, 21)
const DAY_MS = 86_400_000

function formatDayUTC(ms: number, withYear: boolean) {
  const d = new Date(ms)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}${withYear ? `, ${d.getUTCFullYear()}` : ''}`
}

function weekLabel(offset: number) {
  const start = WEEK_START + offset * 7 * DAY_MS
  const end = start + 6 * DAY_MS
  const crossYear = new Date(start).getUTCFullYear() !== new Date(end).getUTCFullYear()
  return `${formatDayUTC(start, crossYear)} — ${formatDayUTC(end, true)}`
}

function shiftTime(time: string, addHours: number) {
  const [h, m] = time.split(':').map(Number)
  const total = (((h + addHours) % 24) + 24) % 24
  return `${String(total).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function CalendarPage() {
  const [tab, setTab] = useState<CalTab>('economic')
  const [weekOffset, setWeekOffset] = useState(0)
  const [majorOnly, setMajorOnly] = useState(true)
  const [category, setCategory] = useState<CalCategory>('all')
  const [tz, setTz] = useState('UTC')
  const tzShift = CAL_TIMEZONES.find((z) => z.id === tz)?.shift ?? 0

  const filtered = useMemo(
    () =>
      CAL_EVENTS.filter(
        (ev) => (!majorOnly || ev.major) && (category === 'all' || ev.category === category)
      ),
    [majorOnly, category]
  )

  const eventsByDay = useMemo(() => {
    const map: Record<string, typeof CAL_EVENTS> = {}
    for (const day of CAL_DAYS) map[day.key] = []
    if (weekOffset === 0) {
      for (const ev of filtered) map[ev.day]?.push(ev)
    }
    return map
  }, [filtered, weekOffset])

  return (
    <main id="main-content" className="cal-page lp-page" style={{ paddingTop: 0 }}>
      <section className="lp-hero lp-hero--compact">
        <img src={heroEarthImg} alt="" className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-hero-atmosphere" aria-hidden="true" />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-eyebrow">
            <CalendarDays size={13} aria-hidden="true" />
            <span>Global events schedule</span>
          </div>
          <h1>Calendars.</h1>
          <p className="lp-hero-sub">Track central bank decisions, corporate earnings, ex-dividend dates, and upcoming IPOs.</p>
          <div className="tv-pill-tabs" role="tablist" aria-label="Calendar type" style={{ justifyContent: 'center', marginTop: 26, marginBottom: 0 }}>
            {CAL_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={tab === t.id ? 'is-active' : ''}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="tv-container cal-container" style={{ paddingTop: 38 }}>

        {tab === 'economic' && (
          <>
            <div className="cal-toolbar">
              <button
                type="button"
                className="cal-today"
                onClick={() => {
                  setWeekOffset(0)
                }}
              >
                Today
              </button>
              <button type="button" className="cal-icon-btn" aria-label="Pick a date" title="Pick a date">
                <CalendarDays size={16} aria-hidden="true" />
              </button>
              <div className="cal-week-nav">
                <button type="button" onClick={() => setWeekOffset((v) => v - 1)} aria-label="Previous week">
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                <h2>{weekLabel(weekOffset)}</h2>
                <button type="button" onClick={() => setWeekOffset((v) => v + 1)} aria-label="Next week">
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </div>

              <div className="cal-toolbar-right">
                {majorOnly ? (
                  <button type="button" className="cal-filter-chip" onClick={() => setMajorOnly(false)}>
                    <span className="cal-filter-globe" aria-hidden="true">20</span>
                    Top 20 Economies
                    <X size={13} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" className="cal-filter-add" onClick={() => setMajorOnly(true)}>
                    + Top 20 Economies
                  </button>
                )}
                <span className="cal-chart-toggle" aria-hidden="true">
                  <ListFilter size={16} />
                </span>
                <label className="cal-select">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CalCategory)}
                    aria-label="Event category"
                  >
                    {CAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </label>
                <label className="cal-select">
                  <select value={tz} onChange={(e) => setTz(e.target.value)} aria-label="Time zone">
                    {CAL_TIMEZONES.map((z) => (
                      <option key={z.id} value={z.id}>{z.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </label>
              </div>
            </div>

            <div className="cal-table" role="table" aria-label="Economic calendar events">
              {CAL_DAYS.map((day) => {
                const rows = eventsByDay[day.key] ?? []
                return (
                  <Fragment key={day.key}>
                    <div className="cal-day" role="row">
                      <span>{weekOffset === 0 ? day.label : formatDayUTC(WEEK_START + weekOffset * 7 * DAY_MS + CAL_DAYS.indexOf(day) * DAY_MS, false)}</span>
                      <i>Actual</i>
                      <i>Forecast</i>
                      <i>Prior</i>
                    </div>
                    {rows.length === 0 ? (
                      <div className="cal-noevents">{weekOffset === 0 ? 'No events' : 'No events in this preview week'}</div>
                    ) : (
                      rows.map((ev) => (
                        <div key={ev.id} className="cal-row" role="row">
                          <span className="cal-time">{shiftTime(ev.time, tzShift)}</span>
                          <span className="cal-country">
                            <i className="cal-flag" style={{ background: ev.color }} aria-hidden="true">{ev.code}</i>
                            {ev.country}
                          </span>
                          <span className={`cal-impact is-${ev.impact}`} aria-label={`Impact ${ev.impact} of 3`} title={`Impact ${ev.impact} of 3`}>
                            <i /><i /><i />
                          </span>
                          <span className="cal-title">{ev.title}</span>
                          <span className={`cal-actual ${ev.actual !== '—' ? 'is-set' : ''}`}>{ev.actual}</span>
                          <span className="cal-forecast">{ev.forecast}</span>
                          <span className="cal-prior">{ev.prior}</span>
                        </div>
                      ))
                    )}
                  </Fragment>
                )
              })}
            </div>

            <section className="cal-info">
              <h3>How to use Economic Calendar</h3>
              <p>
                Economic Calendar on Valhalla shows the latest and upcoming economic events that can affect
                certain assets, regions, and global markets — for example, <a href="#/markets">stocks</a>,{' '}
                <a href="#/ideas">Forex</a>, or <a href="#/markets">bonds</a>.
              </p>
              <p>
                All events are in chronological order and linked with economic indicators like interest rates
                or GDP. The calendar is customizable: one click gives you a weekly economic calendar, another
                narrows it down to one country only. Short explainers of the events and forecasts help you
                prepare for the next trade.
              </p>
              <p>
                Learn more about the Economic Calendar features in our <a href="#/knowledge-base">Help Center</a>.
              </p>
            </section>

            <section className="cal-faq">
              <h3>Frequently asked questions</h3>
              {CAL_FAQ.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </section>
          </>
        )}

        {tab === 'earnings' && (
          <section className="cal-simple">
            <h2>Earnings calendar</h2>
            <table className="cal-simple-table">
              <thead>
                <tr><th>Date</th><th>Symbol</th><th>Company</th><th className="num">EPS actual</th><th className="num">EPS estimate</th></tr>
              </thead>
              <tbody>
                {EARNINGS_CALENDAR.map((row) => (
                  <tr key={row.symbol}>
                    <td>{row.date}</td>
                    <td><span className="tv-ticker-pill">{row.symbol}</span></td>
                    <td>{row.name}</td>
                    <td className="num">{row.epsAct}</td>
                    <td className="num">{row.epsEst}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'dividends' && (
          <section className="cal-simple">
            <h2>Dividend calendar</h2>
            <table className="cal-simple-table">
              <thead>
                <tr><th>Ex-dividend date</th><th>Symbol</th><th>Company</th><th className="num">Amount</th><th className="num">Yield</th></tr>
              </thead>
              <tbody>
                {CAL_DIVIDENDS.map((row) => (
                  <tr key={row.symbol + row.date}>
                    <td>{row.date}</td>
                    <td><span className="tv-ticker-pill">{row.symbol}</span></td>
                    <td>{row.name}</td>
                    <td className="num">{row.amount}</td>
                    <td className="num">{row.yieldPct}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'ipos' && (
          <section className="cal-simple">
            <h2>IPO calendar</h2>
            <table className="cal-simple-table">
              <thead>
                <tr><th>Symbol</th><th>Company</th><th>Exchange</th><th className="num">Last price</th><th className="num">Market cap</th></tr>
              </thead>
              <tbody>
                {FEATURED_IPOS.map((ipo) => (
                  <tr key={ipo.ticker}>
                    <td><span className="tv-ticker-pill">{ipo.ticker}</span></td>
                    <td>{ipo.name}</td>
                    <td>{ipo.m1Label === 'Exchange' ? ipo.m1Value : ipo.m1Label}</td>
                    <td className="num">{ipo.m1Label === 'Last' ? `${ipo.m1Value} ${ipo.m1Unit}` : '—'}</td>
                    <td className="num">{ipo.m2Value} {ipo.m2Unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  )
}
