type StockLogoItem = { symbol: string; badge: string; badgeBg: string }

export function StockLogo({ stock }: { stock: StockLogoItem }) {
  const marks: Record<string, React.ReactNode> = {
    AAPL: <path fill="currentColor" d="M15.4 4.1c.8-1 1.4-2.3 1.2-3.6-1.3.1-2.8.9-3.7 1.9-.8.9-1.5 2.3-1.3 3.5 1.4.1 2.9-.7 3.8-1.8Zm3.5 8.2c0-2.3 1.9-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.9-1.4-.2-2.7.8-3.5.8-.8 0-2-.8-3.2-.8-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.2 10.2.9 1.2 1.9 2.5 3.2 2.4 1.3 0 1.8-.8 3.4-.8 1.6 0 2.1.8 3.5.8 1.4 0 2.3-1.2 3.2-2.4.9-1.3 1.3-2.5 1.3-2.6-.1 0-2.5-1-2.5-4.6Z" transform="translate(-3 -1) scale(.98)" />,
    MSFT: <><path fill="#f25022" d="M4 4h7v7H4z"/><path fill="#7fba00" d="M12 4h7v7h-7z"/><path fill="#00a4ef" d="M4 12h7v7H4z"/><path fill="#ffb900" d="M12 12h7v7h-7z"/></>,
    GOOGL: <><path fill="#4285f4" d="M20.5 11.8c0-.6-.1-1.2-.2-1.8H12v3.4h4.8a4.4 4.4 0 0 1-1.9 2.9v2.4h3.1c1.7-1.6 2.5-3.9 2.5-6.9Z"/><path fill="#34a853" d="M12 21c2.6 0 4.7-.9 6-2.3l-3.1-2.4c-.8.6-1.8.9-2.9.9-2.5 0-4.6-1.7-5.3-4H3.5v2.5C5.1 18.9 8.3 21 12 21Z"/><path fill="#fbbc05" d="M6.7 13.2a5.9 5.9 0 0 1 0-3.5V7.2H3.5a9 9 0 0 0 0 8.5Z"/><path fill="#ea4335" d="M12 5.8c1.4 0 2.6.5 3.6 1.4l2.7-2.7A8.8 8.8 0 0 0 3.5 7.2l3.2 2.5C7.4 7.5 9.5 5.8 12 5.8Z"/></>,
    NVDA: <><path fill="#76b900" d="M1 12s4-7 12-7c4 0 7 2 9 4v8c-4 3-9 3-13 0 5 2 9 0 11-3-3-5-7-7-12-4-2 1-3 2-4 3 3 4 7 5 11 2-3 5-10 4-14-3Z"/><path fill="#76b900" d="M8 12c3-3 7-3 10 1-3 4-7 5-10 1 3 2 6 1 7-1-2-2-4-2-7-1Z"/></>,
    AMZN: <><text x="12" y="14" textAnchor="middle" fill="white" fontSize="15" fontWeight="700">a</text><path d="M4 16q8 6 16-1" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></>,
    META: <path d="M3 15c0-5 2-9 5-9 4 0 7 12 11 12 3 0 3-4 2-8-1-3-2-4-4-4-4 0-7 12-11 12-2 0-3-1-3-3Z" fill="none" stroke="#168bff" strokeWidth="2.5"/>,
    TSLA: <path fill="white" d="M3 5q9-4 18 0l-2 3q-3-2-5-2l-2 15-2-15Q7 6 5 8Zm2 4q2-2 4-2l1 4-2-2Zm14 0q-2-2-4-2l-1 4 2-2Z"/>,
  }
  const light = ['GOOGL', 'MSFT', 'META'].includes(stock.symbol)
  const colors: Record<string, string> = { AAPL: '#1d2123', GOOGL: '#f1f5f9', MSFT: '#f1f5f9', NVDA: '#171b1d', AMZN: '#ff6200', META: '#f1f5f9', TSLA: '#ef2636' }
  return (
    <span className="scr-ref-logo" style={{ background: colors[stock.symbol] ?? stock.badgeBg, color: light ? '#15171b' : '#fff' }} aria-hidden="true">
      {marks[stock.symbol] ? <svg viewBox="0 0 24 24">{marks[stock.symbol]}</svg> : stock.badge}
    </span>
  )
}


