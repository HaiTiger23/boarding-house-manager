'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface AuthState {
  isAuthenticated: boolean
  isLoading: boolean
}

interface AuthContextType {
  state: AuthState
  login: () => void
  logout: () => void
  changePassword: (newPassword: string) => void
  getCurrentPassword: () => string
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
  })

  // Kiểm tra trạng thái đăng nhập khi khởi tạo
  useEffect(() => {
    // Chỉ chạy trên client-side
    if (typeof window !== 'undefined') {
      checkAuthStatus()
    } else {
      // Server-side: set loading false
      setState({
        isAuthenticated: false,
        isLoading: false,
      })
    }
  }, [])

  const checkAuthStatus = () => {
    try {
      const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
      const loginTime = localStorage.getItem('loginTime')
      
      if (isAuthenticated && loginTime) {
        const loginDate = new Date(loginTime)
        const now = new Date()
        const hoursDiff = (now.getTime() - loginDate.getTime()) / (1000 * 60 * 60)
        
        // Phiên đăng nhập hết hạn sau 24 giờ
        if (hoursDiff > 24) {
          logout()
        } else {
          setState({
            isAuthenticated: true,
            isLoading: false,
          })
        }
      } else {
        setState({
          isAuthenticated: false,
          isLoading: false,
        })
      }
    } catch (error) {
      console.error('Lỗi khi kiểm tra trạng thái đăng nhập:', error)
      setState({
        isAuthenticated: false,
        isLoading: false,
      })
    }
  }

  const login = () => {
    setState({
      isAuthenticated: true,
      isLoading: false,
    })
  }

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('loginTime')
    }
    setState({
      isAuthenticated: false,
      isLoading: false,
    })
  }

  const changePassword = (newPassword: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('customPassword', newPassword)
    }
  }

  const getCurrentPassword = () => {
    if (typeof window === 'undefined') {
      return '123123' // Default password for server-side
    }
    return localStorage.getItem('customPassword') || '123123'
  }

  const value = {
    state,
    login,
    logout,
    changePassword,
    getCurrentPassword,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
