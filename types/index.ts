// Định nghĩa các kiểu dữ liệu chính

export interface Room {
  id: string
  name: string // tên phòng
  price: number // giá phòng
  electricPrice: number // giá điện
  waterPrice: number // giá nước
  occupants: number // số người ở
  tenantName: string // tên người thuê
  createdAt: Date
  updatedAt: Date
}

export interface Invoice {
  id: string
  tenantName: string // tên người thuê
  roomName: string // tên phòng
  roomId: string // ID phòng
  roomPrice: number // giá phòng
  oldElectricNumber: number // số điện cũ
  newElectricNumber: number // số điện mới
  electricUsed: number // số điện tiêu thụ
  totalElectricCost: number // tổng tiền điện
  waterCost: number // tiền nước
  totalAmount: number // tổng tiền phòng
  status: 'unpaid' | 'paid' // trạng thái thanh toán
  month: string // tháng (YYYY-MM)
  createdAt: Date
  updatedAt: Date
}

export interface PendingSync {
  id: string
  type: 'room' | 'invoice'
  action: 'create' | 'update' | 'delete'
  data: any
  timestamp: Date
}

export interface AppSettings {
  darkMode: boolean
  notifications: boolean
  autoSync: boolean
  firebaseConfig?: {
    apiKey: string
    authDomain: string
    projectId: string
    storageBucket: string
    messagingSenderId: string
    appId: string
  }
}
