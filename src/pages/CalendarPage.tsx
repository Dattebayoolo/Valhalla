import { Fragment, useEffect, useMemo, useState } from 'react'
import { BarChart3, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock, List, X } from 'lucide-react'
import { FlagCircle, type FlagCode } from '../components/FlagCircle'
import { MacroSeriesExplorer } from '../components/MacroSeriesExplorer'
import { fetchSecCompany, type SecCompanyData } from '../services/marketApi'
import { EARNINGS_CALENDAR, FEATURED_IPOS } from '../data/marketData'
import './morePages.css'
import './calendarTerminal.css'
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
  { id: 'macro', label: 'Macro data' },
  { id: 'earnings', label: 'Earnings' },
  { id: 'dividends', label: 'Dividends' },
  { id: 'ipos', label: 'IPOs' },
] as const

type CalTab = (typeof CAL_TABS)[number]['id']
type SecEarningsRow = { symbol: string; name: string; filed: string; form: string; reportDate: string | null; eps: number | null }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEK_START = Date.UTC(2026, 11, 21)
const DAY_MS = 86_400_000

function CalendarFlag({ code, color }: { code: string; color: string }) {
  const supported = ['US', 'EU', 'JP', 'GB', 'AU', 'CA', 'CH', 'NZ', 'ES']
  if (supported.includes(code)) return <FlagCircle code={code as FlagCode} size={30} />
  if (['CN', 'TR', 'ZA'].includes(code)) return (
    <svg className="cal-country-flag" viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="15" fill={code === 'ZA' ? '#de3831' : '#ef3340'} />
      {code === 'CN' && <text x="5" y="14" fill="#ffde00" fontSize="12">★</text>}
      {code === 'TR' && <><circle cx="13" cy="15" r="7" fill="white" /><circle cx="16" cy="13" r="6" fill="#ef3340" /><text x="19" y="17" fill="white" fontSize="7">★</text></>}
      {code === 'ZA' && <><path d="M0 3l13 10h17v7H13L0 29z" fill="white"/><path d="M0 5l13 10h17v3H12L0 26z" fill="#007a4d"/><path d="M0 7l10 8L0 23z" fill="#ffb612"/><path d="M0 10l7 5-7 5z" fill="#111"/><path d="M12 21h18v9H5z" fill="#002395"/></>}
    </svg>
  )
  return <i className="cal-flag" style={{ background: color }} aria-hidden="true">{code}</i>
}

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
  const [tz, setTz] = useState('UTC+5')
  const [compact, setCompact] = useState(false)
  const [datePicker, setDatePicker] = useState(false)
  const [secEarnings, setSecEarnings] = useState<SecEarningsRow[]>([])
  const [secEarningsLoading, setSecEarningsLoading] = useState(false)
  const [secEarningsLoaded, setSecEarningsLoaded] = useState(false)
  const tzShift = tz === 'UTC+5' ? 5 : CAL_TIMEZONES.find((z) => z.id === tz)?.shift ?? 0

  useEffect(() => {
    if (tab !== 'earnings' || secEarningsLoaded) return
    const controller = new AbortController()
    setSecEarningsLoading(true)
    Promise.all(EARNINGS_CALENDAR.slice(0, 12).map(async (item): Promise<SecEarningsRow | null> => {
      try {
        const company: SecCompanyData = await fetchSecCompany(item.symbol, controller.signal)
        const filing = company.filings.find((candidate) => candidate.form === '10-Q' || candidate.form === '10-K')
        if (!filing) return null
        const epsFact = company.financials
          .filter((fact) => fact.metric === 'Diluted EPS' && (!filing.reportDate || fact.periodEnd === filing.reportDate))
          .sort((left, right) => right.periodEnd.localeCompare(left.periodEnd))[0]
          ?? company.financials.filter((fact) => fact.metric === 'Diluted EPS').sort((left, right) => right.periodEnd.localeCompare(left.periodEnd))[0]
        return { symbol: item.symbol, name: company.name || item.name, filed: filing.filed, form: filing.form, reportDate: filing.reportDate, eps: epsFact?.value ?? null }
      } catch {
        return null
      }
    })).then((rows) => {
      if (controller.signal.aborted) return
      setSecEarnings(rows.filter((row): row is SecEarningsRow => row !== null).sort((a, b) => b.filed.localeCompare(a.filed)))
      setSecEarningsLoaded(true)
    }).finally(() => { if (!controller.signal.aborted) setSecEarningsLoading(false) })
    return () => controller.abort()
  }, [tab, secEarningsLoaded])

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
    <main id="main-content" className="cal-page cal-terminal">
      <div className="cal-terminal-inner">
          <h1>Calendar</h1>
          <div className="cal-terminal-tabs" role="tablist" aria-label="Calendar type">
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
              <button type="button" className="cal-icon-btn" aria-label="Pick a date" title="Pick a date" onClick={() => setDatePicker((v) => !v)}>
                <CalendarDays size={16} aria-hidden="true" />
              </button>
              {datePicker && <input className="cal-date-picker" aria-label="Choose calendar date" type="date" onChange={(e) => {
                if (e.target.value) {
                  setWeekOffset(Math.floor((Date.parse(e.target.value + 'T00:00:00Z') - WEEK_START) / (7 * DAY_MS)))
                  setDatePicker(false)
                }
              }} />}
              <div className="cal-week-nav">
                <button type="button" onClick={() => setWeekOffset((v) => v - 1)} aria-label="Previous week">
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => setWeekOffset((v) => v + 1)} aria-label="Next week">
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
                <h2>{weekLabel(weekOffset)}</h2>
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
                <button type="button" className="cal-chart-toggle" aria-label={compact ? 'Show full rows' : 'Show compact rows'} onClick={() => setCompact((v) => !v)}>
                  {compact ? <List size={22} /> : <BarChart3 size={22} />}
                </button>
                <List size={20} className="cal-category-icon" aria-hidden="true" />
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
                  <Clock size={19} className="cal-time-icon" aria-hidden="true" />
                  <select value={tz} onChange={(e) => setTz(e.target.value)} aria-label="Time zone">
                    <option value="UTC+5">UTC+5</option>
                    {CAL_TIMEZONES.map((z) => (
                      <option key={z.id} value={z.id}>{z.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </label>
              </div>
            </div>

            <div className={`cal-table ${compact ? 'is-compact' : ''}`} role="table" aria-label="Economic calendar events">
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
                      rows.map((ev, index) => (
                        <div key={ev.id} className="cal-row" role="row">
                          <span className="cal-time">{index === 0 || rows[index - 1].time !== ev.time ? shiftTime(ev.time, tzShift) : ''}</span>
                          <span className="cal-country">
                            {(index === 0 || rows[index - 1].code !== ev.code || rows[index - 1].time !== ev.time) && <><CalendarFlag code={ev.code} color={ev.color} />{ev.country}</>}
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

        {tab === 'macro' && <MacroSeriesExplorer />}

        {tab === 'earnings' && (
          <section className="cal-simple">
            <h2>Recent SEC earnings reports</h2>
            <p>Filed 10-Q and 10-K reports with reported diluted EPS from SEC company facts. Upcoming dates and analyst estimates are not provided by the configured free sources.</p>
            <table className="cal-simple-table">
              <thead>
                <tr><th>Filed</th><th>Symbol</th><th>Company</th><th>Form</th><th>Report period</th><th className="num">Diluted EPS</th></tr>
              </thead>
              <tbody>
                {secEarnings.map((row) => (
                  <tr key={`${row.symbol}-${row.filed}`}>
                    <td>{row.filed}</td>
                    <td><span className="tv-ticker-pill">{row.symbol}</span></td>
                    <td>{row.name}</td>
                    <td>{row.form}</td>
                    <td>{row.reportDate ?? '—'}</td>
                    <td className="num">{row.eps == null ? '—' : `${row.eps.toFixed(2)} USD`}</td>
                  </tr>
                ))}
                {secEarningsLoading && <tr><td colSpan={6}>Loading SEC filings…</td></tr>}
                {!secEarningsLoading && secEarnings.length === 0 && <tr><td colSpan={6}>No SEC filings could be loaded for this sample of US listed companies.</td></tr>}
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
