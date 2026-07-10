import { TravelInput, TravelPlan } from '../types'

const BASE_URL = '/api'

export async function createPlan(input: TravelInput): Promise<TravelPlan> {
  const res = await fetch(`${BASE_URL}/plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.detail || 'Failed to create plan')
  }
  return res.json()
}

export const POPULAR_DESTINATIONS = [
  "Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Hội An", "Huế",
  "Nha Trang", "Phú Quốc", "Đà Lạt", "Sapa", "Hạ Long",
  "Bangkok", "Tokyo", "Seoul", "Singapore", "Paris",
  "London", "New York", "Sydney", "Bali", "Dubai",
]
