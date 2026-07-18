import { useEffect, useState } from 'react'
import { TravelPlan } from '../types'

export type ShareState = 'idle' | 'copying' | 'copied' | 'error'

interface Props {
  plan: TravelPlan
  onEdit: () => void
  onShare: () => void
  shareState: ShareState
}

const NAV_ITEMS = [
  { id: 'sec-transport', label: 'Vé di chuyển' },
  { id: 'sec-hotel', label: 'Khách sạn' },
  { id: 'sec-itinerary', label: 'Lịch trình' },
  { id: 'sec-food', label: 'Nhà hàng' },
  { id: 'sec-sight', label: 'Tham quan' },
  { id: 'sec-cost', label: 'Chi phí' },
  { id: 'sec-tips', label: 'Mẹo' },
]

const PERIODS = [
  { key: 'buoi_sang', label: '🌅 Buổi sáng' },
  { key: 'buoi_trua', label: '🌞 Buổi trưa' },
  { key: 'buoi_chieu', label: '🌇 Buổi chiều' },
  { key: 'buoi_toi', label: '🌙 Buổi tối' },
] as const

const SHARE_LABELS: Record<ShareState, string> = {
  idle: '🔗 Chia sẻ',
  copying: 'Đang tạo liên kết…',
  copied: '✓ Đã sao chép liên kết',
  error: 'Chia sẻ thất bại — thử lại',
}

function renderStars(rating: number) {
  const full = Math.round(rating)
  return '★'.repeat(full) + '☆'.repeat(Math.max(0, 5 - full))
}

function mapsUrl(query: string): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query)
}

function Rating({ value }: { value: number }) {
  if (!value || value <= 0) {
    return <span className="no-rating">Chưa có dữ liệu</span>
  }
  return (
    <>
      <span className="rating-star" aria-hidden="true">{renderStars(value)}</span> {value}
    </>
  )
}

function MapLink({ query, children }: { query: string; children: React.ReactNode }) {
  return (
    <a className="map-link" href={mapsUrl(query)} target="_blank" rel="noopener noreferrer"
       title="Mở trong Google Maps">
      {children}
    </a>
  )
}

