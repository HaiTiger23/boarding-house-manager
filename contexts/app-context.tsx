'use client'

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { Room, Invoice } from '@/types'
import { FirebaseService } from '@/services/firebase-service'
import { OfflineService } from '@/services/offline-service'
import { useToast } from '@/hooks/use-toast'

// Định nghĩa state và actions
interface AppState {
  rooms: Room[]
  invoices: Invoice[]
  isLoading: boolean
  isOffline: boolean
  lastSync: Date | null
}

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_OFFLINE'; payload: boolean }
  | { type: 'SET_ROOMS'; payload: Room[] }
  | { type: 'SET_INVOICES'; payload: Invoice[] }
  | { type: 'ADD_ROOM'; payload: Room }
  | { type: 'UPDATE_ROOM'; payload: Room }
  | { type: 'DELETE_ROOM'; payload: string }
  | { type: 'ADD_INVOICE'; payload: Invoice }
  | { type: 'UPDATE_INVOICE'; payload: Invoice }
  | { type: 'DELETE_INVOICE'; payload: string }
  | { type: 'SET_LAST_SYNC'; payload: Date }

const initialState: AppState = {
  rooms: [],
  invoices: [],
  isLoading: true,
  isOffline: false,
  lastSync: null,
}

// Reducer để quản lý state
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'SET_OFFLINE':
      return { ...state, isOffline: action.payload }
    case 'SET_ROOMS':
      return { ...state, rooms: action.payload }
    case 'SET_INVOICES':
      return { ...state, invoices: action.payload }
    case 'ADD_ROOM':
      return { ...state, rooms: [...state.rooms, action.payload] }
    case 'UPDATE_ROOM':
      return {
        ...state,
        rooms: state.rooms.map(room =>
          room.id === action.payload.id ? action.payload : room
        )
      }
    case 'DELETE_ROOM':
      return {
        ...state,
        rooms: state.rooms.filter(room => room.id !== action.payload)
      }
    case 'ADD_INVOICE':
      return { ...state, invoices: [...state.invoices, action.payload] }
    case 'UPDATE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.map(invoice =>
          invoice.id === action.payload.id ? action.payload : invoice
        )
      }
    case 'DELETE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.filter(invoice => invoice.id !== action.payload)
      }
    case 'SET_LAST_SYNC':
      return { ...state, lastSync: action.payload }
    default:
      return state
  }
}

