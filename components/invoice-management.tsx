'use client'

import { useState } from 'react'
import { Plus, Search, Edit, Trash2, Download, Eye, Filter, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { InvoiceForm } from './invoice-form'
import { InvoiceViewer } from './invoice-viewer'
import { useApp } from '@/contexts/app-context'
import { Invoice } from '@/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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

export function InvoiceManagement() {
  const { state, deleteInvoice } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [monthFilter, setMonthFilter] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null)

  // Lấy danh sách tháng duy nhất từ hóa đơn
  const availableMonths = Array.from(
    new Set(state.invoices.map(invoice => invoice.month))
  ).sort().reverse()

  // Lọc hóa đơn
  const filteredInvoices = state.invoices.filter(invoice => {
    const matchesSearch = 
      invoice.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.roomName.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    const matchesMonth = monthFilter === 'all' || invoice.month === monthFilter

    return matchesSearch && matchesStatus && matchesMonth
  })

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    await deleteInvoice(id)
  }

  const handleView = (invoice: Invoice) => {
    setViewingInvoice(invoice)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingInvoice(null)
  }

  const handleCloseViewer = () => {
    setViewingInvoice(null)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  const formatMonth = (month: string) => {
    const [year, monthNum] = month.split('-')
    return `Tháng ${monthNum}/${year}`
  }

  // Thống kê tổng quan
  const totalAmount = filteredInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0)
  const paidAmount = filteredInvoices
    .filter(invoice => invoice.status === 'paid')
    .reduce((sum, invoice) => sum + invoice.totalAmount, 0)
  const unpaidCount = filteredInvoices.filter(invoice => invoice.status === 'unpaid').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Quản lý hóa đơn</h1>
          <p className="text-muted-foreground">
            Tổng cộng {state.invoices.length} hóa đơn
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Tạo hóa đơn mới
        </Button>
      </div>

      {/* Thống kê tổng quan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(paidAmount)}
            </div>
            <p className="text-sm text-muted-foreground">Đã thu</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(totalAmount - paidAmount)}
            </div>
            <p className="text-sm text-muted-foreground">Chưa thu</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">
              {unpaidCount}
            </div>
            <p className="text-sm text-muted-foreground">Hóa đơn chưa thanh toán</p>
          </CardContent>
        </Card>
      </div>

      {/* Bộ lọc và tìm kiếm */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Tìm kiếm theo tên người thuê hoặc phòng..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              <SelectItem value="paid">Đã thanh toán</SelectItem>
              <SelectItem value="unpaid">Chưa thanh toán</SelectItem>
            </SelectContent>
          </Select>

          <Select value={monthFilter} onValueChange={setMonthFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Tháng" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả tháng</SelectItem>
              {availableMonths.map(month => (
                <SelectItem key={month} value={month}>
                  {formatMonth(month)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Danh sách hóa đơn */}
      <div className="space-y-4">
        {filteredInvoices.map((invoice) => (
          <Card key={invoice.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{invoice.roomName}</h3>
                    <Badge variant={invoice.status === 'paid' ? 'default' : 'destructive'}>
                      {invoice.status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    <p>Người thuê: {invoice.tenantName}</p>
                    <p>Tháng: {formatMonth(invoice.month)}</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Tiền phòng:</span>
                      <div className="font-medium">{formatCurrency(invoice.roomPrice)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Tiền điện:</span>
                      <div className="font-medium">{formatCurrency(invoice.totalElectricCost)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Tiền nước:</span>
                      <div className="font-medium">{formatCurrency(invoice.waterCost)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Tổng cộng:</span>
                      <div className="font-bold text-lg">{formatCurrency(invoice.totalAmount)}</div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleView(invoice)}
                    title="Xem hóa đơn"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(invoice)}
                    title="Sửa hóa đơn"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" title="Xóa hóa đơn">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                          Bạn có chắc chắn muốn xóa hóa đơn của phòng "{invoice.roomName}" 
                          tháng {formatMonth(invoice.month)}? Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(invoice.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Xóa
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Hiển thị khi không có kết quả */}
      {filteredInvoices.length === 0 && (searchTerm || statusFilter !== 'all' || monthFilter !== 'all') && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            Không tìm thấy hóa đơn nào phù hợp với bộ lọc
          </p>
        </div>
      )}

      {/* Hiển thị khi chưa có hóa đơn nào */}
      {state.invoices.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <FileText className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">Chưa có hóa đơn nào</h3>
          <p className="text-muted-foreground mb-4">
            Bắt đầu bằng cách tạo hóa đơn đầu tiên
          </p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tạo hóa đơn mới
          </Button>
        </div>
      )}

      {/* Form thêm/sửa hóa đơn */}
      {showForm && (
        <InvoiceForm
          invoice={editingInvoice}
          onClose={handleCloseForm}
        />
      )}

      {/* Viewer xem hóa đơn */}
      {viewingInvoice && (
        <InvoiceViewer
          invoice={viewingInvoice}
          onClose={handleCloseViewer}
        />
      )}
    </div>
  )
}
