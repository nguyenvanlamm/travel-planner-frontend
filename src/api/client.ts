import { TravelInput, TravelPlan } from '../types'

const BASE_URL = '/api'

export async function createPlan(input: TravelInput, signal?: AbortSignal): Promise<TravelPlan> {
  const res = await fetch(`${BASE_URL}/plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || 'Failed to create plan')
  }
  return res.json()
}

export async function fetchDestinations(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/destinations`)
  if (!res.ok) throw new Error('Failed to fetch destinations')
  const data = await res.json()
  if (!Array.isArray(data.destinations) || data.destinations.length === 0) {
    throw new Error('Empty destinations')
  }
  return data.destinations
}

export async function sharePlan(plan: TravelPlan): Promise<string> {
  const res = await fetch(`${BASE_URL}/share`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(plan),
  })
  if (!res.ok) throw new Error('Failed to share plan')
  const data = await res.json()
  return data.id
}

export async function getSharedPlan(id: string): Promise<TravelPlan> {
  const res = await fetch(`${BASE_URL}/share/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || 'Không tìm thấy kế hoạch được chia sẻ')
  }
  return res.json()
}

// Dùng khi API destinations chưa sẵn sàng
export const FALLBACK_DESTINATIONS = [
  "Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Hội An", "Huế",
  "Nha Trang", "Phú Quốc", "Đà Lạt", "Sapa", "Hạ Long",
  "Bangkok", "Tokyo", "Seoul", "Singapore", "Paris",
  "London", "New York", "Sydney", "Bali", "Dubai",
]
