'use client'

import { useState } from 'react'
import { Plus, Search, Edit, Trash2, Users, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RoomForm } from './room-form'
import { useApp } from '@/contexts/app-context'
import { Room } from '@/types'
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

export function RoomManagement() {
  const { state, deleteRoom } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)

  // Lọc phòng theo từ khóa tìm kiếm
  const filteredRooms = state.rooms.filter(room =>
    room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.tenantName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEdit = (room: Room) => {
    setEditingRoom(room)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    await deleteRoom(id)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingRoom(null)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Quản lý phòng trọ</h1>
          <p className="text-muted-foreground">
            Tổng cộng {state.rooms.length} phòng
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Thêm phòng mới
        </Button>
      </div>

      {/* Tìm kiếm */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Tìm kiếm theo tên phòng hoặc người thuê..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Danh sách phòng */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredRooms.map((room) => (
          <Card key={room.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{room.name}</CardTitle>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(room)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                          Bạn có chắc chắn muốn xóa phòng "{room.name}"? 
                          Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(room.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Xóa
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{room.tenantName || 'Chưa có người thuê'}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Giá phòng:</span>
                  <div className="font-medium">{formatCurrency(room.price)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Số người:</span>
                  <div className="font-medium">{room.occupants} người</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Giá điện:</span>
                  <div className="font-medium">{formatCurrency(room.electricPrice)}/kWh</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Giá nước:</span>
                  <div className="font-medium">{formatCurrency(room.waterPrice)}</div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <Badge variant={room.tenantName ? "default" : "secondary"}>
                  {room.tenantName ? "Đã thuê" : "Trống"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Hiển thị khi không có kết quả tìm kiếm */}
      {filteredRooms.length === 0 && searchTerm && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            Không tìm thấy phòng nào với từ khóa "{searchTerm}"
          </p>
        </div>
      )}

      {/* Hiển thị khi chưa có phòng nào */}
      {state.rooms.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <Home className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">Chưa có phòng trọ nào</h3>
          <p className="text-muted-foreground mb-4">
            Bắt đầu bằng cách thêm phòng trọ đầu tiên của bạn
          </p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Thêm phòng mới
          </Button>
        </div>
      )}

      {/* Form thêm/sửa phòng */}
      {showForm && (
        <RoomForm
          room={editingRoom}
          onClose={handleCloseForm}
        />
      )}
    </div>
  )
}
