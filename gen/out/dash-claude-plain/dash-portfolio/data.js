// Sample portfolio. Prices are the latest close; history is simulated from mu/vol.
window.PORTFOLIO = {
  cash: 18420.55,
  targets: {
    'US stocks': 0.50,
    'International': 0.20,
    'Bonds': 0.20,
    'Real estate': 0.05,
    'Cash': 0.05,
  },
  holdings: [
    { sym: 'VTI',   name: 'Vanguard Total Stock Market ETF', cls: 'US stocks',     shares: 412, cost: 198.40, price: 301.22, mu: 0.11, vol: 0.16 },
    { sym: 'AAPL',  name: 'Apple Inc.',                      cls: 'US stocks',     shares: 85,  cost: 142.30, price: 246.10, mu: 0.14, vol: 0.26 },
    { sym: 'MSFT',  name: 'Microsoft Corp.',                 cls: 'US stocks',     shares: 40,  cost: 280.50, price: 468.90, mu: 0.13, vol: 0.24 },
    { sym: 'NVDA',  name: 'NVIDIA Corp.',                    cls: 'US stocks',     shares: 120, cost: 48.20,  price: 176.40, mu: 0.30, vol: 0.45 },
    { sym: 'GOOGL', name: 'Alphabet Inc. Class A',           cls: 'US stocks',     shares: 60,  cost: 121.75, price: 191.30, mu: 0.12, vol: 0.28 },
    { sym: 'VXUS',  name: 'Vanguard Total Intl Stock ETF',   cls: 'International', shares: 530, cost: 55.10,  price: 68.47,  mu: 0.07, vol: 0.15 },
    { sym: 'IEFA',  name: 'iShares Core MSCI EAFE ETF',      cls: 'International', shares: 210, cost: 64.30,  price: 79.12,  mu: 0.08, vol: 0.15 },
    { sym: 'BND',   name: 'Vanguard Total Bond Market ETF',  cls: 'Bonds',         shares: 640, cost: 76.85,  price: 73.91,  mu: 0.02, vol: 0.05 },
    { sym: 'TIP',   name: 'iShares TIPS Bond ETF',           cls: 'Bonds',         shares: 180, cost: 112.40, price: 109.80, mu: 0.02, vol: 0.05 },
    { sym: 'VNQ',   name: 'Vanguard Real Estate ETF',        cls: 'Real estate',   shares: 150, cost: 88.20,  price: 91.05,  mu: 0.04, vol: 0.18 },
  ],
  // daysAgo is relative to the latest trading day
  activity: [
    { daysAgo: 1,  type: 'Dividend', sym: 'VTI',  amount: 412.88 },
    { daysAgo: 3,  type: 'Buy',      sym: 'IEFA', shares: 30, price: 78.40 },
    { daysAgo: 6,  type: 'Deposit',  sym: null,   amount: 2500.00 },
    { daysAgo: 9,  type: 'Dividend', sym: 'BND',  amount: 151.36 },
    { daysAgo: 14, type: 'Sell',     sym: 'NVDA', shares: 15, price: 181.25 },
    { daysAgo: 21, type: 'Buy',      sym: 'BND',  shares: 40, price: 73.55 },
    { daysAgo: 27, type: 'Dividend', sym: 'VNQ',  amount: 126.90 },
    { daysAgo: 34, type: 'Deposit',  sym: null,   amount: 2500.00 },
  ],
};
