'use client'

import { useState, useEffect, useMemo } from 'react'
import { Package, AlertTriangle, XCircle, Plus, History } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { DataTable } from '@/components/data-table'
import { useAuth } from '@/lib/auth-context'
import {
  getProducts,
  setProducts,
  getInventoryMovements,
  setInventoryMovements,
  getCategories,
  getCategoryById,
  generateId,
} from '@/lib/storage'
import { formatNumber, formatDate, formatDateTime, getMovementTypeName } from '@/lib/formatters'
import type { Product, InventoryMovement } from '@/lib/types'
import { toast } from 'sonner'

export default function InventoryPage() {
  const { user, hasPermission } = useAuth()
  const [products, setProductsState] = useState<Product[]>([])
  const [movements, setMovementsState] = useState<InventoryMovement[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false)
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [adjustmentData, setAdjustmentData] = useState({
    type: 'adjust' as 'adjust' | 'purchase',
    quantity: '',
    note: '',
  })

  const canManage = hasPermission('manage_inventory')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const productsData = getProducts()
    const movementsData = getInventoryMovements()
    setProductsState(productsData)
    setMovementsState(movementsData)
    setIsLoading(false)
  }

  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.status === 'active')
    const lowStock = activeProducts.filter((p) => p.currentStock <= p.minStock && p.currentStock > 0)
    const outOfStock = activeProducts.filter((p) => p.currentStock === 0)
    const totalValue = activeProducts.reduce((sum, p) => sum + p.costPrice * p.currentStock, 0)

    return {
      totalProducts: activeProducts.length,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length,
      totalValue,
    }
  }, [products])

  const openAdjustDialog = (product: Product) => {
    setSelectedProduct(product)
    setAdjustmentData({ type: 'adjust', quantity: '', note: '' })
    setIsAdjustDialogOpen(true)
  }

  const openHistoryDialog = (product: Product) => {
    setSelectedProduct(product)
    setIsHistoryDialogOpen(true)
  }

  const handleAdjustment = () => {
    if (!selectedProduct) return

    const quantity = Number(adjustmentData.quantity)
    if (!quantity || quantity === 0) {
      toast.error('Тоо хэмжээ оруулна уу')
      return
    }

    const now = new Date().toISOString()
    const newStock = selectedProduct.currentStock + quantity
    
    if (newStock < 0) {
      toast.error('Үлдэгдэл сөрөг болох боломжгүй')
      return
    }

    // Create movement record
    const movement: InventoryMovement = {
      id: generateId(),
      productId: selectedProduct.id,
      type: adjustmentData.type,
      quantityIn: quantity > 0 ? quantity : 0,
      quantityOut: quantity < 0 ? Math.abs(quantity) : 0,
      balanceAfter: newStock,
      note: adjustmentData.note || undefined,
      createdBy: user?.id || '',
      createdAt: now,
    }

    // Update product stock
    const updatedProducts = products.map((p) =>
      p.id === selectedProduct.id
        ? { ...p, currentStock: newStock, updatedAt: now }
        : p
    )

    setProducts(updatedProducts)
    setProductsState(updatedProducts)
    setInventoryMovements([...movements, movement])
    setMovementsState([...movements, movement])
    setIsAdjustDialogOpen(false)
    toast.success('Үлдэгдэл амжилттай шинэчлэгдлээ')
  }

  // All products columns
  const allProductsColumns = [
    {
      key: 'product',
      header: 'Бараа',
      cell: (product: Product) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-xs font-medium">
            {product.name.charAt(0)}
          </div>
          <div>
            <div className="font-medium">{product.name}</div>
            <div className="text-sm text-muted-foreground">{product.sku}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Ангилал',
      cell: (product: Product) => {
        const category = getCategoryById(product.categoryId)
        return <span>{category?.name || '-'}</span>
      },
    },
    {
      key: 'stock',
      header: 'Үлдэгдэл',
      cell: (product: Product) => {
        const isLow = product.currentStock <= product.minStock && product.currentStock > 0
        const isOut = product.currentStock === 0
        return (
          <div className="flex items-center gap-2">
            <span
              className={
                isOut
                  ? 'text-destructive font-medium'
                  : isLow
                  ? 'text-amber-600 font-medium'
                  : ''
              }
            >
              {formatNumber(product.currentStock)} {product.unit}
            </span>
            {isOut && <Badge variant="destructive">Дууссан</Badge>}
            {isLow && !isOut && <Badge variant="secondary" className="bg-amber-100 text-amber-700">Бага</Badge>}
          </div>
        )
      },
    },
    {
      key: 'minStock',
      header: 'Доод хэмжээ',
      cell: (product: Product) => (
        <span className="text-muted-foreground">{formatNumber(product.minStock)}</span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (product: Product) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openHistoryDialog(product)}
          >
            <History className="mr-1 h-4 w-4" />
            Түүх
          </Button>
          {canManage && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => openAdjustDialog(product)}
            >
              <Plus className="mr-1 h-4 w-4" />
              Тохируулга
            </Button>
          )}
        </div>
      ),
    },
  ]

  // Get product movements
  const getProductMovements = (productId: string) => {
    return movements
      .filter((m) => m.productId === productId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  const allProducts = products.filter((p) => p.status === 'active')
  const lowStockProducts = allProducts.filter((p) => p.currentStock <= p.minStock && p.currentStock > 0)
  const outOfStockProducts = allProducts.filter((p) => p.currentStock === 0)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Агуулах</h1>
        <p className="text-muted-foreground">Барааны үлдэгдэл ба агуулахын удирдлага</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Нийт бараа</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
          </CardContent>
        </Card>
        <Card className={stats.lowStockCount > 0 ? 'border-amber-200 bg-amber-50/50' : ''}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Бага үлдэгдэл</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lowStockCount}</div>
          </CardContent>
        </Card>
        <Card className={stats.outOfStockCount > 0 ? 'border-red-200 bg-red-50/50' : ''}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Дууссан бараа</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.outOfStockCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Нийт өртөг</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(stats.totalValue)}₮</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Бүх бараа ({allProducts.length})</TabsTrigger>
          <TabsTrigger value="low">
            Бага үлдэгдэл ({lowStockProducts.length})
          </TabsTrigger>
          <TabsTrigger value="out">
            Дууссан ({outOfStockProducts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <DataTable
            data={allProducts}
            columns={allProductsColumns}
            searchPlaceholder="Бараа хайх..."
            searchKeys={['name', 'sku'] as (keyof Product)[]}
            emptyMessage="Бараа олдсонгүй"
          />
        </TabsContent>

        <TabsContent value="low">
          <DataTable
            data={lowStockProducts}
            columns={allProductsColumns}
            searchPlaceholder="Бараа хайх..."
            searchKeys={['name', 'sku'] as (keyof Product)[]}
            emptyMessage="Бага үлдэгдэлтэй бараа байхгүй"
          />
        </TabsContent>

        <TabsContent value="out">
          <DataTable
            data={outOfStockProducts}
            columns={allProductsColumns}
            searchPlaceholder="Бараа хайх..."
            searchKeys={['name', 'sku'] as (keyof Product)[]}
            emptyMessage="Дууссан бараа байхгүй"
          />
        </TabsContent>
      </Tabs>

      {/* Adjustment Dialog */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Үлдэгдэл тохируулга</DialogTitle>
            <DialogDescription>
              {selectedProduct?.name} - Одоогийн үлдэгдэл: {selectedProduct?.currentStock} {selectedProduct?.unit}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Field>
              <FieldLabel>Төрөл</FieldLabel>
              <Select
                value={adjustmentData.type}
                onValueChange={(value) =>
                  setAdjustmentData({ ...adjustmentData, type: value as 'adjust' | 'purchase' })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="adjust">Тохируулга</SelectItem>
                  <SelectItem value="purchase">Худалдан авалт</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Тоо хэмжээ</FieldLabel>
              <Input
                type="number"
                placeholder="Нэмэх бол + тоо, хасах бол - тоо"
                value={adjustmentData.quantity}
                onChange={(e) =>
                  setAdjustmentData({ ...adjustmentData, quantity: e.target.value })
                }
              />
              <p className="text-xs text-muted-foreground mt-1">
                Жишээ: 10 (нэмэх) эсвэл -5 (хасах)
              </p>
            </Field>
            <Field>
              <FieldLabel>Тайлбар</FieldLabel>
              <Textarea
                placeholder="Тохируулгын шалтгаан"
                value={adjustmentData.note}
                onChange={(e) =>
                  setAdjustmentData({ ...adjustmentData, note: e.target.value })
                }
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdjustDialogOpen(false)}>
              Болих
            </Button>
            <Button onClick={handleAdjustment}>Хадгалах</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* History Dialog */}
      <Dialog open={isHistoryDialogOpen} onOpenChange={setIsHistoryDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Үлдэгдлийн түүх</DialogTitle>
            <DialogDescription>
              {selectedProduct?.name} ({selectedProduct?.sku})
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[400px] overflow-auto">
            {selectedProduct && getProductMovements(selectedProduct.id).length > 0 ? (
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr>
                    <th className="py-2 text-left font-medium">Огноо</th>
                    <th className="py-2 text-left font-medium">Төрөл</th>
                    <th className="py-2 text-right font-medium">Орсон</th>
                    <th className="py-2 text-right font-medium">Гарсан</th>
                    <th className="py-2 text-right font-medium">Үлдэгдэл</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProduct &&
                    getProductMovements(selectedProduct.id).map((movement) => (
                      <tr key={movement.id} className="border-b">
                        <td className="py-2">{formatDateTime(movement.createdAt)}</td>
                        <td className="py-2">
                          <Badge variant="outline">{getMovementTypeName(movement.type)}</Badge>
                        </td>
                        <td className="py-2 text-right text-emerald-600">
                          {movement.quantityIn > 0 ? `+${movement.quantityIn}` : '-'}
                        </td>
                        <td className="py-2 text-right text-red-600">
                          {movement.quantityOut > 0 ? `-${movement.quantityOut}` : '-'}
                        </td>
                        <td className="py-2 text-right font-medium">{movement.balanceAfter}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <p className="py-8 text-center text-muted-foreground">Түүх олдсонгүй</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
