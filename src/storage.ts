import { TravelInput, TravelPlan } from './types'

export interface SavedPlan {
  id: string
  title: string
  savedAt: string
  plan: TravelPlan
}

const HISTORY_KEY = 'travel-planner-history'
const THEME_KEY = 'travel-planner-theme'
const MAX_HISTORY = 5

export function loadHistory(): SavedPlan[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function savePlanToHistory(plan: TravelPlan, input: TravelInput): SavedPlan[] {
  const entry: SavedPlan = {
    id: Date.now().toString(36),
    title: `${input.destination} · ${input.days} ngày`,
    savedAt: new Date().toISOString(),
    plan,
  }
  const history = [entry, ...loadHistory()].slice(0, MAX_HISTORY)
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  } catch {
    // localStorage đầy hoặc bị chặn — bỏ qua, app vẫn chạy bình thường
  }
  return history
}

export function removeFromHistory(id: string): SavedPlan[] {
  const history = loadHistory().filter(h => h.id !== id)
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  } catch {
    // bỏ qua
  }
  return history
}

export type Theme = 'light' | 'dark'

export function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // bỏ qua
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function storeTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // bỏ qua
  }
}
