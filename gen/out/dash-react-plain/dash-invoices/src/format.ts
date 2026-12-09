import { parseISO } from './data'

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const moneyRound = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const compact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})
const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

export const fmtMoney = (n: number) => money.format(n)
export const fmtMoneyRound = (n: number) => moneyRound.format(n)
export const fmtCompact = (n: number) => compact.format(n)
export const fmtDate = (iso: string) => dateFmt.format(parseISO(iso))
export const fmtShortDate = (iso: string) => shortDate.format(parseISO(iso))
