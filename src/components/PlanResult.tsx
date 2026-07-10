import { TravelPlan } from '../types'

interface Props {
  plan: TravelPlan
}

function renderStars(rating: number) {
  const full = Math.floor(rating)
  return '★'.repeat(full) + '☆'.repeat(5 - full)
}

export default function PlanResult({ plan }: Props) {
  return (
    <div className="result-section">
      <div className="overview">
        <h2>Tổng quan chuyến đi</h2>
        <p>{plan.tong_quan}</p>
      </div>

      <div className="card">
        <h2>Vé di chuyển</h2>
        <div className="transport-list">
          {plan.ve_di_chuyen.map((t, i) => (
            <div key={i} className="transport-item">
              <h4>{t.loai} - {t.hang}</h4>
              <p>⏱ {t.thoi_gian} | 💰 {t.gia}</p>
              {t.link && <p><a href={t.link} target="_blank" rel="noopener noreferrer">🔗 Đặt vé</a></p>}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Khách sạn</h2>
        <div className="hotel-list">
          {plan.khach_san.map((h, i) => (
            <div key={i} className="hotel-item">
              <h4>{h.ten}</h4>
              <p>📍 {h.dia_chi}</p>
              <p>
                <span className="rating-star">{renderStars(h.rating)}</span>
                {' '}{h.rating} ({h.review_count} reviews)
              </p>
              <p>💰 {h.gia_per_dem}</p>
              <p>
                {h.tien_nghi.map((tn, j) => (
                  <span key={j} className="tag">{tn}</span>
                ))}
              </p>
              {h.link && <p><a href={h.link} target="_blank" rel="noopener noreferrer">🔗 Đặt phòng</a></p>}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Lịch trình từng ngày</h2>
        {plan.lich_trinh.map(day => (
          <div key={day.ngay} className="day-plan">
            <h3>Ngày {day.ngay} — {day.tieu_de}</h3>

            {day.buoi_sang.length > 0 && (
              <div className="time-block">
                <h4>Buổi sáng</h4>
                <ul>
                  {day.buoi_sang.map((a, i) => (
                    <li key={i}><span className="time">{a.gio}</span>{a.mo_ta}</li>
                  ))}
                </ul>
              </div>
            )}

            {day.buoi_trua.length > 0 && (
              <div className="time-block">
                <h4>Buổi trưa</h4>
                <ul>
                  {day.buoi_trua.map((a, i) => (
                    <li key={i}><span className="time">{a.gio}</span>{a.mo_ta}</li>
                  ))}
                </ul>
              </div>
            )}

            {day.buoi_chieu.length > 0 && (
              <div className="time-block">
                <h4>Buổi chiều</h4>
                <ul>
                  {day.buoi_chieu.map((a, i) => (
                    <li key={i}><span className="time">{a.gio}</span>{a.mo_ta}</li>
                  ))}
                </ul>
              </div>
            )}

            {day.buoi_toi.length > 0 && (
              <div className="time-block">
                <h4>Buổi tối</h4>
                <ul>
                  {day.buoi_toi.map((a, i) => (
                    <li key={i}><span className="time">{a.gio}</span>{a.mo_ta}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Nhà hàng</h2>
        <table className="restaurant-table">
          <thead>
            <tr>
              <th>Ngày</th>
              <th>Bữa</th>
              <th>Tên quán</th>
              <th>Địa chỉ</th>
              <th>Món đặc trưng</th>
              <th>Giá</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {plan.nha_hang.map((r, i) => (
              <tr key={i}>
                <td>{r.ngay}</td>
                <td>{r.bua}</td>
                <td>{r.ten_quan}</td>
                <td className="address-cell">{r.dia_chi}</td>
                <td>{r.mon_dac_trung}</td>
                <td>{r.gia}</td>
                <td><span className="rating-star">{renderStars(r.rating)}</span> {r.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Điểm tham quan</h2>
        <table className="attraction-table">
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
                <td className="address-cell">{a.dia_chi}</td>
                <td>{a.gia_ve}</td>
                <td>{a.thoi_gian}</td>
                <td>{a.ghi_chu}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Tổng chi phí</h2>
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
                <td>Ngân sách</td>
                <td>{plan.tong_chi_phi.ngan_sach}</td>
              </tr>
            )}
            {plan.tong_chi_phi.chenh_lech && (
              <tr><td>Chênh lệch</td><td>{plan.tong_chi_phi.chenh_lech}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="tips">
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
