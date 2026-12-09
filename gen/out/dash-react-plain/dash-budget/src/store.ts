import { useEffect, useState } from 'react'
import { DEFAULT_BUDGETS, seedTransactions } from './data'
import type { Budgets, Transaction } from './data'

const TX_KEY = 'budget.transactions.v1'
const BUDGET_KEY = 'budget.limits.v1'

function load<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T
  } catch {
    // ignore corrupt storage and fall back to defaults
  }
  return fallback()
}

export function usePersisted<T>(key: string, fallback: () => T) {
  const [value, setValue] = useState<T>(() => load(key, fallback))
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue] as const
}

export function useTransactions() {
  return usePersisted<Transaction[]>(TX_KEY, () => seedTransactions(new Date()))
}

export function useBudgets() {
  return usePersisted<Budgets>(BUDGET_KEY, () => ({ ...DEFAULT_BUDGETS }))
}

export function resetAll() {
  localStorage.removeItem(TX_KEY)
  localStorage.removeItem(BUDGET_KEY)
}
