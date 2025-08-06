// Service để tương tác với Firebase Firestore
import { 
  initializeApp, 
  getApps, 
  FirebaseApp 
} from 'firebase/app'
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  Firestore 
} from 'firebase/firestore'
import { Room, Invoice } from '@/types'

export class FirebaseService {
  private app: FirebaseApp | null = null
  private db: Firestore | null = null
  private initialized: boolean = false

  constructor() {
    // Không khởi tạo Firebase ngay lập tức
    // Sẽ khởi tạo khi cần thiết và chỉ trên client-side
  }

  private initializeFirebase() {
    if (this.initialized || typeof window === 'undefined') return

    try {
      // Lấy cấu hình Firebase
      const firebaseConfig = this.getFirebaseConfig()
      
      if (!firebaseConfig || !this.isValidConfig(firebaseConfig)) {
        console.log('Firebase config not found or invalid, skipping initialization')
        return
      }

      // Kiểm tra xem Firebase đã được khởi tạo chưa
      if (getApps().length === 0) {
        this.app = initializeApp(firebaseConfig)
      } else {
        this.app = getApps()[0]
      }

      if (this.app) {
        this.db = getFirestore(this.app)
        this.initialized = true
        console.log('Firebase initialized successfully')
      }
    } catch (error) {
      console.error('Error initializing Firebase:', error)
      this.app = null
      this.db = null
      this.initialized = false
    }
  }

  private getFirebaseConfig() {
    // Chỉ truy cập localStorage trên client-side
    if (typeof window === 'undefined') {
      // Server-side: chỉ sử dụng environment variables
      const envConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      }

      if (this.isValidConfig(envConfig)) {
        return envConfig
      }
      return null
    }

    try {
      // Client-side: ưu tiên localStorage trước
      const savedConfig = localStorage.getItem('firebaseConfig')
      if (savedConfig) {
        const config = JSON.parse(savedConfig)
        if (this.isValidConfig(config)) {
          return config
        }
      }

      // Fallback to environment variables
      const envConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      }

      if (this.isValidConfig(envConfig)) {
        return envConfig
      }

      return null
    } catch (error) {
      console.error('Error getting Firebase config:', error)
      return null
    }
  }

  private isValidConfig(config: any): boolean {
    return config && 
           config.apiKey && 
           config.authDomain && 
           config.projectId && 
           config.storageBucket && 
           config.messagingSenderId && 
           config.appId
  }

  // Kiểm tra xem Firebase đã được cấu hình chưa
  isConfigured(): boolean {
    // Trên server-side, luôn trả về false để tránh lỗi
    if (typeof window === 'undefined') {
      return false
    }

    if (!this.initialized) {
      this.initializeFirebase()
    }
    return this.db !== null
  }

  private ensureInitialized(): void {
    // Chỉ hoạt động trên client-side
    if (typeof window === 'undefined') {
      throw new Error('Firebase chỉ có thể sử dụng trên client-side')
    }

    if (!this.initialized) {
      this.initializeFirebase()
    }
    
    if (!this.db) {
      throw new Error('Firebase chưa được cấu hình. Vui lòng cấu hình Firebase trong phần Settings.')
    }
  }

  // Room operations
  async getRooms(): Promise<Room[]> {
    this.ensureInitialized()

    try {
      const roomsRef = collection(this.db!, 'rooms')
      const q = query(roomsRef, orderBy('createdAt', 'desc'))
      const querySnapshot = await getDocs(q)
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Room[]
    } catch (error) {
      console.error('Lỗi khi lấy danh sách phòng:', error)
      throw error
    }
  }

  async addRoom(room: Room): Promise<Room> {
    this.ensureInitialized()

    try {
      const roomsRef = collection(this.db!, 'rooms')
      const docRef = await addDoc(roomsRef, {
        ...room,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      
      return { ...room, id: docRef.id }
    } catch (error) {
      console.error('Lỗi khi thêm phòng:', error)
      throw error
    }
  }

  async updateRoom(room: Room): Promise<Room> {
    this.ensureInitialized()

    try {
      const roomRef = doc(this.db!, 'rooms', room.id)
      await updateDoc(roomRef, {
        ...room,
        updatedAt: new Date(),
      })
      
      return room
    } catch (error) {
      console.error('Lỗi khi cập nhật phòng:', error)
      throw error
    }
  }

  async deleteRoom(id: string): Promise<void> {
    this.ensureInitialized()

    try {
      const roomRef = doc(this.db!, 'rooms', id)
      await deleteDoc(roomRef)
    } catch (error) {
      console.error('Lỗi khi xóa phòng:', error)
      throw error
    }
  }

  // Invoice operations
  async getInvoices(): Promise<Invoice[]> {
    this.ensureInitialized()

    try {
      const invoicesRef = collection(this.db!, 'invoices')
      const q = query(invoicesRef, orderBy('createdAt', 'desc'))
      const querySnapshot = await getDocs(q)
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Invoice[]
    } catch (error) {
      console.error('Lỗi khi lấy danh sách hóa đơn:', error)
      throw error
    }
  }

  async addInvoice(invoice: Invoice): Promise<Invoice> {
    this.ensureInitialized()

    try {
      const invoicesRef = collection(this.db!, 'invoices')
      const docRef = await addDoc(invoicesRef, {
        ...invoice,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      
      return { ...invoice, id: docRef.id }
    } catch (error) {
      console.error('Lỗi khi thêm hóa đơn:', error)
      throw error
    }
  }

  async updateInvoice(invoice: Invoice): Promise<Invoice> {
    this.ensureInitialized()

    try {
      const invoiceRef = doc(this.db!, 'invoices', invoice.id)
      await updateDoc(invoiceRef, {
        ...invoice,
        updatedAt: new Date(),
      })
      
      return invoice
    } catch (error) {
      console.error('Lỗi khi cập nhật hóa đơn:', error)
      throw error
    }
  }

  async deleteInvoice(id: string): Promise<void> {
    this.ensureInitialized()

    try {
      const invoiceRef = doc(this.db!, 'invoices', id)
      await deleteDoc(invoiceRef)
    } catch (error) {
      console.error('Lỗi khi xóa hóa đơn:', error)
      throw error
    }
  }
}
