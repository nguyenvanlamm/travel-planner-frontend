import { useEffect, useRef, useState } from 'react'
import { TravelInput, TravelPlan } from './types'
import { createPlan, fetchDestinations, getSharedPlan, sharePlan, FALLBACK_DESTINATIONS } from './api/client'
import {
  SavedPlan, Theme,
  getInitialTheme, loadHistory, removeFromHistory, savePlanToHistory, storeTheme,
} from './storage'
import TravelForm from './components/TravelForm'
import PlanResult, { ShareState } from './components/PlanResult'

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

const LOADING_MESSAGES = [
  'Đang phân tích yêu cầu của bạn…',
  'Đang tìm phương tiện di chuyển phù hợp…',
  'Đang chọn khách sạn được đánh giá tốt…',
  'Đang sắp xếp lịch trình từng ngày…',
  'Đang gom góp quán ngon địa phương…',
  'Đang tính toán chi phí chuyến đi…',
  'Sắp xong rồi, chờ chút nhé…',
]

function Loader({ onCancel }: { onCancel: () => void }) {
  const [msgIndex, setMsgIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setMsgIndex(i => (i + 1) % LOADING_MESSAGES.length)
    }, 3500)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="loader-card" role="status" aria-live="polite">
      <div className="loader-track" aria-hidden="true">
        <span className="loader-plane">✈️</span>
      </div>
      <p className="loader-msg">{LOADING_MESSAGES[msgIndex]}</p>
      <p className="loader-sub">Thường mất khoảng 1–2 phút, bạn cứ thong thả</p>
      <button type="button" className="btn-ghost" onClick={onCancel}>
        Hủy yêu cầu
      </button>
    </div>
  )
}

