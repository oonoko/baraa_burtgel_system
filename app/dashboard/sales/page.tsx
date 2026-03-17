'use client'

import { useState, useEffect, useMemo } from 'react'
import { Plus, Eye, MoreHorizontal, XCircle, Search, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { DataTable } from '@/components/data-table'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { useAuth } from '@/lib/auth-context'
import {
  getSales,
  setSales,
  getProducts,
  setProducts,
  getCustomers,
  setCustomers,
  getInventoryMovements,
  setInventoryMovements,
  getCustomerById,
  getProductById,
  getUserById,
  generateId,
  generateSaleNo,
} from '@/lib/storage'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getPaymentMethodName,
  getPaymentStatusName,
  getSaleStatusName,
} from '@/lib/formatters'
import type { Sale, SaleItem, Product, Customer, InventoryMovement } from '@/lib/types'
import { toast } from 'sonner'

export default function SalesPage() {
  const { user, hasPermission } = useAuth()
  const [sales, setSalesState] = useState<Sale[]>([])
  const [products, setProductsState] = useState<Product[]>([])
  const [customers, setCustomersState] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<string>('all')
  const [filterDateFrom, setFilterDateFrom] = useState<string>('')
  const [filterDateTo, setFilterDateTo] = useState<string>('')

  // New sale form
  const [newSaleData, setNewSaleData] = useState({
    customerId: '',
    paymentMethod: 'cash' as 'cash' | 'bank' | 'card' | 'credit' | 'other',
    paymentStatus: 'paid' as 'paid' | 'partial' | 'unpaid',
    discount: 0,
    paidAmount: 0,
    note: '',
    items: [] as { productId: string; quantity: number; unitPrice: number }[],
  })

  const canCreate = hasPermission('create_sales')
  const canManage = hasPermission('manage_sales')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const salesData = getSales()
    const productsData = getProducts()
    const customersData = getCustomers()

    // Filter sales by user if seller
    const filteredSales =
      user?.role === 'seller' ? salesData.filter((s) => s.createdBy === user.id) : salesData

    setSalesState(filteredSales)
    setProductsState(productsData.filter((p) => p.status === 'active'))
    setCustomersState(customersData.filter((c) => c.status === 'active'))
    setIsLoading(false)
  }

  const resetNewSaleForm = () => {
    setNewSaleData({
      customerId: '',
      paymentMethod: 'cash',
      paymentStatus: 'paid',
      discount: 0,
      paidAmount: 0,
      note: '',
      items: [],
    })
  }

  const openCreateDialog = () => {
    resetNewSaleForm()
    setIsCreateDialogOpen(true)
  }

  const openViewDialog = (sale: Sale) => {
    setSelectedSale(sale)
    setIsViewDialogOpen(true)
  }

  const openCancelDialog = (sale: Sale) => {
    setSelectedSale(sale)
    setIsCancelDialogOpen(true)
  }

  // Calculate sale totals
  const saleCalculations = useMemo(() => {
    const subtotal = newSaleData.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    )
    const total = subtotal - newSaleData.discount
    const due = total - newSaleData.paidAmount

    return { subtotal, total, due }
  }, [newSaleData.items, newSaleData.discount, newSaleData.paidAmount])

  // Add item to sale
  const addItemToSale = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return

    const existingIndex = newSaleData.items.findIndex((i) => i.productId === productId)
    if (existingIndex >= 0) {
      // Increment quantity
      const newItems = [...newSaleData.items]
      newItems[existingIndex].quantity += 1
      setNewSaleData({ ...newSaleData, items: newItems })
    } else {
      setNewSaleData({
        ...newSaleData,
        items: [
          ...newSaleData.items,
          { productId, quantity: 1, unitPrice: product.salePrice },
        ],
      })
    }
  }

  const updateItemQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(index)
      return
    }
    const newItems = [...newSaleData.items]
    newItems[index].quantity = quantity
    setNewSaleData({ ...newSaleData, items: newItems })
  }

  const removeItem = (index: number) => {
    const newItems = newSaleData.items.filter((_, i) => i !== index)
    setNewSaleData({ ...newSaleData, items: newItems })
  }

  // Create new sale
  const handleCreateSale = () => {
    if (newSaleData.items.length === 0) {
      toast.error('Бараа нэмнэ үү')
      return
    }

    // Check stock availability
    for (const item of newSaleData.items) {
      const product = getProductById(item.productId)
      if (!product) {
        toast.error('Бараа олдсонгүй')
        return
      }
      if (product.currentStock < item.quantity) {
        toast.error(`${product.name} барааны үлдэгдэл хүрэлцэхгүй байна (${product.currentStock} байна)`)
        return
      }
    }

    const now = new Date().toISOString()
    const saleNo = generateSaleNo()

    // Create sale items with profit calculation
    const saleItems: SaleItem[] = newSaleData.items.map((item, index) => {
      const product = getProductById(item.productId)!
      const lineTotal = item.unitPrice * item.quantity
      const profitAmount = (item.unitPrice - product.costPrice) * item.quantity

      return {
        id: `${saleNo}-item-${index}`,
        saleId: saleNo,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        costPriceAtSale: product.costPrice,
        lineTotal,
        profitAmount,
      }
    })

    const subtotal = saleItems.reduce((sum, item) => sum + item.lineTotal, 0)
    const totalAmount = subtotal - newSaleData.discount
    const dueAmount = totalAmount - newSaleData.paidAmount

    // Determine payment status
    let paymentStatus: 'paid' | 'partial' | 'unpaid' = 'unpaid'
    if (newSaleData.paidAmount >= totalAmount) {
      paymentStatus = 'paid'
    } else if (newSaleData.paidAmount > 0) {
      paymentStatus = 'partial'
    }

    const newSale: Sale = {
      id: generateId(),
      saleNo,
      customerId: newSaleData.customerId || undefined,
      saleDate: now,
      paymentMethod: newSaleData.paymentMethod,
      paymentStatus,
      subtotal,
      discount: newSaleData.discount,
      totalAmount,
      paidAmount: newSaleData.paidAmount,
      dueAmount: Math.max(0, dueAmount),
      status: 'completed',
      note: newSaleData.note || undefined,
      createdBy: user?.id || '',
      createdAt: now,
      updatedAt: now,
      items: saleItems,
    }

    // Update product stock and create inventory movements
    const currentProducts = getProducts()
    const currentMovements = getInventoryMovements()
    const newMovements: InventoryMovement[] = []

    const updatedProducts = currentProducts.map((product) => {
      const saleItem = saleItems.find((i) => i.productId === product.id)
      if (!saleItem) return product

      const newStock = product.currentStock - saleItem.quantity

      newMovements.push({
        id: generateId(),
        productId: product.id,
        type: 'sale',
        quantityIn: 0,
        quantityOut: saleItem.quantity,
        balanceAfter: newStock,
        referenceType: 'sale',
        referenceId: newSale.id,
        note: `Борлуулалт: ${saleNo}`,
        createdBy: user?.id || '',
        createdAt: now,
      })

      return { ...product, currentStock: newStock, updatedAt: now }
    })

    // Save all changes
    const allSales = getSales()
    setSales([newSale, ...allSales])
    setProducts(updatedProducts)
    setInventoryMovements([...currentMovements, ...newMovements])

    // Reload data
    loadData()
    setIsCreateDialogOpen(false)
    toast.success(`Борлуулалт ${saleNo} амжилттай бүртгэгдлээ`)
  }

  // Cancel sale
  const handleCancelSale = () => {
    if (!selectedSale || selectedSale.status !== 'completed') return

    const now = new Date().toISOString()

    // Restore stock
    const currentProducts = getProducts()
    const currentMovements = getInventoryMovements()
    const newMovements: InventoryMovement[] = []

    const updatedProducts = currentProducts.map((product) => {
      const saleItem = selectedSale.items.find((i) => i.productId === product.id)
      if (!saleItem) return product

      const newStock = product.currentStock + saleItem.quantity

      newMovements.push({
        id: generateId(),
        productId: product.id,
        type: 'cancel',
        quantityIn: saleItem.quantity,
        quantityOut: 0,
        balanceAfter: newStock,
        referenceType: 'sale',
        referenceId: selectedSale.id,
        note: `Борлуулалт цуцлагдсан: ${selectedSale.saleNo}`,
        createdBy: user?.id || '',
        createdAt: now,
      })

      return { ...product, currentStock: newStock, updatedAt: now }
    })

    // Update sale status
    const allSales = getSales()
    const updatedSales = allSales.map((s) =>
      s.id === selectedSale.id ? { ...s, status: 'cancelled' as const, updatedAt: now } : s
    )

    // Save changes
    setSales(updatedSales)
    setProducts(updatedProducts)
    setInventoryMovements([...currentMovements, ...newMovements])

    loadData()
    setIsCancelDialogOpen(false)
    toast.success('Борлуулалт амжилттай цуцлагдлаа')
  }

  // Filter sales
  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      if (filterStatus !== 'all' && sale.status !== filterStatus) return false
      if (filterPaymentStatus !== 'all' && sale.paymentStatus !== filterPaymentStatus) return false
      if (filterDateFrom && new Date(sale.saleDate) < new Date(filterDateFrom)) return false
      if (filterDateTo && new Date(sale.saleDate) > new Date(filterDateTo + 'T23:59:59')) return false
      return true
    })
  }, [sales, filterStatus, filterPaymentStatus, filterDateFrom, filterDateTo])

  const columns = [
    {
      key: 'saleNo',
      header: 'Дугаар',
      cell: (sale: Sale) => <span className="font-medium">{sale.saleNo}</span>,
    },
    {
      key: 'date',
      header: 'Огноо',
      cell: (sale: Sale) => formatDate(sale.saleDate),
    },
    {
      key: 'customer',
      header: 'Харилцагч',
      cell: (sale: Sale) => {
        const customer = sale.customerId ? getCustomerById(sale.customerId) : null
        return customer?.name || 'Жижиглэн'
      },
    },
    {
      key: 'items',
      header: 'Бараа',
      cell: (sale: Sale) => `${sale.items.length} төрөл`,
    },
    {
      key: 'total',
      header: 'Дүн',
      cell: (sale: Sale) => formatCurrency(sale.totalAmount),
    },
    {
      key: 'paymentStatus',
      header: 'Төлбөр',
      cell: (sale: Sale) => (
        <Badge
          variant={
            sale.paymentStatus === 'paid'
              ? 'default'
              : sale.paymentStatus === 'partial'
              ? 'secondary'
              : 'destructive'
          }
        >
          {getPaymentStatusName(sale.paymentStatus)}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Төлөв',
      cell: (sale: Sale) => (
        <Badge variant={sale.status === 'completed' ? 'outline' : 'destructive'}>
          {getSaleStatusName(sale.status)}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (sale: Sale) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openViewDialog(sale)}>
              <Eye className="mr-2 h-4 w-4" />
              Харах
            </DropdownMenuItem>
            {canManage && sale.status === 'completed' && (
              <DropdownMenuItem onClick={() => openCancelDialog(sale)} className="text-destructive">
                <XCircle className="mr-2 h-4 w-4" />
                Цуцлах
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Борлуулалт</h1>
          <p className="text-muted-foreground">Борлуулалтын жагсаалт ба бүртгэл</p>
        </div>
        {canCreate && (
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Шинэ борлуулалт
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Төлөв" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Бүх төлөв</SelectItem>
            <SelectItem value="completed">Гүйцэтгэсэн</SelectItem>
            <SelectItem value="cancelled">Цуцлагдсан</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPaymentStatus} onValueChange={setFilterPaymentStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Төлбөр" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Бүх төлбөр</SelectItem>
            <SelectItem value="paid">Төлөгдсөн</SelectItem>
            <SelectItem value="partial">Хэсэгчилсэн</SelectItem>
            <SelectItem value="unpaid">Төлөгдөөгүй</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            placeholder="Эхлэх"
            value={filterDateFrom}
            onChange={(e) => setFilterDateFrom(e.target.value)}
            className="w-[150px]"
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="date"
            placeholder="Дуусах"
            value={filterDateTo}
            onChange={(e) => setFilterDateTo(e.target.value)}
            className="w-[150px]"
          />
        </div>
      </div>

      <DataTable
        data={filteredSales}
        columns={columns}
        searchPlaceholder="Дугаараар хайх..."
        searchKeys={['saleNo'] as (keyof Sale)[]}
        emptyMessage="Борлуулалт олдсонгүй"
      />

      {/* Create Sale Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Шинэ борлуулалт</DialogTitle>
            <DialogDescription>Борлуулалтын мэдээлэл оруулна уу</DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-4 lg:grid-cols-2">
            {/* Left: Product selection */}
            <div className="space-y-4">
              <div>
                <FieldLabel>Бараа сонгох</FieldLabel>
                <Select onValueChange={addItemToSale}>
                  <SelectTrigger>
                    <SelectValue placeholder="Бараа хайх..." />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id} disabled={product.currentStock === 0}>
                        {product.name} - {formatCurrency(product.salePrice)} ({product.currentStock} ширхэг)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Selected items */}
              <div className="space-y-2">
                <FieldLabel>Сонгосон бараа ({newSaleData.items.length})</FieldLabel>
                {newSaleData.items.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Бараа сонгоогүй байна
                  </p>
                ) : (
                  <div className="space-y-2">
                    {newSaleData.items.map((item, index) => {
                      const product = products.find((p) => p.id === item.productId)
                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <div className="flex-1">
                            <div className="font-medium">{product?.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {formatCurrency(item.unitPrice)} x {item.quantity} ={' '}
                              {formatCurrency(item.unitPrice * item.quantity)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="1"
                              max={product?.currentStock}
                              value={item.quantity}
                              onChange={(e) => updateItemQuantity(index, Number(e.target.value))}
                              className="w-20"
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(index)}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Sale details */}
            <div className="space-y-4">
              <Field>
                <FieldLabel>Харилцагч</FieldLabel>
                <Select
                  value={newSaleData.customerId}
                  onValueChange={(value) => setNewSaleData({ ...newSaleData, customerId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Жижиглэн худалдаа" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Жижиглэн худалдаа</SelectItem>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} {customer.phone ? `(${customer.phone})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Төлбөрийн хэлбэр</FieldLabel>
                <Select
                  value={newSaleData.paymentMethod}
                  onValueChange={(value) =>
                    setNewSaleData({
                      ...newSaleData,
                      paymentMethod: value as 'cash' | 'bank' | 'card' | 'credit' | 'other',
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Бэлэн</SelectItem>
                    <SelectItem value="bank">Данс</SelectItem>
                    <SelectItem value="card">Карт</SelectItem>
                    <SelectItem value="credit">Зээл</SelectItem>
                    <SelectItem value="other">Бусад</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Хөнгөлөлт</FieldLabel>
                <Input
                  type="number"
                  min="0"
                  value={newSaleData.discount || ''}
                  onChange={(e) =>
                    setNewSaleData({ ...newSaleData, discount: Number(e.target.value) || 0 })
                  }
                  placeholder="0"
                />
              </Field>

              <Field>
                <FieldLabel>Төлсөн дүн</FieldLabel>
                <Input
                  type="number"
                  min="0"
                  value={newSaleData.paidAmount || ''}
                  onChange={(e) =>
                    setNewSaleData({ ...newSaleData, paidAmount: Number(e.target.value) || 0 })
                  }
                  placeholder="0"
                />
              </Field>

              <Field>
                <FieldLabel>Тэмдэглэл</FieldLabel>
                <Textarea
                  placeholder="Нэмэлт мэдээлэл"
                  value={newSaleData.note}
                  onChange={(e) => setNewSaleData({ ...newSaleData, note: e.target.value })}
                />
              </Field>

              <Separator />

              {/* Summary */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Дүн:</span>
                  <span>{formatCurrency(saleCalculations.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Хөнгөлөлт:</span>
                  <span>-{formatCurrency(newSaleData.discount)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Нийт:</span>
                  <span>{formatCurrency(saleCalculations.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Төлсөн:</span>
                  <span>{formatCurrency(newSaleData.paidAmount)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Үлдэгдэл:</span>
                  <span className={saleCalculations.due > 0 ? 'text-destructive' : ''}>
                    {formatCurrency(Math.max(0, saleCalculations.due))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Болих
            </Button>
            <Button onClick={handleCreateSale}>Хадгалах</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Sale Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Борлуулалт #{selectedSale?.saleNo}</DialogTitle>
            <DialogDescription>
              {selectedSale && formatDateTime(selectedSale.saleDate)}
            </DialogDescription>
          </DialogHeader>

          {selectedSale && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="text-sm text-muted-foreground">Харилцагч</span>
                  <p className="font-medium">
                    {selectedSale.customerId
                      ? getCustomerById(selectedSale.customerId)?.name
                      : 'Жижиглэн'}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Төлбөрийн хэлбэр</span>
                  <p className="font-medium">{getPaymentMethodName(selectedSale.paymentMethod)}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Төлбөрийн төлөв</span>
                  <p>
                    <Badge
                      variant={
                        selectedSale.paymentStatus === 'paid'
                          ? 'default'
                          : selectedSale.paymentStatus === 'partial'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {getPaymentStatusName(selectedSale.paymentStatus)}
                    </Badge>
                  </p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Борлуулагч</span>
                  <p className="font-medium">
                    {getUserById(selectedSale.createdBy)?.name || '-'}
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="mb-2 font-medium">Бараа</h4>
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr>
                      <th className="py-2 text-left">Бараа</th>
                      <th className="py-2 text-right">Үнэ</th>
                      <th className="py-2 text-right">Тоо</th>
                      <th className="py-2 text-right">Дүн</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSale.items.map((item) => {
                      const product = getProductById(item.productId)
                      return (
                        <tr key={item.id} className="border-b">
                          <td className="py-2">{product?.name}</td>
                          <td className="py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                          <td className="py-2 text-right">{item.quantity}</td>
                          <td className="py-2 text-right">{formatCurrency(item.lineTotal)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Дүн:</span>
                  <span>{formatCurrency(selectedSale.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Хөнгөлөлт:</span>
                  <span>-{formatCurrency(selectedSale.discount)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Нийт:</span>
                  <span>{formatCurrency(selectedSale.totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Төлсөн:</span>
                  <span>{formatCurrency(selectedSale.paidAmount)}</span>
                </div>
                {selectedSale.dueAmount > 0 && (
                  <div className="flex justify-between font-medium text-destructive">
                    <span>Үлдэгдэл:</span>
                    <span>{formatCurrency(selectedSale.dueAmount)}</span>
                  </div>
                )}
              </div>

              {selectedSale.note && (
                <>
                  <Separator />
                  <div>
                    <span className="text-sm text-muted-foreground">Тэмдэглэл</span>
                    <p>{selectedSale.note}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Sale Dialog */}
      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Борлуулалт цуцлах</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedSale?.saleNo} дугаартай борлуулалтыг цуцлахдаа итгэлтэй байна уу?
              Барааны үлдэгдэл буцаагдах болно.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Болих</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelSale}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Цуцлах
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
