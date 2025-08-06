'use client'

import { useState, useEffect } from 'react'
import { BottomNavigation } from '@/components/bottom-navigation'
import { RoomManagement } from '@/components/room-management'
import { InvoiceManagement } from '@/components/invoice-management'
import { Settings } from '@/components/settings'
import { LoginScreen } from '@/components/login-screen'
import { useApp } from '@/contexts/app-context'
import { useAuth } from '@/contexts/auth-context'
import { Loader2 } from 'lucide-react'

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('rooms')
  const { isLoading, isOffline } = useApp()
  const { state: authState, login } = useAuth()

  // Đăng ký Service Worker cho PWA
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration)
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError)
        })
    }
  }, [])

  // Hiển thị loading khi đang kiểm tra trạng thái xác thực
  if (authState.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Đang kiểm tra xác thực...</span>
      </div>
    )
  }

  // Hiển thị màn hình đăng nhập nếu chưa xác thực
  if (!authState.isAuthenticated) {
    return <LoginScreen onLogin={login} />
  }

  // Hiển thị loading khi đang tải dữ liệu ứng dụng
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Đang tải dữ liệu...</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Hiển thị trạng thái offline */}
      {isOffline && (
        <div className="bg-orange-500 text-white text-center py-2 text-sm">
          Đang hoạt động offline - Dữ liệu sẽ được đồng bộ khi có mạng
        </div>
      )}

      {/* Nội dung chính */}
      <main className="container mx-auto px-4 py-6">
        {activeTab === 'rooms' && <RoomManagement />}
        {activeTab === 'invoices' && <InvoiceManagement />}
        {activeTab === 'settings' && <Settings />}
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