export default function App() {
  const [plan, setPlan] = useState<TravelPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [destinations, setDestinations] = useState<string[]>(FALLBACK_DESTINATIONS)
  const [history, setHistory] = useState<SavedPlan[]>([])
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [pickedDestination, setPickedDestination] = useState<string | null>(null)
  const [shareState, setShareState] = useState<ShareState>('idle')
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const scrollOnPlanRef = useRef(false)
  const resultRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    storeTheme(theme)
  }, [theme])

  useEffect(() => {
    fetchDestinations().then(setDestinations).catch(() => {
      // backend chưa chạy — giữ danh sách dự phòng
    })
  }, [])

  // Khôi phục sau reload, hoặc mở kế hoạch được chia sẻ qua ?share=<id>
  useEffect(() => {
    const hist = loadHistory()
    setHistory(hist)
    const shareId = new URLSearchParams(window.location.search).get('share')
    if (shareId) {
      getSharedPlan(shareId)
        .then(p => {
          setPlan(p)
          scrollOnPlanRef.current = true
        })
        .catch(() => setError('Không tải được kế hoạch được chia sẻ — liên kết có thể đã hỏng hoặc hết hạn.'))
    } else if (hist.length > 0) {
      setPlan(hist[0].plan)
      setActiveHistoryId(hist[0].id)
    }
  }, [])

  useEffect(() => {
    if (plan && scrollOnPlanRef.current && resultRef.current) {
      scrollOnPlanRef.current = false
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [plan])

  async function handleSubmit(input: TravelInput) {
    const controller = new AbortController()
    abortRef.current = controller
    const timeoutId = setTimeout(() => controller.abort('timeout'), 180_000)
    setLoading(true)
    setError(null)
    setPlan(null)
    setActiveHistoryId(null)
    try {
      const result = await createPlan(input, controller.signal)
      setPlan(result)
      const newHistory = savePlanToHistory(result, input)
      setHistory(newHistory)
      setActiveHistoryId(newHistory[0]?.id ?? null)
      scrollOnPlanRef.current = true
    } catch (err: any) {
      if (controller.signal.aborted) {
        if (controller.signal.reason === 'timeout') {
          setError('Quá thời gian chờ (3 phút). Máy chủ có thể đang bận — bạn thử lại sau nhé.')
        }
        // người dùng tự hủy → không hiện lỗi
      } else {
        setError(err.message || 'Đã có lỗi xảy ra')
      }
    } finally {
      clearTimeout(timeoutId)
      abortRef.current = null
      setLoading(false)
    }
  }

  function handleCancel() {
    abortRef.current?.abort('user')
  }

  async function handleShare() {
    if (!plan || shareState === 'copying') return
    setShareState('copying')
    try {
      const id = await sharePlan(plan)
      const url = `${window.location.origin}${window.location.pathname}?share=${id}`
      try {
        await navigator.clipboard.writeText(url)
        setShareState('copied')
      } catch {
        window.prompt('Sao chép liên kết chia sẻ:', url)
        setShareState('idle')
        return
      }
    } catch {
      setShareState('error')
    }
    setTimeout(() => setShareState('idle'), 2500)
  }

  function handleEdit() {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function loadFromHistory(item: SavedPlan) {
    setPlan(item.plan)
    setError(null)
    setActiveHistoryId(item.id)
    scrollOnPlanRef.current = true
  }

  function deleteFromHistory(id: string) {
    const newHistory = removeFromHistory(id)
    setHistory(newHistory)
    if (activeHistoryId === id) {
      setPlan(null)
      setActiveHistoryId(null)
    }
  }

  function pickDestination(d: string) {
    setPickedDestination(d)
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div>
      <header className="hero no-print">
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
          aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <span className="brand">Travel Planner</span>
        <h1>
          Chuyến đi trong mơ,<br />
          <em>lên kế hoạch trong một phút</em>
        </h1>
        <p className="tagline">
          Lịch trình từng ngày, khách sạn, quán ngon và chi phí —
          tất cả trong một bản kế hoạch dành riêng cho bạn.
        </p>
        <svg className="flight-path" viewBox="0 0 300 120" fill="none" aria-hidden="true">
          <path
            d="M4 110 C 80 100, 140 30, 296 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="2 8"
            strokeLinecap="round"
          />
          <text x="284" y="18" fontSize="18" transform="rotate(18 284 18)">✈</text>
        </svg>
      </header>

      <div className="container">
        <div className="card no-print" ref={formRef}>
          <div className="section-head">
            <span className="overline">Bắt đầu</span>
            <h2>Thông tin chuyến đi</h2>
          </div>
          <TravelForm
            onSubmit={handleSubmit}
            loading={loading}
            defaultValues={DEFAULT_INPUT}
            destinations={destinations}
            pickedDestination={pickedDestination}
          />
        </div>

        {history.length > 0 && !loading && (
          <div className="history-bar no-print">
            <span className="history-label">Kế hoạch đã lưu:</span>
            {history.map(h => (
              <span
                key={h.id}
                className={`history-chip${h.id === activeHistoryId ? ' active' : ''}`}
              >
                <button type="button" className="history-load" onClick={() => loadFromHistory(h)}>
                  {h.title}
                </button>
                <button
                  type="button"
                  className="history-delete"
                  aria-label={`Xóa kế hoạch ${h.title}`}
                  onClick={() => deleteFromHistory(h.id)}
                >×</button>
              </span>
            ))}
          </div>
        )}

        {loading && <Loader onCancel={handleCancel} />}

        {error && (
          <div className="error no-print" role="alert">
            <strong>Chưa lập được kế hoạch.</strong> {error}
          </div>
        )}

        {!plan && !loading && !error && (
          <div className="card empty-state no-print">
            <div className="section-head">
              <span className="overline">Gợi ý</span>
              <h2>Chưa biết đi đâu?</h2>
            </div>
            <p className="empty-hint">Chọn một điểm đến đang hot — form sẽ được điền sẵn cho bạn:</p>
            <div className="chip-row">
              {destinations.slice(0, 10).map(d => (
                <button key={d} type="button" className="chip" onClick={() => pickDestination(d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={resultRef}>
          {plan && (
            <PlanResult
              plan={plan}
              onEdit={handleEdit}
              onShare={handleShare}
              shareState={shareState}
            />
          )}
        </div>
      </div>
    </div>
  )
}
