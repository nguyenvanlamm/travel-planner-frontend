export interface TravelInput {
  departure: string
  destination: string
  days: number
  adults: number
  children: number
  budget?: number | null
  hotel_level?: string | null
  transportation?: string | null
  interests?: string[] | null
  pace: string
  cuisine?: string | null
  special_requirements?: string | null
  start_date?: string | null
}

export interface TransportItem {
  loai: string
  hang: string
  thoi_gian: string
  gia: string
  link: string | null
}

export interface HotelItem {
  ten: string
  dia_chi: string
  rating: number
  review_count: number
  tien_nghi: string[]
  gia_per_dem: string
  link: string | null
}

export interface Activity {
  gio: string
  mo_ta: string
}

export interface DayPlan {
  ngay: number
  tieu_de: string
  buoi_sang: Activity[]
  buoi_trua: Activity[]
  buoi_chieu: Activity[]
  buoi_toi: Activity[]
}

export interface RestaurantItem {
  ngay: number
  bua: string
  ten_quan: string
  dia_chi: string
  mon_dac_trung: string
  gia: string
  rating: number
}

export interface AttractionItem {
  diem: string
  loai: string
  dia_chi: string
  gia_ve: string
  thoi_gian: string
  ghi_chu: string
}

export interface CostBreakdown {
  ve_di_chuyen: string
  khach_san: string
  an_uong: string
  di_chuyen_noi_thanh: string
  ve_tham_quan: string
  chi_phi_phat_sinh: string
  tong: string
  ngan_sach: string | null
  chenh_lech: string | null
}

export interface TravelPlan {
  tong_quan: string
  ve_di_chuyen: TransportItem[]
  khach_san: HotelItem[]
  lich_trinh: DayPlan[]
  nha_hang: RestaurantItem[]
  diem_tham_quan: AttractionItem[]
  tong_chi_phi: CostBreakdown
  meo: string[]
}
