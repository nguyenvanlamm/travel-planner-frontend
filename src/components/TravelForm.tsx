import { useState, useEffect, FormEvent } from 'react'
import { TravelInput } from '../types'

interface Props {
  onSubmit: (input: TravelInput) => void
  loading: boolean
  defaultValues: TravelInput
  destinations: string[]
  pickedDestination: string | null
}

const PACE_OPTIONS = ['thoải mái', 'vừa phải', 'nhanh']
const INTEREST_OPTIONS = ['văn hóa', 'ẩm thực', 'thiên nhiên', 'mua sắm', 'giải trí', 'lịch sử']
const BUDGET_PRESETS = [3_000_000, 5_000_000, 10_000_000, 20_000_000]

function todayStr(): string {
  const d = new Date()
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0')
}

function formatShortVnd(amount: number): string {
  return (amount / 1_000_000).toLocaleString('vi-VN') + ' triệu'
}

interface StepperProps {
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  label: string
}

function Stepper({ value, min, max, onChange, label }: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`Giảm ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >−</button>
      <span className="stepper-value" aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label={`Tăng ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >+</button>
    </div>
  )
}

export default function TravelForm({ onSubmit, loading, defaultValues, destinations, pickedDestination }: Props) {
  const [form, setForm] = useState<TravelInput>(defaultValues)

  useEffect(() => {
    if (pickedDestination) {
      setForm(prev => ({ ...prev, destination: pickedDestination }))
    }
  }, [pickedDestination])

  function update<K extends keyof TravelInput>(key: K, value: TravelInput[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function toggleInterest(value: string) {
    const current = form.interests || []
    update(
      'interests',
      current.includes(value) ? current.filter(v => v !== value) : [...current, value],
    )
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.departure.trim() || !form.destination.trim() || !form.start_date) return
    const payload = {
      ...form,
      budget: form.budget || null,
      interests: form.interests && form.interests.length > 0 ? form.interests : null,
      cuisine: form.cuisine || null,
      special_requirements: form.special_requirements || null,
      hotel_level: form.hotel_level || null,
      transportation: form.transportation || null,
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-section">
        <h3 className="form-section-title">Hành trình</h3>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="departure">Điểm xuất phát *</label>
            <input
              id="departure"
              type="text"
              placeholder="VD: Hà Nội, TP. HCM…"
              value={form.departure}
              onChange={e => update('departure', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="destination">Điểm đến *</label>
            <input
              id="destination"
              type="text"
              list="dest-list"
              placeholder="VD: Đà Nẵng, Tokyo, Paris…"
              value={form.destination}
              onChange={e => update('destination', e.target.value)}
              required
            />
            <datalist id="dest-list">
              {destinations.map(d => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label htmlFor="start-date">Ngày bắt đầu *</label>
            <input
              id="start-date"
              type="date"
              min={todayStr()}
              value={form.start_date || ''}
              onChange={e => update('start_date', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Số ngày</label>
            <Stepper
              label="số ngày"
              value={form.days}
              min={1}
              max={30}
              onChange={v => update('days', v)}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Thành viên &amp; nhịp độ</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Người lớn</label>
            <Stepper
              label="người lớn"
              value={form.adults}
              min={1}
              max={20}
              onChange={v => update('adults', v)}
            />
          </div>

          <div className="form-group">
            <label>Trẻ em</label>
            <Stepper
              label="trẻ em"
              value={form.children}
              min={0}
              max={20}
              onChange={v => update('children', v)}
            />
          </div>

          <div className="form-group full">
            <label>Nhịp độ chuyến đi</label>
            <div className="segmented" role="group" aria-label="Nhịp độ chuyến đi">
              {PACE_OPTIONS.map(p => (
                <button
                  key={p}
                  type="button"
                  className={form.pace === p ? 'active' : ''}
                  aria-pressed={form.pace === p}
                  onClick={() => update('pace', p)}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Tùy chọn thêm</h3>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="hotel-level">Hạng khách sạn</label>
            <select
              id="hotel-level"
              value={form.hotel_level || ''}
              onChange={e => update('hotel_level', e.target.value || null)}
            >
              <option value="">Mặc định (3 sao)</option>
              <option value="2 sao">2 sao / Homestay</option>
              <option value="3 sao">3 sao</option>
              <option value="4 sao">4 sao</option>
              <option value="5 sao">5 sao</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="transportation">Phương tiện di chuyển</label>
            <select
              id="transportation"
              value={form.transportation || ''}
              onChange={e => update('transportation', e.target.value || null)}
            >
              <option value="">Mặc định</option>
              <option value="Máy bay">Máy bay</option>
              <option value="Xe khách">Xe khách</option>
              <option value="Tàu">Tàu</option>
              <option value="Ô tô">Ô tô</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cuisine">Ẩm thực yêu thích</label>
            <input
              id="cuisine"
              type="text"
              placeholder="VD: hải sản, đồ nướng, chay…"
              value={form.cuisine || ''}
              onChange={e => update('cuisine', e.target.value || null)}
            />
            <span className="hint">Dùng để ưu tiên chọn nhà hàng phù hợp</span>
          </div>

          <div className="form-group">
            <label htmlFor="budget">Ngân sách (VND)</label>
            <input
              id="budget"
              type="number"
              min={0}
              placeholder="Bỏ trống nếu không giới hạn"
              value={form.budget || ''}
              onChange={e => update('budget', e.target.value ? parseInt(e.target.value) : null)}
            />
            <div className="chip-row budget-presets">
              {BUDGET_PRESETS.map(amount => (
                <button
                  key={amount}
                  type="button"
                  className={`chip chip-sm${form.budget === amount ? ' active' : ''}`}
                  aria-pressed={form.budget === amount}
                  onClick={() => update('budget', form.budget === amount ? null : amount)}
                >
                  {formatShortVnd(amount)}
                </button>
              ))}
            </div>
            {form.budget ? (
              <span className="hint">≈ {form.budget.toLocaleString('vi-VN')} ₫ cho cả chuyến đi</span>
            ) : null}
          </div>

          <div className="form-group full">
            <label>Sở thích — chọn bao nhiêu tùy bạn</label>
            <div className="chip-row" role="group" aria-label="Sở thích">
              {INTEREST_OPTIONS.map(opt => {
                const active = (form.interests || []).includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`chip${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleInterest(opt)}
                  >
                    {opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="form-group full">
            <label htmlFor="special-req">Yêu cầu đặc biệt</label>
            <textarea
              id="special-req"
              placeholder="VD: Đi với người già, cần xe lăn, dị ứng thực phẩm…"
              value={form.special_requirements || ''}
              onChange={e => update('special_requirements', e.target.value || null)}
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading || !form.departure.trim() || !form.destination.trim() || !form.start_date}
        style={{ marginTop: 28 }}
      >
        {loading ? 'Đang lập kế hoạch…' : 'Lập kế hoạch du lịch →'}
      </button>
    </form>
  )
}
