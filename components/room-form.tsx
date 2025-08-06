'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X } from 'lucide-react'
import { useApp } from '@/contexts/app-context'
import { Room } from '@/types'
import { useToast } from '@/hooks/use-toast'

interface RoomFormProps {
  room?: Room | null
  onClose: () => void
}

export function RoomForm({ room, onClose }: RoomFormProps) {
  const { addRoom, updateRoom } = useApp()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    electricPrice: '',
    waterPrice: '',
    occupants: '',
    tenantName: '',
  })

  // Load dữ liệu khi edit
  useEffect(() => {
    if (room) {
      setFormData({
        name: room.name,
        price: room.price.toString(),
        electricPrice: room.electricPrice.toString(),
        waterPrice: room.waterPrice.toString(),
        occupants: room.occupants.toString(),
        tenantName: room.tenantName,
      })
    }
  }, [room])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (!formData.name.trim()) {
        toast({
          title: "Lỗi",
          description: "Vui lòng nhập tên phòng",
          variant: "destructive",
        })
        return
      }

      const roomData = {
        name: formData.name.trim(),
        price: parseInt(formData.price) || 0,
        electricPrice: parseInt(formData.electricPrice) || 0,
        waterPrice: parseInt(formData.waterPrice) || 0,
        occupants: parseInt(formData.occupants) || 0,
        tenantName: formData.tenantName.trim(),
      }

      if (room) {
        // Cập nhật phòng
        await updateRoom({
          ...room,
          ...roomData,
          updatedAt: new Date(),
        })
        toast({
          title: "Thành công",
          description: "Đã cập nhật thông tin phòng",
        })
      } else {
        // Thêm phòng mới
        await addRoom(roomData)
        toast({
          title: "Thành công",
          description: "Đã thêm phòng mới",
        })
      }

      onClose()
    } catch (error) {
      console.error('Lỗi khi lưu phòng:', error)
      toast({
        title: "Lỗi",
        description: "Không thể lưu thông tin phòng",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>
            {room ? 'Sửa thông tin phòng' : 'Thêm phòng mới'}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tên phòng *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="VD: Phòng 101"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tenantName">Tên người thuê</Label>
              <Input
                id="tenantName"
                name="tenantName"
                value={formData.tenantName}
                onChange={handleChange}
                placeholder="VD: Nguyễn Văn A"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Giá phòng (VNĐ)</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="occupants">Số người ở</Label>
                <Input
                  id="occupants"
                  name="occupants"
                  type="number"
                  value={formData.occupants}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="electricPrice">Giá điện (VNĐ/kWh)</Label>
                <Input
                  id="electricPrice"
                  name="electricPrice"
                  type="number"
                  value={formData.electricPrice}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="waterPrice">Giá nước (VNĐ)</Label>
                <Input
                  id="waterPrice"
                  name="waterPrice"
                  type="number"
                  value={formData.waterPrice}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? 'Đang lưu...' : (room ? 'Cập nhật' : 'Thêm mới')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
