'use client'

import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, Download, Printer } from 'lucide-react'
import { Invoice } from '@/types'
import { useToast } from '@/hooks/use-toast'
import html2canvas from 'html2canvas'

interface InvoiceViewerProps {
  invoice: Invoice
  onClose: () => void
}

export function InvoiceViewer({ invoice, onClose }: InvoiceViewerProps) {
  const { toast } = useToast()
  const invoiceRef = useRef<HTMLDivElement>(null)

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

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date)
  }

  // Xuất hóa đơn thành ảnh
  const exportAsImage = async () => {
    if (!invoiceRef.current) return

    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      })

      // Tạo link download
      const link = document.createElement('a')
      link.download = `hoa-don-${invoice.roomName}-${invoice.month}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()

      toast({
        title: "Thành công",
        description: "Đã xuất hóa đơn thành ảnh",
      })
    } catch (error) {
      console.error('Lỗi khi xuất ảnh:', error)
      toast({
        title: "Lỗi",
        description: "Không thể xuất hóa đơn thành ảnh",
        variant: "destructive",
      })
    }
  }

  // In hóa đơn
  const printInvoice = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const invoiceHtml = invoiceRef.current?.innerHTML || ''
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Hóa đơn ${invoice.roomName} - ${formatMonth(invoice.month)}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              color: #000;
              background: #fff;
            }
            .invoice-container { 
              max-width: 800px; 
              margin: 0 auto; 
              background: white;
              padding: 20px;
            }
            .header { 
              text-align: center; 
              margin-bottom: 30px; 
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
            }
            .info-grid { 
              display: grid; 
              grid-template-columns: 1fr 1fr; 
              gap: 20px; 
              margin-bottom: 20px; 
            }
            .calculation-table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 20px 0;
            }
            .calculation-table th, 
            .calculation-table td { 
              border: 1px solid #000; 
              padding: 10px; 
              text-align: left; 
            }
            .calculation-table th { 
              background-color: #f5f5f5; 
              font-weight: bold;
            }
            .total-row { 
              font-weight: bold; 
              background-color: #f0f0f0;
            }
            .status-badge { 
              display: inline-block; 
              padding: 5px 10px; 
              border-radius: 5px; 
              font-weight: bold;
            }
            .status-paid { 
              background-color: #d4edda; 
              color: #155724; 
            }
            .status-unpaid { 
              background-color: #f8d7da; 
              color: #721c24; 
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            ${invoiceHtml}
          </div>
        </body>
      </html>
    `)
    
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
    printWindow.close()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 no-print">
          <CardTitle>Xem hóa đơn</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={printInvoice}>
              <Printer className="h-4 w-4 mr-2" />
              In
            </Button>
            <Button variant="outline" size="sm" onClick={exportAsImage}>
              <Download className="h-4 w-4 mr-2" />
              Xuất ảnh
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Template hóa đơn đẹp */}
          <div ref={invoiceRef} className="bg-white p-8 space-y-6">
            {/* Header */}
            <div className="text-center border-b-2 border-gray-800 pb-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                HÓA ĐƠN TIỀN PHÒNG TRỌ
              </h1>
              <p className="text-lg text-gray-600">
                {formatMonth(invoice.month)}
              </p>
            </div>

            {/* Thông tin cơ bản */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-300 pb-1">
                  Thông tin phòng
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tên phòng:</span>
                    <span className="font-medium">{invoice.roomName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Người thuê:</span>
                    <span className="font-medium">{invoice.tenantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ngày tạo:</span>
                    <span className="font-medium">{formatDate(invoice.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-300 pb-1">
                  Trạng thái
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Tình trạng:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      invoice.status === 'paid' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {invoice.status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bảng tính toán chi tiết */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-300 pb-1">
                Chi tiết tính toán
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-3 text-left font-semibold">
                        Khoản mục
                      </th>
                      <th className="border border-gray-300 px-4 py-3 text-right font-semibold">
                        Số lượng
                      </th>
                      <th className="border border-gray-300 px-4 py-3 text-right font-semibold">
                        Đơn giá
                      </th>
                      <th className="border border-gray-300 px-4 py-3 text-right font-semibold">
                        Thành tiền
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 px-4 py-3">Tiền phòng</td>
                      <td className="border border-gray-300 px-4 py-3 text-right">1</td>
                      <td className="border border-gray-300 px-4 py-3 text-right">
                        {formatCurrency(invoice.roomPrice)}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-right font-medium">
                        {formatCurrency(invoice.roomPrice)}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-3">
                        Tiền điện
                        <div className="text-sm text-gray-500">
                          ({invoice.oldElectricNumber} → {invoice.newElectricNumber})
                        </div>
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-right">
                        {invoice.electricUsed} kWh
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-right">
                        {formatCurrency(invoice.totalElectricCost / invoice.electricUsed || 0)}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-right font-medium">
                        {formatCurrency(invoice.totalElectricCost)}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-3">Tiền nước</td>
                      <td className="border border-gray-300 px-4 py-3 text-right">1</td>
                      <td className="border border-gray-300 px-4 py-3 text-right">
                        {formatCurrency(invoice.waterCost)}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-right font-medium">
                        {formatCurrency(invoice.waterCost)}
                      </td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-gray-300 px-4 py-3 font-bold" colSpan={3}>
                        TỔNG CỘNG
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-right font-bold text-lg text-blue-600">
                        {formatCurrency(invoice.totalAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ghi chú */}
            <div className="space-y-4 border-t border-gray-200 pt-6">
              <div className="text-sm text-gray-600 space-y-1">
                <p>• Vui lòng thanh toán đúng hạn để tránh phát sinh phí phạt</p>
                <p>• Mọi thắc mắc xin liên hệ chủ trọ để được giải đáp</p>
                <p>• Hóa đơn này được tạo tự động bởi hệ thống quản lý khu trọ</p>
              </div>
              
              <div className="flex justify-between items-end pt-8">
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-16">Người thuê</div>
                  <div className="border-t border-gray-400 pt-2 min-w-[150px]">
                    <span className="font-medium">{invoice.tenantName}</span>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-16">Chủ trọ</div>
                  <div className="border-t border-gray-400 pt-2 min-w-[150px]">
                    <span className="font-medium">Ký tên</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-500 border-t border-gray-200 pt-4">
              Hóa đơn được tạo ngày {formatDate(new Date())} • 
              Hệ thống quản lý khu trọ
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
