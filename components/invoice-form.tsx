'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, Calculator } from 'lucide-react'
import { useApp } from '@/contexts/app-context'
import { Invoice, Room } from '@/types'
import { useToast } from '@/hooks/use-toast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface InvoiceFormProps {
  invoice?: Invoice | null
  onClose: () => void
}

export function InvoiceForm({ invoice, onClose }: InvoiceFormProps) {
  const { state, addInvoice, updateInvoice } = useApp()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)

  const [formData, setFormData] = useState({
    roomId: '',
    month: '',
    oldElectricNumber: '',
    newElectricNumber: '',
    waterCost: '',
    status: 'unpaid' as 'paid' | 'unpaid',
  })

  // Load dữ liệu khi edit
  useEffect(() => {
    if (invoice) {
      setFormData({
        roomId: invoice.roomId,
        month: invoice.month,
        oldElectricNumber: invoice.oldElectricNumber.toString(),
        newElectricNumber: invoice.newElectricNumber.toString(),
        waterCost: invoice.waterCost.toString(),
        status: invoice.status,
      })
      
      const room = state.rooms.find(r => r.id === invoice.roomId)
      setSelectedRoom(room || null)
    } else {
      // Set tháng hiện tại cho hóa đơn mới
      const now = new Date()
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      setFormData(prev => ({ ...prev, month: currentMonth }))
    }
  }, [invoice, state.rooms])

  // Cập nhật thông tin phòng khi chọn phòng
  useEffect(() => {
    if (formData.roomId) {
      const room = state.rooms.find(r => r.id === formData.roomId)
      setSelectedRoom(room || null)
      if (room && room.occupants && room.waterPrice) {
        const waterCost = room.occupants * room.waterPrice
        setFormData(prev => ({ ...prev, waterCost: waterCost.toString() }))
      }
    }
  }, [formData.roomId, state.rooms])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleRoomChange = (roomId: string) => {
    setFormData(prev => ({ ...prev, roomId }))
  }

  const handleStatusChange = (status: 'paid' | 'unpaid') => {
    setFormData(prev => ({ ...prev, status }))
  }

  // Tính toán tự động
  const calculateInvoice = () => {
    if (!selectedRoom) return null

    const oldElectric = parseInt(formData.oldElectricNumber) || 0
    const newElectric = parseInt(formData.newElectricNumber) || 0
    const waterCost = parseInt(formData.waterCost) || 0

    const electricUsed = Math.max(0, newElectric - oldElectric)
    const totalElectricCost = electricUsed * selectedRoom.electricPrice
    const totalAmount = selectedRoom.price + totalElectricCost + waterCost

    return {
      electricUsed,
      totalElectricCost,
      totalAmount,
    }
  }

  const calculation = calculateInvoice()

  // Tìm số điện cũ từ hóa đơn tháng trước
  const findPreviousElectricNumber = (roomId: string, currentMonth: string) => {
    const [year, month] = currentMonth.split('-').map(Number)
    const prevMonth = month === 1 ? 12 : month - 1
    const prevYear = month === 1 ? year - 1 : year
    const prevMonthStr = `${prevYear}-${String(prevMonth).padStart(2, '0')}`

    const prevInvoice = state.invoices.find(
      inv => inv.roomId === roomId && inv.month === prevMonthStr
    )

    return prevInvoice?.newElectricNumber || 0
  }

  // Tự động điền số điện cũ khi chọn phòng và tháng
  useEffect(() => {
    if (formData.roomId && formData.month && !invoice) {
      const prevElectric = findPreviousElectricNumber(formData.roomId, formData.month)
      setFormData(prev => ({
        ...prev,
        oldElectricNumber: prevElectric.toString()
      }))
    }
  }, [formData.roomId, formData.month, invoice, state.invoices])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (!selectedRoom) {
        toast({
          title: "Lỗi",
          description: "Vui lòng chọn phòng",
          variant: "destructive",
        })
        return
      }

      if (!formData.month) {
        toast({
          title: "Lỗi",
          description: "Vui lòng chọn tháng",
          variant: "destructive",
        })
        return
      }

      const newElectric = parseInt(formData.newElectricNumber) || 0
      const oldElectric = parseInt(formData.oldElectricNumber) || 0

      if (newElectric < oldElectric) {
        toast({
          title: "Lỗi",
          description: "Số điện mới không thể nhỏ hơn số điện cũ",
          variant: "destructive",
        })
        return
      }

      // Kiểm tra trùng lặp hóa đơn (trừ khi đang edit)
      const existingInvoice = state.invoices.find(
        inv => inv.roomId === formData.roomId && 
               inv.month === formData.month && 
               inv.id !== invoice?.id
      )

      if (existingInvoice) {
        toast({
          title: "Lỗi",
          description: "Đã có hóa đơn cho phòng này trong tháng đã chọn",
          variant: "destructive",
        })
        return
      }

      if (!calculation) return

      const invoiceData = {
        tenantName: selectedRoom.tenantName,
        roomName: selectedRoom.name,
        roomId: selectedRoom.id,
        roomPrice: selectedRoom.price,
        oldElectricNumber: oldElectric,
        newElectricNumber: newElectric,
        electricUsed: calculation.electricUsed,
        totalElectricCost: calculation.totalElectricCost,
        waterCost: parseInt(formData.waterCost) || 0,
        totalAmount: calculation.totalAmount,
        status: formData.status,
        month: formData.month,
      }

      if (invoice) {
        // Cập nhật hóa đơn
        await updateInvoice({
          ...invoice,
          ...invoiceData,
          updatedAt: new Date(),
        })
        toast({
          title: "Thành công",
          description: "Đã cập nhật hóa đơn",
        })
      } else {
        // Thêm hóa đơn mới
        await addInvoice(invoiceData)
        toast({
          title: "Thành công",
          description: "Đã tạo hóa đơn mới",
        })
      }

      onClose()
    } catch (error) {
      console.error('Lỗi khi lưu hóa đơn:', error)
      toast({
        title: "Lỗi",
        description: "Không thể lưu hóa đơn",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>
            {invoice ? 'Sửa hóa đơn' : 'Tạo hóa đơn mới'}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Thông tin cơ bản */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roomId">Phòng *</Label>
                <Select value={formData.roomId} onValueChange={handleRoomChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn phòng" />
                  </SelectTrigger>
                  <SelectContent>
                    {state.rooms.map(room => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name} - {room.tenantName || 'Trống'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="month">Tháng *</Label>
                <Input
                  id="month"
                  name="month"
                  type="month"
                  value={formData.month}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Thông tin phòng (hiển thị khi đã chọn phòng) */}
            {selectedRoom && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <h4 className="font-medium mb-2">Thông tin phòng</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Người thuê:</span>
                      <div>{selectedRoom.tenantName || 'Chưa có'}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Giá phòng:</span>
                      <div>{formatCurrency(selectedRoom.price)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Giá điện:</span>
                      <div>{formatCurrency(selectedRoom.electricPrice)}/kWh</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Giá nước:</span>
                      <div>{formatCurrency(selectedRoom.waterPrice)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Thông tin điện nước */}
            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Thông tin điện nước
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="oldElectricNumber">Số điện cũ</Label>
                  <Input
                    id="oldElectricNumber"
                    name="oldElectricNumber"
                    type="number"
                    value={formData.oldElectricNumber}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newElectricNumber">Số điện mới *</Label>
                  <Input
                    id="newElectricNumber"
                    name="newElectricNumber"
                    type="number"
                    value={formData.newElectricNumber}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="waterCost">Tiền nước (VNĐ)</Label>
                  <Input
                    id="waterCost"
                    name="waterCost"
                    type="number"
                    value={formData.waterCost}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Tính toán tự động */}
            {calculation && selectedRoom && (
              <Card className="bg-blue-50 dark:bg-blue-950/20">
                <CardContent className="p-4">
                  <h4 className="font-medium mb-3">Tính toán tự động</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Tiền phòng:</span>
                        <span className="font-medium">{formatCurrency(selectedRoom.price)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Điện tiêu thụ:</span>
                        <span className="font-medium">{calculation.electricUsed} kWh</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tiền điện:</span>
                        <span className="font-medium">{formatCurrency(calculation.totalElectricCost)}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Tiền nước:</span>
                        <span className="font-medium">{formatCurrency(parseInt(formData.waterCost) || 0)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="font-semibold">Tổng cộng:</span>
                        <span className="font-bold text-lg text-blue-600">
                          {formatCurrency(calculation.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Trạng thái thanh toán */}
            <div className="space-y-2">
              <Label>Trạng thái thanh toán</Label>
              <Select value={formData.status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unpaid">Chưa thanh toán</SelectItem>
                  <SelectItem value="paid">Đã thanh toán</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Buttons */}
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
                disabled={isSubmitting || !selectedRoom}
                className="flex-1"
              >
                {isSubmitting ? 'Đang lưu...' : (invoice ? 'Cập nhật' : 'Tạo hóa đơn')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