export default function PlanResult({ plan, onEdit, onShare, shareState }: Props) {
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id)
        }
      },
      { rootMargin: '-15% 0px -70% 0px' },
    )
    NAV_ITEMS.forEach(item => {
      const el = document.getElementById(item.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [plan])

  return (
    <div className="result-section">
      <div className="result-actions no-print">
        <button type="button" className="action-btn" onClick={() => window.print()}>
          🖨 In / Lưu PDF
        </button>
        <button
          type="button"
          className="action-btn"
          onClick={onShare}
          disabled={shareState === 'copying'}
          aria-live="polite"
        >
          {SHARE_LABELS[shareState]}
        </button>
        <button type="button" className="action-btn" onClick={onEdit}>
          ✎ Chỉnh sửa yêu cầu
        </button>
      </div>

      <nav className="result-nav no-print" aria-label="Các mục trong kế hoạch">
        {NAV_ITEMS.map(item => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={activeId === item.id ? 'active' : ''}
            aria-current={activeId === item.id ? 'true' : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="overview">
        <span className="overline">Kế hoạch của bạn</span>
        <h2>Tổng quan chuyến đi</h2>
        <p>{plan.tong_quan}</p>
      </div>

      <div className="card anchor-section" id="sec-transport">
        <div className="section-head">
          <span className="overline">Di chuyển</span>
          <h2>Vé di chuyển</h2>
        </div>
        <div className="transport-list">
          {plan.ve_di_chuyen.map((t, i) => (
            <div key={i} className="ticket">
              <div className="ticket-main">
                <h4>{t.loai} — {t.hang}</h4>
                <p className="meta">🕐 {t.thoi_gian}</p>
              </div>
              <div className="ticket-price">
                <span>{t.gia}</span>
                {t.link && (
                  <a className="link-btn no-print" href={t.link} target="_blank" rel="noopener noreferrer">
                    Đặt vé →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card anchor-section" id="sec-hotel">
        <div className="section-head">
          <span className="overline">Lưu trú</span>
          <h2>Khách sạn gợi ý</h2>
        </div>
        <div className="hotel-list">
          {plan.khach_san.map((h, i) => (
            <div key={i} className="hotel-item">
              <h4>{h.ten}</h4>
              <p className="address">
                <MapLink query={`${h.ten} ${h.dia_chi}`}>📍 {h.dia_chi}</MapLink>
              </p>
              <p className="rating-line">
                <span className="rating-star" aria-hidden="true">{renderStars(h.rating)}</span>
                {' '}{h.rating} · {h.review_count} đánh giá
              </p>
              <p className="price">
                {h.gia_per_dem} <span>/ đêm</span>
              </p>
              <div className="amenities">
                {h.tien_nghi.map((tn, j) => (
                  <span key={j} className="tag">{tn}</span>
                ))}
              </div>
              {h.link && (
                <a className="link-btn no-print" href={h.link} target="_blank" rel="noopener noreferrer">
                  Đặt phòng →
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card anchor-section" id="sec-itinerary">
        <div className="section-head">
          <span className="overline">Hành trình</span>
          <h2>Lịch trình từng ngày</h2>
        </div>
        {plan.lich_trinh.map(day => (
          <div key={day.ngay} className="day-plan">
            <div className="day-plan-head">
              <span className="day-badge">Ngày {day.ngay}</span>
              <h3>{day.tieu_de}</h3>
            </div>

            {PERIODS.map(period => {
              const activities = day[period.key]
              if (!activities || activities.length === 0) return null
              return (
                <div key={period.key} className="time-block">
                  <h4>{period.label}</h4>
                  <ul>
                    {activities.map((a, i) => (
                      <li key={i}>
                        <span className="time">{a.gio}</span>
                        <span>{a.mo_ta}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className="card anchor-section" id="sec-food">
        <div className="section-head">
          <span className="overline">Ẩm thực</span>
          <h2>Nhà hàng &amp; quán ngon</h2>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Bữa</th>
                <th>Tên quán</th>
                <th>Địa chỉ</th>
                <th>Món đặc trưng</th>
                <th>Giá</th>
                <th>Đánh giá</th>
              </tr>
            </thead>
            <tbody>
              {plan.nha_hang.map((r, i) => (
                <tr key={i}>
                  <td>{r.ngay}</td>
                  <td>{r.bua}</td>
                  <td><strong>{r.ten_quan}</strong></td>
                  <td className="address-cell">
                    <MapLink query={`${r.ten_quan} ${r.dia_chi}`}>{r.dia_chi}</MapLink>
                  </td>
                  <td>{r.mon_dac_trung}</td>
                  <td>{r.gia}</td>
                  <td><Rating value={r.rating} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mobile-cards">
          {plan.nha_hang.map((r, i) => (
            <div key={i} className="mini-card">
              <div className="mini-card-top">
                <strong>{r.ten_quan}</strong>
                <span className="tag">Ngày {r.ngay} · {r.bua}</span>
              </div>
              <p>{r.mon_dac_trung} — {r.gia}</p>
              <p className="rating-line"><Rating value={r.rating} /></p>
              <MapLink query={`${r.ten_quan} ${r.dia_chi}`}>📍 {r.dia_chi}</MapLink>
            </div>
          ))}
        </div>
      </div>

      <div className="card anchor-section" id="sec-sight">
        <div className="section-head">
          <span className="overline">Khám phá</span>
          <h2>Điểm tham quan</h2>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Điểm</th>
                <th>Loại</th>
                <th>Địa chỉ</th>
                <th>Giá vé</th>
                <th>Thời gian</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {plan.diem_tham_quan.map((a, i) => (
                <tr key={i}>
                  <td><strong>{a.diem}</strong></td>
                  <td><span className="tag">{a.loai}</span></td>
                  <td className="address-cell">
                    <MapLink query={`${a.diem} ${a.dia_chi}`}>{a.dia_chi}</MapLink>
                  </td>
                  <td>{a.gia_ve}</td>
                  <td>{a.thoi_gian}</td>
                  <td>{a.ghi_chu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mobile-cards">
          {plan.diem_tham_quan.map((a, i) => (
            <div key={i} className="mini-card">
              <div className="mini-card-top">
                <strong>{a.diem}</strong>
                <span className="tag">{a.loai}</span>
              </div>
              <p>🎟 {a.gia_ve} · 🕐 {a.thoi_gian}</p>
              {a.ghi_chu && <p className="mini-note">{a.ghi_chu}</p>}
              <MapLink query={`${a.diem} ${a.dia_chi}`}>📍 {a.dia_chi}</MapLink>
            </div>
          ))}
        </div>
      </div>

      <div className="card anchor-section" id="sec-cost">
        <div className="section-head">
          <span className="overline">Ngân sách</span>
          <h2>Tổng chi phí</h2>
        </div>
        <table className="cost-table">
          <tbody>
            <tr><td>Vé di chuyển</td><td>{plan.tong_chi_phi.ve_di_chuyen}</td></tr>
            <tr><td>Khách sạn</td><td>{plan.tong_chi_phi.khach_san}</td></tr>
            <tr><td>Ăn uống</td><td>{plan.tong_chi_phi.an_uong}</td></tr>
            <tr><td>Di chuyển nội thành</td><td>{plan.tong_chi_phi.di_chuyen_noi_thanh}</td></tr>
            <tr><td>Vé tham quan</td><td>{plan.tong_chi_phi.ve_tham_quan}</td></tr>
            <tr><td>Chi phí phát sinh</td><td>{plan.tong_chi_phi.chi_phi_phat_sinh}</td></tr>
            <tr className="total"><td>Tổng</td><td>{plan.tong_chi_phi.tong}</td></tr>
            {plan.tong_chi_phi.ngan_sach && (
              <tr className="budget">
                <td>Ngân sách của bạn</td>
                <td>{plan.tong_chi_phi.ngan_sach}</td>
              </tr>
            )}
            {plan.tong_chi_phi.chenh_lech && (
              <tr><td>Chênh lệch</td><td>{plan.tong_chi_phi.chenh_lech}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="tips anchor-section" id="sec-tips">
        <h3>Mẹo cho chuyến đi</h3>
        <ul>
          {plan.meo.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
