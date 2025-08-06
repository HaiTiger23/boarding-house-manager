// Service để quản lý dữ liệu offline với IndexedDB
import { Room, Invoice, PendingSync } from '@/types'
import { FirebaseService } from './firebase-service'

export class OfflineService {
  private dbName = 'BoardingHouseDB'
  private version = 1
  private db: IDBDatabase | null = null

  constructor() {
    // Chỉ khởi tạo trên client-side
    if (typeof window !== 'undefined') {
      this.initDB()
    }
  }

  private async initDB(): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Tạo object stores
        if (!db.objectStoreNames.contains('rooms')) {
          db.createObjectStore('rooms', { keyPath: 'id' })
        }

        if (!db.objectStoreNames.contains('invoices')) {
          db.createObjectStore('invoices', { keyPath: 'id' })
        }

        if (!db.objectStoreNames.contains('pendingSync')) {
          db.createObjectStore('pendingSync', { keyPath: 'id' })
        }
      }
    })
  }

  private async ensureDB(): Promise<IDBDatabase> {
    if (typeof window === 'undefined') {
      throw new Error('IndexedDB chỉ có thể sử dụng trên client-side')
    }

    if (!this.db) {
      await this.initDB()
    }
    return this.db!
  }

  // Room operations
  async getRooms(): Promise<Room[]> {
    if (typeof window === 'undefined') {
      return []
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['rooms'], 'readonly')
        const store = transaction.objectStore('rooms')
        const request = store.getAll()

        request.onsuccess = () => {
          const rooms = request.result.map((room: any) => ({
            ...room,
            createdAt: new Date(room.createdAt),
            updatedAt: new Date(room.updatedAt),
          }))
          resolve(rooms)
        }
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error getting rooms from IndexedDB:', error)
      return []
    }
  }

  async saveRoom(room: Room): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['rooms'], 'readwrite')
        const store = transaction.objectStore('rooms')
        const request = store.put(room)

        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error saving room to IndexedDB:', error)
    }
  }

  async saveRooms(rooms: Room[]): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['rooms'], 'readwrite')
        const store = transaction.objectStore('rooms')

        // Xóa tất cả dữ liệu cũ
        store.clear()

        // Thêm dữ liệu mới
        rooms.forEach(room => store.put(room))

        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      })
    } catch (error) {
      console.error('Error saving rooms to IndexedDB:', error)
    }
  }

  async deleteRoom(id: string): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['rooms'], 'readwrite')
        const store = transaction.objectStore('rooms')
        const request = store.delete(id)

        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error deleting room from IndexedDB:', error)
    }
  }

  // Invoice operations (tương tự như rooms)
  async getInvoices(): Promise<Invoice[]> {
    if (typeof window === 'undefined') {
      return []
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['invoices'], 'readonly')
        const store = transaction.objectStore('invoices')
        const request = store.getAll()

        request.onsuccess = () => {
          const invoices = request.result.map((invoice: any) => ({
            ...invoice,
            createdAt: new Date(invoice.createdAt),
            updatedAt: new Date(invoice.updatedAt),
          }))
          resolve(invoices)
        }
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error getting invoices from IndexedDB:', error)
      return []
    }
  }

  async saveInvoice(invoice: Invoice): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['invoices'], 'readwrite')
        const store = transaction.objectStore('invoices')
        const request = store.put(invoice)

        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error saving invoice to IndexedDB:', error)
    }
  }

  async saveInvoices(invoices: Invoice[]): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['invoices'], 'readwrite')
        const store = transaction.objectStore('invoices')

        store.clear()
        invoices.forEach(invoice => store.put(invoice))

        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      })
    } catch (error) {
      console.error('Error saving invoices to IndexedDB:', error)
    }
  }

  async deleteInvoice(id: string): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['invoices'], 'readwrite')
        const store = transaction.objectStore('invoices')
        const request = store.delete(id)

        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error deleting invoice from IndexedDB:', error)
    }
  }

  // Pending sync operations
  async addPendingRoom(room: Room): Promise<void> {
    await this.saveRoom(room)
    await this.addPendingSync({
      id: `room-create-${room.id}`,
      type: 'room',
      action: 'create',
      data: room,
      timestamp: new Date(),
    })
  }

  async addPendingRoomUpdate(room: Room): Promise<void> {
    await this.saveRoom(room)
    await this.addPendingSync({
      id: `room-update-${room.id}`,
      type: 'room',
      action: 'update',
      data: room,
      timestamp: new Date(),
    })
  }

  async addPendingRoomDelete(id: string): Promise<void> {
    await this.deleteRoom(id)
    await this.addPendingSync({
      id: `room-delete-${id}`,
      type: 'room',
      action: 'delete',
      data: { id },
      timestamp: new Date(),
    })
  }

  async addPendingInvoice(invoice: Invoice): Promise<void> {
    await this.saveInvoice(invoice)
    await this.addPendingSync({
      id: `invoice-create-${invoice.id}`,
      type: 'invoice',
      action: 'create',
      data: invoice,
      timestamp: new Date(),
    })
  }

  async addPendingInvoiceUpdate(invoice: Invoice): Promise<void> {
    await this.saveInvoice(invoice)
    await this.addPendingSync({
      id: `invoice-update-${invoice.id}`,
      type: 'invoice',
      action: 'update',
      data: invoice,
      timestamp: new Date(),
    })
  }

  async addPendingInvoiceDelete(id: string): Promise<void> {
    await this.deleteInvoice(id)
    await this.addPendingSync({
      id: `invoice-delete-${id}`,
      type: 'invoice',
      action: 'delete',
      data: { id },
      timestamp: new Date(),
    })
  }

  private async addPendingSync(sync: PendingSync): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['pendingSync'], 'readwrite')
        const store = transaction.objectStore('pendingSync')
        const request = store.put(sync)

        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error adding pending sync:', error)
    }
  }

  async getPendingSync(): Promise<PendingSync[]> {
    if (typeof window === 'undefined') {
      return []
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['pendingSync'], 'readonly')
        const store = transaction.objectStore('pendingSync')
        const request = store.getAll()

        request.onsuccess = () => {
          const syncs = request.result.map((sync: any) => ({
            ...sync,
            timestamp: new Date(sync.timestamp),
          }))
          resolve(syncs)
        }
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error getting pending sync:', error)
      return []
    }
  }

  async clearPendingSync(): Promise<void> {
    if (typeof window === 'undefined') {
      return Promise.resolve()
    }

    try {
      const db = await this.ensureDB()
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['pendingSync'], 'readwrite')
        const store = transaction.objectStore('pendingSync')
        const request = store.clear()

        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
    } catch (error) {
      console.error('Error clearing pending sync:', error)
    }
  }

  // Đồng bộ các thay đổi pending lên Firebase
  async syncPendingChanges(firebaseService: FirebaseService): Promise<void> {
    const pendingChanges = await this.getPendingSync()
    
    for (const change of pendingChanges) {
      try {
        if (change.type === 'room') {
          switch (change.action) {
            case 'create':
              await firebaseService.addRoom(change.data)
              break
            case 'update':
              await firebaseService.updateRoom(change.data)
              break
            case 'delete':
              await firebaseService.deleteRoom(change.data.id)
              break
          }
        } else if (change.type === 'invoice') {
          switch (change.action) {
            case 'create':
              await firebaseService.addInvoice(change.data)
              break
            case 'update':
              await firebaseService.updateInvoice(change.data)
              break
            case 'delete':
              await firebaseService.deleteInvoice(change.data.id)
              break
          }
        }
      } catch (error) {
        console.error('Lỗi khi đồng bộ:', error)
        // Có thể log lỗi nhưng tiếp tục với các thay đổi khác
      }
    }

    // Xóa tất cả pending changes sau khi đồng bộ thành công
    await this.clearPendingSync()
  }
}
