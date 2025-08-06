'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { SettingsIcon, Database, Moon, Sun, FolderSyncIcon as Sync, Trash2, Download, Upload, Lock, LogOut, Key } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useApp } from '@/contexts/app-context'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'
import { PasswordChangeDialog } from './password-change-dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export function Settings() {
  const { theme, setTheme } = useTheme()
  const { state, syncData } = useApp()
  const { logout } = useAuth()
  const { toast } = useToast()
  const [isSyncing, setIsSyncing] = useState(false)
  const [showPasswordDialog, setShowPasswordDialog] = useState(false)

  // Firebase configuration
  const [firebaseConfig, setFirebaseConfig] = useState({
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  })

  // Load Firebase config từ localStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem('firebaseConfig')
    if (savedConfig) {
      setFirebaseConfig(JSON.parse(savedConfig))
    }
  }, [])

  const handleFirebaseConfigChange = (field: string, value: string) => {
    setFirebaseConfig(prev => ({ ...prev, [field]: value }))
  }

  const saveFirebaseConfig = () => {
    try {
      localStorage.setItem('firebaseConfig', JSON.stringify(firebaseConfig))
      toast({
        title: "Thành công",
        description: "Đã lưu cấu hình Firebase. Vui lòng tải lại trang để áp dụng.",
      })
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể lưu cấu hình Firebase",
        variant: "destructive",
      })
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)
    try {
      await syncData()
    } catch (error) {
      console.error('Lỗi đồng bộ:', error)
    } finally {
      setIsSyncing(false)
    }
  }

  const handleLogout = () => {
    logout()
    toast({
      title: "Đã đăng xuất",
      description: "Bạn đã đăng xuất khỏi hệ thống",
    })
  }

  // Export dữ liệu
  const exportData = () => {
    try {
      const data = {
        rooms: state.rooms,
        invoices: state.invoices,
        exportDate: new Date().toISOString(),
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json'
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `backup-khu-tro-${new Date().toISOString().split('T')[0]}.json`
      link.click()

      URL.revokeObjectURL(url)

      toast({
        title: "Thành công",
        description: "Đã xuất dữ liệu thành công",
      })
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể xuất dữ liệu",
        variant: "destructive",
      })
    }
  }

  // Import dữ liệu
  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        
        // Validate data structure
        if (!data.rooms || !data.invoices) {
          throw new Error('Invalid data format')
        }

        // Confirm import
        if (confirm('Bạn có chắc chắn muốn nhập dữ liệu này? Dữ liệu hiện tại sẽ bị ghi đè.')) {
          // TODO: Implement import logic
          toast({
            title: "Thông báo",
            description: "Tính năng nhập dữ liệu sẽ được cập nhật trong phiên bản tiếp theo",
          })
        }
      } catch (error) {
        toast({
          title: "Lỗi",
          description: "File dữ liệu không hợp lệ",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
  }

  // Xóa tất cả dữ liệu
  const clearAllData = () => {
    try {
      localStorage.clear()
      // Clear IndexedDB
      indexedDB.deleteDatabase('BoardingHouseDB')
      
      toast({
        title: "Thành công",
        description: "Đã xóa tất cả dữ liệu. Vui lòng tải lại trang.",
      })
      
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể xóa dữ liệu",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <SettingsIcon className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Cấu hình</h1>
      </div>

      {/* Bảo mật */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Bảo mật
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Thay đổi mật khẩu</Label>
              <p className="text-sm text-muted-foreground">
                Thay đổi mật khẩu đăng nhập vào ứng dụng
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowPasswordDialog(true)}
            >
              <Key className="h-4 w-4 mr-2" />
              Đổi mật khẩu
            </Button>
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Đăng xuất</Label>
              <p className="text-sm text-muted-foreground">
                Đăng xuất khỏi ứng dụng và xóa phiên đăng nhập
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <LogOut className="h-4 w-4 mr-2" />
                  Đăng xuất
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Xác nhận đăng xuất</AlertDialogTitle>
                  <AlertDialogDescription>
                    Bạn có chắc chắn muốn đăng xuất? Bạn sẽ cần nhập lại mật khẩu để truy cập ứng dụng.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout}>
                    Đăng xuất
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      {/* Đồng bộ dữ liệu */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sync className="h-5 w-5" />
            Đồng bộ dữ liệu
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Trạng thái mạng</Label>
              <p className="text-sm text-muted-foreground">
                {state.isOffline ? 'Offline' : 'Online'} • 
                Lần đồng bộ cuối: {state.lastSync ? 
                  new Date(state.lastSync).toLocaleString('vi-VN') : 
                  'Chưa đồng bộ'
                }
              </p>
            </div>
            <Button 
              onClick={handleSync} 
              disabled={isSyncing || state.isOffline}
              size="sm"
            >
              {isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cấu hình Firebase */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Cấu hình Firebase
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={firebaseConfig.apiKey}
                onChange={(e) => handleFirebaseConfigChange('apiKey', e.target.value)}
                placeholder="Nhập Firebase API Key"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="authDomain">Auth Domain</Label>
              <Input
                id="authDomain"
                value={firebaseConfig.authDomain}
                onChange={(e) => handleFirebaseConfigChange('authDomain', e.target.value)}
                placeholder="your-project.firebaseapp.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="projectId">Project ID</Label>
              <Input
                id="projectId"
                value={firebaseConfig.projectId}
                onChange={(e) => handleFirebaseConfigChange('projectId', e.target.value)}
                placeholder="your-project-id"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="storageBucket">Storage Bucket</Label>
              <Input
                id="storageBucket"
                value={firebaseConfig.storageBucket}
                onChange={(e) => handleFirebaseConfigChange('storageBucket', e.target.value)}
                placeholder="your-project.appspot.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="messagingSenderId">Messaging Sender ID</Label>
              <Input
                id="messagingSenderId"
                value={firebaseConfig.messagingSenderId}
                onChange={(e) => handleFirebaseConfigChange('messagingSenderId', e.target.value)}
                placeholder="123456789"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="appId">App ID</Label>
              <Input
                id="appId"
                value={firebaseConfig.appId}
                onChange={(e) => handleFirebaseConfigChange('appId', e.target.value)}
                placeholder="1:123456789:web:abcdef"
              />
            </div>
          </div>
          
          <Button onClick={saveFirebaseConfig} className="w-full">
            Lưu cấu hình Firebase
          </Button>
        </CardContent>
      </Card>

      {/* Sao lưu và khôi phục */}
      <Card>
        <CardHeader>
          <CardTitle>Sao lưu và khôi phục</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button onClick={exportData} variant="outline" className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Xuất dữ liệu
            </Button>
            
            <div>
              <input
                type="file"
                accept=".json"
                onChange={importData}
                className="hidden"
                id="import-file"
              />
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => document.getElementById('import-file')?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Nhập dữ liệu
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Thống kê */}
      <Card>
        <CardHeader>
          <CardTitle>Thống kê hệ thống</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{state.rooms.length}</div>
              <p className="text-sm text-muted-foreground">Phòng trọ</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{state.invoices.length}</div>
              <p className="text-sm text-muted-foreground">Hóa đơn</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {state.invoices.filter(inv => inv.status === 'unpaid').length}
              </div>
              <p className="text-sm text-muted-foreground">Chưa thanh toán</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {state.rooms.filter(room => room.tenantName).length}
              </div>
              <p className="text-sm text-muted-foreground">Phòng đã thuê</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Xóa dữ liệu */}
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Vùng nguy hiểm
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Xóa tất cả dữ liệu bao gồm phòng trọ, hóa đơn và cấu hình. 
              Hành động này không thể hoàn tác.
            </p>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Xóa tất cả dữ liệu
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Xác nhận xóa tất cả dữ liệu</AlertDialogTitle>
                  <AlertDialogDescription>
                    Bạn có chắc chắn muốn xóa tất cả dữ liệu? Bao gồm:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>{state.rooms.length} phòng trọ</li>
                      <li>{state.invoices.length} hóa đơn</li>
                      <li>Tất cả cấu hình hệ thống</li>
                    </ul>
                    <br />
                    <strong>Hành động này không thể hoàn tác!</strong>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={clearAllData}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Xóa tất cả
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      {/* Dialog thay đổi mật khẩu */}
      {showPasswordDialog && (
        <PasswordChangeDialog onClose={() => setShowPasswordDialog(false)} />
      )}
    </div>
  )
}
