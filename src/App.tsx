import { useState } from 'react'
import { TravelInput, TravelPlan } from './types'
import { createPlan } from './api/client'
import TravelForm from './components/TravelForm'
import PlanResult from './components/PlanResult'

function todayStr(): string {
  const d = new Date()
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0')
}

const DEFAULT_INPUT: TravelInput = {
  departure: '',
  destination: '',
  days: 3,
  adults: 2,
  children: 0,
  budget: null,
  hotel_level: null,
  transportation: null,
  interests: null,
  pace: 'vừa phải',
  cuisine: null,
  special_requirements: null,
  start_date: todayStr(),
}

export default function App() {
  const [plan, setPlan] = useState<TravelPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(input: TravelInput) {
    setLoading(true)
    setError(null)
    setPlan(null)
    try {
      const result = await createPlan(input)
      setPlan(result)
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <header>
        <h1>Travel Planner</h1>
        <p>Lập kế hoạch du lịch thông minh — nhanh chóng, chi tiết, tối ưu</p>
      </header>

      <div className="container">
        <div className="card">
          <h2>Thông tin chuyến đi</h2>
          <TravelForm onSubmit={handleSubmit} loading={loading} defaultValues={DEFAULT_INPUT} />
        </div>

        {error && <div className="error">{error}</div>}

        {plan && <PlanResult plan={plan} />}
      </div>
    </div>
  )
}
