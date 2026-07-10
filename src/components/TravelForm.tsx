import { useState, FormEvent } from 'react'
import { TravelInput } from '../types'
import { POPULAR_DESTINATIONS } from '../api/client'

interface Props {
  onSubmit: (input: TravelInput) => void
  loading: boolean
  defaultValues: TravelInput
}

export default function TravelForm({ onSubmit, loading, defaultValues }: Props) {
  const [form, setForm] = useState<TravelInput>(defaultValues)

  function update<K extends keyof TravelInput>(key: K, value: TravelInput[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.departure.trim() || !form.destination.trim() || !form.start_date) return
    const payload = {
      ...form,
      budget: form.budget || null,
      interests: form.interests || null,
      cuisine: form.cuisine || null,
      special_requirements: form.special_requirements || null,
      hotel_level: form.hotel_level || null,
      transportation: form.transportation || null,
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group">
          <label>Điểm xuất phát *</label>
          <input
            type="text"
            placeholder="VD: Hà Nội, TP. HCM..."
            value={form.departure}
            onChange={e => update('departure', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Điểm đến *</label>
          <input
            type="text"
            list="dest-list"
            placeholder="VD: Đà Nẵng, Tokyo, Paris..."
            value={form.destination}
            onChange={e => update('destination', e.target.value)}
            required
          />
          <datalist id="dest-list">
            {POPULAR_DESTINATIONS.map(d => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </div>

        <div className="form-group">
          <label>Ngày bắt đầu *</label>
          <input
            type="date"
            value={form.start_date || ''}
            onChange={e => update('start_date', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Số ngày</label>
          <input
            type="number"
            min={1}
            max={30}
            value={form.days}
            onChange={e => update('days', parseInt(e.target.value) || 1)}
          />
        </div>

        <div className="form-group">
          <label>Nhịp độ</label>
          <select
            value={form.pace}
            onChange={e => update('pace', e.target.value)}
          >
            <option value="thoải mái">Thoải mái</option>
            <option value="vừa phải">Vừa phải</option>
            <option value="nhanh">Nhanh</option>
          </select>
        </div>

        <div className="form-group">
          <label>Người lớn</label>
          <input
            type="number"
            min={1}
            value={form.adults}
            onChange={e => update('adults', parseInt(e.target.value) || 1)}
          />
        </div>

        <div className="form-group">
          <label>Trẻ em</label>
          <input
            type="number"
            min={0}
            value={form.children}
            onChange={e => update('children', parseInt(e.target.value) || 0)}
          />
        </div>

        <div className="form-group">
          <label>Hạng khách sạn</label>
          <select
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
          <label>Phương tiện di chuyển</label>
          <select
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
          <label>Ngân sách (VND)</label>
          <input
            type="number"
            placeholder="VD: 5000000"
            value={form.budget || ''}
            onChange={e => update('budget', e.target.value ? parseInt(e.target.value) : null)}
          />
        </div>

        <div className="form-group">
          <label>Sở thích</label>
          <select
            multiple
            value={form.interests || []}
            onChange={e => update('interests', Array.from(e.target.selectedOptions, o => o.value))}
          >
            <option value="văn hóa">Văn hóa</option>
            <option value="ẩm thực">Ẩm thực</option>
            <option value="thiên nhiên">Thiên nhiên</option>
            <option value="mua sắm">Mua sắm</option>
            <option value="giải trí">Giải trí</option>
            <option value="lịch sử">Lịch sử</option>
          </select>
        </div>

        <div className="form-group full">
          <label>Yêu cầu đặc biệt</label>
          <textarea
            placeholder="VD: Đi với người già, cần xe lăn, dị ứng thực phẩm..."
            value={form.special_requirements || ''}
            onChange={e => update('special_requirements', e.target.value || null)}
          />
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading || !form.departure.trim() || !form.destination.trim() || !form.start_date}
        style={{ marginTop: 16 }}
      >
        {loading ? 'Đang lập kế hoạch...' : 'Lập kế hoạch du lịch'}
      </button>
    </form>
  )
}
