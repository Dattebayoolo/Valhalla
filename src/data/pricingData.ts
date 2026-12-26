export type BillingCycle = 'monthly' | 'annual'

export type PlanId = 'basic' | 'essential' | 'plus' | 'premium' | 'ultimate'

export type FeatureItem = {
  label: string
  included: boolean
}

export type FeatureGroup = {
  title: string
  items: FeatureItem[]
}

export type PaidPlan = {
  id: Exclude<PlanId, 'basic'>
  name: string
  badge?: string
  monthlyPrice: number
  annualMonthlyPrice: number
  annualTotal: number
  regularAnnualTotal: number
  annualSavings: number
  groups: FeatureGroup[]
}

export type CompareCell = boolean | string

export type CompareRow = {
  label: string
  values: [CompareCell, CompareCell, CompareCell, CompareCell, CompareCell]
}

export type CompareGroup = {
  title: string
  rows: CompareRow[]
}

export type FaqItem = {
  id: string
  question: string
  answer: string
}

export const PAID_PLANS: PaidPlan[] = [
  {
    id: 'essential',
    name: 'Essential',
    monthlyPrice: 14.95,
    annualMonthlyPrice: 12.95,
    annualTotal: 155.4,
    regularAnnualTotal: 179.4,
    annualSavings: 24,
    groups: [
      {
        title: 'Charts',
        items: [
          { label: '2 charts per tab', included: true },
          { label: '10 parallel chart connections', included: true },
          { label: 'Unlimited drawings', included: true },
          { label: 'Custom intervals: min, hr, day, wk, mo', included: true },
          { label: 'Custom range bars', included: true },
          { label: 'Bar replay', included: true },
          { label: 'Intraday price-based charts', included: false },
          { label: 'Spread charts', included: false },
          { label: 'Chart data export', included: false },
          { label: 'Predefined second intervals', included: false },
          { label: 'Custom second intervals', included: false },
          { label: 'Tick-based intervals', included: false },
        ],
      },
      {
        title: 'AI',
        items: [
          { label: '10 MCP server requests per day', included: true },
          { label: '100 AI Screener scans per month', included: true },
          { label: '50 AI alert generations', included: true },
          { label: 'AI Copilot as a paid add-on', included: false },
        ],
      },
      {
        title: 'Technical analysis',
        items: [
          { label: '5 indicators per chart', included: true },
          { label: 'Indicators on indicators', included: true },
          { label: 'Volume candles', included: false },
          { label: 'Auto chart patterns', included: false },
          { label: 'Options volume profile', included: false },
          { label: 'Expected move', included: false },
          { label: 'Options max pain', included: false },
        ],
      },
      {
        title: 'Orderflow',
        items: [
          { label: 'Volume profile', included: true },
          { label: 'Time price opportunity', included: false },
          { label: 'Volume footprint', included: false },
        ],
      },
      {
        title: 'Screeners',
        items: [
          { label: 'Stock, ETF, and crypto screeners', included: true },
          { label: '30 script screener scans per month', included: true },
          { label: '100 AI Screener scans per month', included: true },
          { label: 'Bond Screener', included: false },
        ],
      },
      {
        title: 'Alerts',
        items: [
          { label: '20 price alerts', included: true },
          { label: '20 technical alerts', included: true },
          { label: 'Multi-condition alerts', included: false },
          { label: '0 watchlist alerts', included: false },
          { label: "Alerts that don't expire", included: false },
        ],
      },
      {
        title: 'Data',
        items: [
          { label: '10K historical bars', included: true },
          { label: 'Up to 2 real-time market data feeds', included: true },
          { label: 'Yield Curves', included: false },
        ],
      },
      {
        title: 'Social',
        items: [{ label: 'Invite-only scripts', included: false }],
      },
      {
        title: 'Platform and support',
        items: [
          { label: 'Web, desktop and mobile apps', included: true },
          { label: 'No ads', included: true },
          { label: 'First priority support', included: false },
        ],
      },
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    monthlyPrice: 34.95,
    annualMonthlyPrice: 29.95,
    annualTotal: 359.4,
    regularAnnualTotal: 419.4,
    annualSavings: 60,
    groups: [
      {
        title: 'Charts',
        items: [
          { label: '4 charts per tab', included: true },
          { label: '20 parallel chart connections', included: true },
          { label: 'Unlimited drawings', included: true },
          { label: 'Custom intervals: min, hr, day, wk, mo', included: true },
          { label: 'Custom range bars', included: true },
          { label: 'Bar replay', included: true },
          { label: 'Intraday price-based charts', included: true },
          { label: 'Spread charts', included: true },
          { label: 'Chart data export', included: true },
          { label: 'Predefined second intervals', included: true },
          { label: 'Custom second intervals', included: false },
          { label: 'Tick-based intervals', included: false },
        ],
      },
      {
        title: 'AI',
        items: [
          { label: '20 MCP server requests per day', included: true },
          { label: '150 AI Screener scans per month', included: true },
          { label: '100 AI alert generations', included: true },
          { label: 'AI Copilot as a paid add-on', included: false },
        ],
      },
      {
        title: 'Technical analysis',
        items: [
          { label: '10 indicators per chart', included: true },
          { label: 'Indicators on indicators', included: true },
          { label: 'Volume candles', included: false },
          { label: 'Auto chart patterns', included: false },
          { label: 'Options volume profile', included: false },
          { label: 'Expected move', included: false },
          { label: 'Options max pain', included: false },
        ],
      },
      {
        title: 'Orderflow',
        items: [
          { label: 'Volume profile', included: true },
          { label: 'Time price opportunity', included: false },
          { label: 'Volume footprint', included: false },
        ],
      },
      {
        title: 'Screeners',
        items: [
          { label: 'Stock, ETF, and crypto screeners', included: true },
          { label: '60 script screener scans per month', included: true },
          { label: '150 AI Screener scans per month', included: true },
          { label: 'Bond Screener', included: false },
        ],
      },
      {
        title: 'Alerts',
        items: [
          { label: '100 price alerts', included: true },
          { label: '100 technical alerts', included: true },
          { label: 'Multi-condition alerts', included: true },
          { label: '0 watchlist alerts', included: false },
          { label: "Alerts that don't expire", included: false },
        ],
      },
      {
        title: 'Data',
        items: [
          { label: '10K historical bars', included: true },
          { label: 'Up to 4 real-time market data feeds', included: true },
          { label: 'Yield Curves', included: false },
        ],
      },
      {
        title: 'Social',
        items: [{ label: 'Invite-only scripts', included: false }],
      },
      {
        title: 'Platform and support',
        items: [
          { label: 'Web, desktop and mobile apps', included: true },
          { label: 'No ads', included: true },
          { label: 'First priority support', included: false },
        ],
      },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    badge: 'POPULAR',
    monthlyPrice: 69.95,
    annualMonthlyPrice: 59.95,
    annualTotal: 719.4,
    regularAnnualTotal: 839.4,
    annualSavings: 120,
    groups: [
      {
        title: 'Charts',
        items: [
          { label: '8 charts per tab', included: true },
          { label: '50 parallel chart connections', included: true },
          { label: 'Unlimited drawings', included: true },
          { label: 'Custom intervals: min, hr, day, wk, mo', included: true },
          { label: 'Custom range bars', included: true },
          { label: 'Bar replay', included: true },
          { label: 'Intraday price-based charts', included: true },
          { label: 'Spread charts', included: true },
          { label: 'Chart data export', included: true },
          { label: 'Predefined second intervals', included: true },
          { label: 'Custom second intervals', included: false },
          { label: 'Tick-based intervals', included: false },
        ],
      },
      {
        title: 'AI',
        items: [
          { label: '50 MCP server requests per day', included: true },
          { label: '250 AI Screener scans per month', included: true },
          { label: '200 AI alert generations', included: true },
          { label: 'AI Copilot as a paid add-on', included: false },
        ],
      },
      {
        title: 'Technical analysis',
        items: [
          { label: '25 indicators per chart', included: true },
          { label: 'Indicators on indicators', included: true },
          { label: 'Volume candles', included: true },
          { label: 'Auto chart patterns', included: true },
          { label: 'Options volume profile', included: true },
          { label: 'Expected move', included: true },
          { label: 'Options max pain', included: true },
        ],
      },
      {
        title: 'Orderflow',
        items: [
          { label: 'Volume profile', included: true },
          { label: 'Time price opportunity', included: true },
          { label: 'Volume footprint', included: true },
        ],
      },
      {
        title: 'Screeners',
        items: [
          { label: 'Stock, ETF, and crypto screeners', included: true },
          { label: 'Unlimited script screener scans', included: true },
          { label: '250 AI Screener scans per month', included: true },
          { label: 'Bond Screener', included: false },
        ],
      },
      {
        title: 'Alerts',
        items: [
          { label: '400 price alerts', included: true },
          { label: '400 technical alerts', included: true },
          { label: 'Multi-condition alerts', included: true },
          { label: '2 watchlist alerts', included: true },
          { label: "Alerts that don't expire", included: true },
        ],
      },
      {
        title: 'Data',
        items: [
          { label: '20K historical bars', included: true },
          { label: 'Up to 6 real-time market data feeds', included: true },
          { label: 'Yield Curves', included: true },
        ],
      },
      {
        title: 'Social',
        items: [{ label: 'Invite-only scripts', included: true }],
      },
      {
        title: 'Platform and support',
        items: [
          { label: 'Web, desktop and mobile apps', included: true },
          { label: 'No ads', included: true },
          { label: 'First priority support', included: false },
        ],
      },
    ],
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    monthlyPrice: 239.95,
    annualMonthlyPrice: 199.95,
    annualTotal: 2399.4,
    regularAnnualTotal: 2879.4,
    annualSavings: 480,
    groups: [
      {
        title: 'Charts',
        items: [
          { label: '16 charts per tab', included: true },
          { label: '200 parallel chart connections', included: true },
          { label: 'Unlimited drawings', included: true },
          { label: 'Custom intervals: min, hr, day, wk, mo', included: true },
          { label: 'Custom range bars', included: true },
          { label: 'Bar replay', included: true },
          { label: 'Intraday price-based charts', included: true },
          { label: 'Spread charts', included: true },
          { label: 'Chart data export', included: true },
          { label: 'Predefined second intervals', included: true },
          { label: 'Custom second intervals', included: true },
          { label: 'Tick-based intervals', included: true },
        ],
      },
      {
        title: 'AI',
        items: [
          { label: '500 MCP server requests per day', included: true },
          { label: '500 AI Screener scans per month', included: true },
          { label: '500 AI alert generations', included: true },
          { label: 'AI Copilot included', included: true },
        ],
      },
      {
        title: 'Technical analysis',
        items: [
          { label: '50 indicators per chart', included: true },
          { label: 'Indicators on indicators', included: true },
          { label: 'Volume candles', included: true },
          { label: 'Auto chart patterns', included: true },
          { label: 'Options volume profile', included: true },
          { label: 'Expected move', included: true },
          { label: 'Options max pain', included: true },
        ],
      },
      {
        title: 'Orderflow',
        items: [
          { label: 'Volume profile', included: true },
          { label: 'Time price opportunity', included: true },
          { label: 'Volume footprint', included: true },
        ],
      },
      {
        title: 'Screeners',
        items: [
          { label: 'Stock, ETF, and crypto screeners', included: true },
          { label: 'Unlimited script screener scans', included: true },
          { label: '500 AI Screener scans per month', included: true },
          { label: 'Bond Screener', included: true },
        ],
      },
      {
        title: 'Alerts',
        items: [
          { label: '1,000 price alerts', included: true },
          { label: '1,000 technical alerts', included: true },
          { label: 'Multi-condition alerts', included: true },
          { label: '15 watchlist alerts', included: true },
          { label: "Alerts that don't expire", included: true },
        ],
      },
      {
        title: 'Data',
        items: [
          { label: '40K historical bars', included: true },
          { label: 'Unlimited real-time market data feeds', included: true },
          { label: 'Yield Curves', included: true },
        ],
      },
      {
        title: 'Social',
        items: [{ label: 'Invite-only scripts', included: true }],
      },
      {
        title: 'Platform and support',
        items: [
          { label: 'Web, desktop and mobile apps', included: true },
          { label: 'No ads', included: true },
          { label: 'First priority support', included: true },
        ],
      },
    ],
  },
]

export const COMPARE_PLANS: { id: PlanId; name: string; cta: string }[] = [
  { id: 'basic', name: 'Basic', cta: 'Sign up' },
  { id: 'essential', name: 'Essential', cta: 'Start now' },
  { id: 'plus', name: 'Plus', cta: 'Start now' },
  { id: 'premium', name: 'Premium', cta: 'Start now' },
  { id: 'ultimate', name: 'Ultimate', cta: 'Start now' },
]

export const COMPARE_GROUPS: CompareGroup[] = [
  {
    title: 'Charts',
    rows: [
      { label: 'Charts per tab', values: ['1', '2', '4', '8', '16'] },
      { label: 'Saved chart layouts', values: ['1', '5', '10', '∞', '∞'] },
      { label: 'Drawings per chart', values: ['30', '∞', '∞', '∞', '∞'] },
      { label: 'Intraday intervals', values: ['Some exchanges', true, true, true, true] },
      { label: 'Custom intervals: min, hr, day, wk, mo', values: [false, true, true, true, true] },
      { label: 'Predefined second intervals', values: [false, false, true, true, true] },
      { label: 'Custom second intervals', values: [false, false, false, false, true] },
      { label: 'Tick-based intervals', values: [false, false, false, false, true] },
      { label: 'Intraday price-based charts', values: [false, false, true, true, true] },
      { label: 'Spread charts', values: [false, false, true, true, true] },
      { label: 'Chart data export', values: [false, false, true, true, true] },
      { label: 'Parallel chart connections', values: ['2', '10', '20', '50', '200'] },
    ],
  },
  {
    title: 'AI',
    rows: [
      { label: 'MCP server requests per day', values: [false, '10', '20', '50', '500'] },
      { label: 'AI Screener scans per month', values: ['Preset only', '100', '150', '250', '500'] },
      { label: 'AI alert generations', values: ['Suggested only', '50', '100', '200', '500'] },
      { label: 'AI Copilot', values: ['Paid add-on', 'Paid add-on', 'Paid add-on', 'Paid add-on', true] },
    ],
  },
  {
    title: 'Technical analysis',
    rows: [
      { label: 'Indicators per chart', values: ['2', '5', '10', '25', '50'] },
      { label: 'Indicators on indicators', values: ['1', '1', '9', '24', '49'] },
      { label: 'Financials per chart', values: ['1', '4', '7', '10', '25'] },
      { label: 'Volume candles', values: [false, false, false, true, true] },
      { label: 'Auto chart patterns', values: [false, false, false, true, true] },
      { label: 'Volume profile indicators', values: [false, true, true, true, true] },
      { label: 'Time price opportunity (TPO)', values: [false, false, true, true, true] },
      { label: 'Volume footprint', values: [false, false, true, true, true] },
    ],
  },
  {
    title: 'Alerts & Automation',
    rows: [
      { label: 'Active price alerts', values: ['3', '20', '100', '400', '1,000'] },
      { label: 'Active technical alerts', values: [false, '20', '100', '400', '1,000'] },
      { label: 'Active watchlist alerts', values: [false, false, false, '2', '15'] },
      { label: 'Alert duration', values: ['1 month', '2 months', '2 months', 'Unlimited', 'Unlimited'] },
      { label: 'Webhook notifications', values: [false, true, true, true, true] },
      { label: 'Multi-condition alerts', values: [false, false, true, true, true] },
    ],
  },
  {
    title: 'Data & Support',
    rows: [
      { label: 'Historical bars available', values: ['5K', '10K', '10K', '20K', '40K'] },
      { label: 'Real-time market data feeds', values: [false, '2', '4', '6', 'Unlimited'] },
      { label: 'Yield Curves', values: [false, false, false, true, true] },
      { label: 'Ad-free Ultra Charts', values: [false, true, true, true, true] },
      { label: 'Customer support', values: [false, 'Regular', 'Priority', 'Priority', 'First priority'] },
    ],
  },
]

export const PRICING_FAQ: FaqItem[] = [
  {
    id: 'safe-payment',
    question: 'Is it safe to buy subscriptions on Valhalla?',
    answer:
      'Yes — all billing flows are encrypted end-to-end and processed directly by audited payment partners. Valhalla never stores raw card credentials on our servers.',
  },
  {
    id: 'payment-methods',
    question: 'How can I pay for a Valhalla subscription?',
    answer:
      'We support major credit and debit cards, PayPal, Apple Pay, and mobile in-app billing across iOS and Android. (Demo preview — no payment is collected here.)',
  },
  {
    id: 'crypto-payment',
    question: 'Can I pay with crypto?',
    answer:
      'Yes, both monthly and annual tiers support instant cryptocurrency checkout through our compliant settlement partner directly on the order screen.',
  },
  {
    id: 'cancel-anytime',
    question: 'Can I cancel anytime?',
    answer:
      'You can cancel auto-renewal at any point from account settings. Paid access stays active until the end of your current billing cycle with no hidden fees.',
  },
  {
    id: 'refund-policy',
    question: 'What is your Refund Policy?',
    answer:
      'Annual plans are eligible for a full refund within 14 calendar days of the initial payment. Monthly plans, mid-term upgrades, and exchange data add-ons are non-refundable.',
  },
  {
    id: 'upgrade',
    question: 'How does upgrading without payment work?',
    answer:
      'When you upgrade an annual subscription mid-cycle, your remaining balance automatically converts into equivalent days on the higher tier — no extra card charge required.',
  },
  {
    id: 'downgrade',
    question: 'How does downgrading work?',
    answer:
      'Your current plan stays active until its renewal date. Once that term ends, the lower tier takes effect automatically at the updated rate.',
  },
  {
    id: 'realtime-data',
    question: 'How can I get extra real-time data?',
    answer:
      'Real-time exchange packages — NASDAQ, NYSE, NYSE ARCA, OTC, CME, and global futures — can be added individually to any paid Valhalla tier.',
  },
  {
    id: 'widgets-data',
    question: 'Will extra real-time data also work on embedded widgets?',
    answer:
      'No. Exchange-licensed real-time add-ons apply exclusively inside your authenticated Valhalla workspace and apps.',
  },
]

export const PRESS_SLIDES = [
  {
    kicker: 'Institutional feeds',
    title: 'Built for the trading floor',
    copy: 'Direct low-latency connectivity to global exchanges and institutional reference partners so every tick, spread, and candle matches reality.',
    stat: '3.5M+',
    statLabel: 'Global instruments',
    tag: 'VALHALLA + GLOBAL EXCHANGES',
  },
  {
    kicker: 'Reliability at scale',
    title: 'Zero compromise during volatility',
    copy: 'Distributed edge caching and multi-region ingestion keep charts responsive across market opens, central-bank prints, and macro shocks.',
    stat: '99.98%',
    statLabel: 'Historical uptime',
    tag: 'MULTI-REGION INFRASTRUCTURE',
  },
  {
    kicker: 'Unified research',
    title: 'One chart, every asset class',
    copy: 'Compare equities, Treasuries, futures, forex, and digital assets on synchronized timeframes without switching terminals.',
    stat: '150+',
    statLabel: 'Connected venues',
    tag: 'EQUITIES · FX · FUTURES · CRYPTO',
  },
  {
    kicker: 'Developer ready',
    title: 'Automated alerts & webhooks',
    copy: 'Route multi-condition triggers straight into execution desks, Slack channels, or custom endpoints the moment price breaks structure.',
    stat: '<120ms',
    statLabel: 'Median alert dispatch',
    tag: 'WEBHOOKS & MCP ACCESS',
  },
  {
    kicker: 'Community verified',
    title: 'Trusted by independent traders',
    copy: 'Publish analysis, share custom indicators, and follow high-conviction trade ideas moderated for clarity and real signal.',
    stat: 'SOC 2',
    statLabel: 'Security compliant',
    tag: 'AUDITED WORKSPACE',
  },
]