// Context
const AppContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<AppAction>
  // Room actions
  addRoom: (room: Omit<Room, 'id'>) => Promise<void>
  updateRoom: (room: Room) => Promise<void>
  deleteRoom: (id: string) => Promise<void>
  // Invoice actions
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Promise<void>
  updateInvoice: (invoice: Invoice) => Promise<void>
  deleteInvoice: (id: string) => Promise<void>
  // Sync actions
  syncData: () => Promise<void>
} | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const { toast } = useToast()

  // Khởi tạo services
  const firebaseService = new FirebaseService()
  const offlineService = new OfflineService()

  // Kiểm tra trạng thái mạng
  useEffect(() => {
    const handleOnline = () => {
      dispatch({ type: 'SET_OFFLINE', payload: false })
      // Chỉ sync nếu Firebase đã được cấu hình
      if (firebaseService.isConfigured()) {
        syncData()
      }
    }
    
    const handleOffline = () => {
      dispatch({ type: 'SET_OFFLINE', payload: true })
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Kiểm tra trạng thái ban đầu
    dispatch({ type: 'SET_OFFLINE', payload: !navigator.onLine })

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Load dữ liệu ban đầu
  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      
      if (navigator.onLine && firebaseService.isConfigured()) {
        // Có mạng và Firebase đã cấu hình: load từ Firebase
        try {
          const [rooms, invoices] = await Promise.all([
            firebaseService.getRooms(),
            firebaseService.getInvoices()
          ])
          
          dispatch({ type: 'SET_ROOMS', payload: rooms })
          dispatch({ type: 'SET_INVOICES', payload: invoices })
          
          // Cache vào IndexedDB
          await offlineService.saveRooms(rooms)
          await offlineService.saveInvoices(invoices)
          
          dispatch({ type: 'SET_LAST_SYNC', payload: new Date() })
        } catch (error) {
          console.error('Lỗi khi load từ Firebase, fallback to offline:', error)
          // Fallback to offline data
          await loadOfflineData()
        }
      } else {
        // Offline hoặc Firebase chưa cấu hình: load từ cache
        await loadOfflineData()
      }
    } catch (error) {
      console.error('Lỗi khi load dữ liệu:', error)
      toast({
        title: "Thông báo",
        description: "Không thể tải dữ liệu. Ứng dụng sẽ hoạt động với dữ liệu trống.",
      })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const loadOfflineData = async () => {
    const [rooms, invoices] = await Promise.all([
      offlineService.getRooms(),
      offlineService.getInvoices()
    ])
    
    dispatch({ type: 'SET_ROOMS', payload: rooms })
    dispatch({ type: 'SET_INVOICES', payload: invoices })
  }

  // Room actions
  const addRoom = async (roomData: Omit<Room, 'id'>) => {
    try {
      const room: Room = {
        ...roomData,
        id: Date.now().toString(), // Temporary ID
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      if (navigator.onLine && firebaseService.isConfigured()) {
        try {
          const savedRoom = await firebaseService.addRoom(room)
          dispatch({ type: 'ADD_ROOM', payload: savedRoom })
          await offlineService.saveRoom(savedRoom)
        } catch (error) {
          console.error('Lỗi Firebase, lưu offline:', error)
          await offlineService.addPendingRoom(room)
          dispatch({ type: 'ADD_ROOM', payload: room })
          toast({
            title: "Đã lưu offline",
            description: "Dữ liệu sẽ được đồng bộ khi có mạng và cấu hình Firebase",
          })
        }
      } else {
        // Offline hoặc Firebase chưa cấu hình: lưu vào pending sync
        await offlineService.addPendingRoom(room)
        dispatch({ type: 'ADD_ROOM', payload: room })
        toast({
          title: "Đã lưu offline",
          description: state.isOffline ? 
            "Dữ liệu sẽ được đồng bộ khi có mạng" : 
            "Vui lòng cấu hình Firebase để đồng bộ dữ liệu",
        })
      }
    } catch (error) {
      console.error('Lỗi khi thêm phòng:', error)
      toast({
        title: "Lỗi",
        description: "Không thể thêm phòng",
        variant: "destructive",
      })
    }
  }

  const updateRoom = async (room: Room) => {
    try {
      if (navigator.onLine && firebaseService.isConfigured()) {
        try {
          const updatedRoom = await firebaseService.updateRoom(room)
          dispatch({ type: 'UPDATE_ROOM', payload: updatedRoom })
          await offlineService.saveRoom(updatedRoom)
        } catch (error) {
          console.error('Lỗi Firebase, lưu offline:', error)
          await offlineService.addPendingRoomUpdate(room)
          dispatch({ type: 'UPDATE_ROOM', payload: room })
          toast({
            title: "Đã lưu offline",
            description: "Dữ liệu sẽ được đồng bộ khi có mạng và cấu hình Firebase",
          })
        }
      } else {
        await offlineService.addPendingRoomUpdate(room)
        dispatch({ type: 'UPDATE_ROOM', payload: room })
        toast({
          title: "Đã lưu offline",
          description: state.isOffline ? 
            "Dữ liệu sẽ được đồng bộ khi có mạng" : 
            "Vui lòng cấu hình Firebase để đồng bộ dữ liệu",
        })
      }
    } catch (error) {
      console.error('Lỗi khi cập nhật phòng:', error)
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật phòng",
        variant: "destructive",
      })
    }
  }

  const deleteRoom = async (id: string) => {
    try {
      if (navigator.onLine && firebaseService.isConfigured()) {
        try {
          await firebaseService.deleteRoom(id)
          dispatch({ type: 'DELETE_ROOM', payload: id })
          await offlineService.deleteRoom(id)
        } catch (error) {
          console.error('Lỗi Firebase, lưu offline:', error)
          await offlineService.addPendingRoomDelete(id)
          dispatch({ type: 'DELETE_ROOM', payload: id })
          toast({
            title: "Đã lưu offline",
            description: "Dữ liệu sẽ được đồng bộ khi có mạng và cấu hình Firebase",
          })
        }
      } else {
        await offlineService.addPendingRoomDelete(id)
        dispatch({ type: 'DELETE_ROOM', payload: id })
        toast({
          title: "Đã lưu offline",
          description: state.isOffline ? 
            "Dữ liệu sẽ được đồng bộ khi có mạng" : 
            "Vui lòng cấu hình Firebase để đồng bộ dữ liệu",
        })
      }
    } catch (error) {
      console.error('Lỗi khi xóa phòng:', error)
      toast({
        title: "Lỗi",
        description: "Không thể xóa phòng",
        variant: "destructive",
      })
    }
  }

  // Invoice actions (tương tự như room actions)
  const addInvoice = async (invoiceData: Omit<Invoice, 'id'>) => {
    try {
      const invoice: Invoice = {
        ...invoiceData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      if (navigator.onLine && firebaseService.isConfigured()) {
        try {
          const savedInvoice = await firebaseService.addInvoice(invoice)
          dispatch({ type: 'ADD_INVOICE', payload: savedInvoice })
          await offlineService.saveInvoice(savedInvoice)
        } catch (error) {
          console.error('Lỗi Firebase, lưu offline:', error)
          await offlineService.addPendingInvoice(invoice)
          dispatch({ type: 'ADD_INVOICE', payload: invoice })
          toast({
            title: "Đã lưu offline",
            description: "Dữ liệu sẽ được đồng bộ khi có mạng và cấu hình Firebase",
          })
        }
      } else {
        await offlineService.addPendingInvoice(invoice)
        dispatch({ type: 'ADD_INVOICE', payload: invoice })
        toast({
          title: "Đã lưu offline",
          description: state.isOffline ? 
            "Dữ liệu sẽ được đồng bộ khi có mạng" : 
            "Vui lòng cấu hình Firebase để đồng bộ dữ liệu",
        })
      }
    } catch (error) {
      console.error('Lỗi khi thêm hóa đơn:', error)
      toast({
        title: "Lỗi",
        description: "Không thể thêm hóa đơn",
        variant: "destructive",
      })
    }
  }

  const updateInvoice = async (invoice: Invoice) => {
    try {
      if (navigator.onLine && firebaseService.isConfigured()) {
        try {
          const updatedInvoice = await firebaseService.updateInvoice(invoice)
          dispatch({ type: 'UPDATE_INVOICE', payload: updatedInvoice })
          await offlineService.saveInvoice(updatedInvoice)
        } catch (error) {
          console.error('Lỗi Firebase, lưu offline:', error)
          await offlineService.addPendingInvoiceUpdate(invoice)
          dispatch({ type: 'UPDATE_INVOICE', payload: invoice })
          toast({
            title: "Đã lưu offline",
            description: "Dữ liệu sẽ được đồng bộ khi có mạng và cấu hình Firebase",
          })
        }
      } else {
        await offlineService.addPendingInvoiceUpdate(invoice)
        dispatch({ type: 'UPDATE_INVOICE', payload: invoice })
        toast({
          title: "Đã lưu offline",
          description: state.isOffline ? 
            "Dữ liệu sẽ được đồng bộ khi có mạng" : 
            "Vui lòng cấu hình Firebase để đồng bộ dữ liệu",
        })
      }
    } catch (error) {
      console.error('Lỗi khi cập nhật hóa đơn:', error)
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật hóa đơn",
        variant: "destructive",
      })
    }
  }

  const deleteInvoice = async (id: string) => {
    try {
      if (navigator.onLine && firebaseService.isConfigured()) {
        try {
          await firebaseService.deleteInvoice(id)
          dispatch({ type: 'DELETE_INVOICE', payload: id })
          await offlineService.deleteInvoice(id)
        } catch (error) {
          console.error('Lỗi Firebase, lưu offline:', error)
          await offlineService.addPendingInvoiceDelete(id)
          dispatch({ type: 'DELETE_INVOICE', payload: id })
          toast({
            title: "Đã lưu offline",
            description: "Dữ liệu sẽ được đồng bộ khi có mạng và cấu hình Firebase",
          })
        }
      } else {
        await offlineService.addPendingInvoiceDelete(id)
        dispatch({ type: 'DELETE_INVOICE', payload: id })
        toast({
          title: "Đã lưu offline",
          description: state.isOffline ? 
            "Dữ liệu sẽ được đồng bộ khi có mạng" : 
            "Vui lòng cấu hình Firebase để đồng bộ dữ liệu",
        })
      }
    } catch (error) {
      console.error('Lỗi khi xóa hóa đơn:', error)
      toast({
        title: "Lỗi",
        description: "Không thể xóa hóa đơn",
        variant: "destructive",
      })
    }
  }

  // Đồng bộ dữ liệu offline
  const syncData = async () => {
    if (!navigator.onLine || !firebaseService.isConfigured()) {
      toast({
        title: "Không thể đồng bộ",
        description: !navigator.onLine ? 
          "Không có kết nối mạng" : 
          "Vui lòng cấu hình Firebase trước",
        variant: "destructive",
      })
      return
    }

    try {
      await offlineService.syncPendingChanges(firebaseService)
      
      // Reload dữ liệu mới nhất từ Firebase
      const [rooms, invoices] = await Promise.all([
        firebaseService.getRooms(),
        firebaseService.getInvoices()
      ])
      
      dispatch({ type: 'SET_ROOMS', payload: rooms })
      dispatch({ type: 'SET_INVOICES', payload: invoices })
      dispatch({ type: 'SET_LAST_SYNC', payload: new Date() })
      
      toast({
        title: "Đồng bộ thành công",
        description: "Dữ liệu đã được cập nhật",
      })
    } catch (error) {
      console.error('Lỗi khi đồng bộ:', error)
      toast({
        title: "Lỗi đồng bộ",
        description: "Không thể đồng bộ dữ liệu",
        variant: "destructive",
      })
    }
  }

  const value = {
    state,
    dispatch,
    addRoom,
    updateRoom,
    deleteRoom,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    syncData,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
