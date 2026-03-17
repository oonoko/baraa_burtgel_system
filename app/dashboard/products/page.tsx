'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, MoreHorizontal, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { DataTable } from '@/components/data-table'
import { useAuth } from '@/lib/auth-context'
import { 
  getProducts, setProducts, getCategories, getCategoryById, 
  generateId, setPriceHistory, getPriceHistory, setInventoryMovements, getInventoryMovements 
} from '@/lib/storage'
import { formatCurrency, formatDate, formatNumber } from '@/lib/formatters'
import type { Product, PriceHistory, InventoryMovement } from '@/lib/types'
import { toast } from 'sonner'

export default function ProductsPage() {
  const { user, hasPermission } = useAuth()
  const [products, setProductsState] = useState<Product[]>([])
  const [categories, setCategoriesState] = useState<{ id: string; name: string }[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    barcode: '',
    categoryId: '',
    unit: 'ширхэг',
    costPrice: '',
    salePrice: '',
    currentStock: '',
    minStock: '',
    description: '',
    status: 'active' as 'active' | 'inactive',
  })

  const canManage = hasPermission('manage_products')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const productsData = getProducts()
    const categoriesData = getCategories()
    setProductsState(productsData)
    setCategoriesState(categoriesData.filter(c => c.status === 'active').map(c => ({ id: c.id, name: c.name })))
    setIsLoading(false)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      sku: '',
      barcode: '',
      categoryId: '',
      unit: 'ширхэг',
      costPrice: '',
      salePrice: '',
      currentStock: '',
      minStock: '',
      description: '',
      status: 'active',
    })
    setSelectedProduct(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setSelectedProduct(product)
    setFormData({
      name: product.name,
      sku: product.sku,
      barcode: product.barcode || '',
      categoryId: product.categoryId,
      unit: product.unit,
      costPrice: product.costPrice.toString(),
      salePrice: product.salePrice.toString(),
      currentStock: product.currentStock.toString(),
      minStock: product.minStock.toString(),
      description: product.description || '',
      status: product.status,
    })
    setIsDialogOpen(true)
  }

  const openDeleteDialog = (product: Product) => {
    setSelectedProduct(product)
    setIsDeleteDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Барааны нэр оруулна уу')
      return
    }
    if (!formData.sku.trim()) {
      toast.error('SKU код оруулна уу')
      return
    }
    if (!formData.categoryId) {
      toast.error('Ангилал сонгоно уу')
      return
    }
    if (!formData.costPrice || Number(formData.costPrice) < 0) {
      toast.error('Зөв өртөг оруулна уу')
      return
    }
    if (!formData.salePrice || Number(formData.salePrice) < 0) {
      toast.error('Зөв үнэ оруулна уу')
      return
    }

    const now = new Date().toISOString()
    let updatedProducts: Product[]
    
    const costPrice = Number(formData.costPrice)
    const salePrice = Number(formData.salePrice)
    const currentStock = Number(formData.currentStock) || 0
    const minStock = Number(formData.minStock) || 0

    if (selectedProduct) {
      // Check if prices changed and record history
      if (selectedProduct.costPrice !== costPrice || selectedProduct.salePrice !== salePrice) {
        const priceHistory: PriceHistory = {
          id: generateId(),
          productId: selectedProduct.id,
          oldCostPrice: selectedProduct.costPrice,
          newCostPrice: costPrice,
          oldSalePrice: selectedProduct.salePrice,
          newSalePrice: salePrice,
          changedBy: user?.id || '',
          changedAt: now,
        }
        const history = getPriceHistory()
        setPriceHistory([...history, priceHistory])
      }

      // Update
      updatedProducts = products.map((p) =>
        p.id === selectedProduct.id
          ? { 
              ...p, 
              name: formData.name,
              sku: formData.sku,
              barcode: formData.barcode || undefined,
              categoryId: formData.categoryId,
              unit: formData.unit,
              costPrice,
              salePrice,
              currentStock,
              minStock,
              description: formData.description || undefined,
              status: formData.status,
              updatedAt: now,
            }
          : p
      )
      toast.success('Бараа амжилттай засагдлаа')
    } else {
      // Create
      const newProduct: Product = {
        id: generateId(),
        name: formData.name,
        sku: formData.sku,
        barcode: formData.barcode || undefined,
        categoryId: formData.categoryId,
        unit: formData.unit,
        costPrice,
        salePrice,
        currentStock,
        minStock,
        description: formData.description || undefined,
        status: formData.status,
        createdAt: now,
        updatedAt: now,
      }
      updatedProducts = [...products, newProduct]

      // Add initial inventory movement if there's stock
      if (currentStock > 0) {
        const movement: InventoryMovement = {
          id: generateId(),
          productId: newProduct.id,
          type: 'initial',
          quantityIn: currentStock,
          quantityOut: 0,
          balanceAfter: currentStock,
          note: 'Анхны үлдэгдэл',
          createdBy: user?.id || '',
          createdAt: now,
        }
        const movements = getInventoryMovements()
        setInventoryMovements([...movements, movement])
      }

      toast.success('Бараа амжилттай нэмэгдлээ')
    }

    setProducts(updatedProducts)
    setProductsState(updatedProducts)
    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = () => {
    if (!selectedProduct) return

    const updatedProducts = products.filter((p) => p.id !== selectedProduct.id)
    setProducts(updatedProducts)
    setProductsState(updatedProducts)
    setIsDeleteDialogOpen(false)
    toast.success('Бараа амжилттай устгагдлаа')
    setSelectedProduct(null)
  }

  // Filter products
  const filteredProducts = products.filter((product) => {
    if (filterCategory !== 'all' && product.categoryId !== filterCategory) return false
    if (filterStatus !== 'all' && product.status !== filterStatus) return false
    return true
  })

  const columns = [
    {
      key: 'name',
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
      key: 'price',
      header: 'Үнэ',
      cell: (product: Product) => (
        <div>
          <div className="font-medium">{formatCurrency(product.salePrice)}</div>
          <div className="text-sm text-muted-foreground">Өртөг: {formatCurrency(product.costPrice)}</div>
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Үлдэгдэл',
      cell: (product: Product) => {
        const isLow = product.currentStock <= product.minStock && product.currentStock > 0
        const isOut = product.currentStock === 0
        return (
          <div className="flex items-center gap-2">
            <span className={isOut ? 'text-destructive font-medium' : isLow ? 'text-amber-600 font-medium' : ''}>
              {formatNumber(product.currentStock)} {product.unit}
            </span>
            {(isLow || isOut) && (
              <AlertTriangle className={`h-4 w-4 ${isOut ? 'text-destructive' : 'text-amber-500'}`} />
            )}
          </div>
        )
      },
    },
    {
      key: 'status',
      header: 'Төлөв',
      cell: (product: Product) => (
        <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
          {product.status === 'active' ? 'Идэвхтэй' : 'Идэвхгүй'}
        </Badge>
      ),
    },
    ...(canManage
      ? [
          {
            key: 'actions',
            header: '',
            cell: (product: Product) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEditDialog(product)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Засах
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => openDeleteDialog(product)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Устгах
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          },
        ]
      : []),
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
          <h1 className="text-2xl font-bold tracking-tight">Бараа</h1>
          <p className="text-muted-foreground">Барааны жагсаалт ба удирдлага</p>
        </div>
        {canManage && (
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Бараа нэмэх
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Ангилал" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Бүх ангилал</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Төлөв" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Бүх төлөв</SelectItem>
            <SelectItem value="active">Идэвхтэй</SelectItem>
            <SelectItem value="inactive">Идэвхгүй</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        data={filteredProducts}
        columns={columns}
        searchPlaceholder="Бараа хайх..."
        searchKeys={['name', 'sku', 'barcode'] as (keyof Product)[]}
        emptyMessage="Бараа олдсонгүй"
      />

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {selectedProduct ? 'Бараа засах' : 'Шинэ бараа'}
            </DialogTitle>
            <DialogDescription>
              Барааны мэдээллийг оруулна уу
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Нэр *</FieldLabel>
                <Input
                  placeholder="Барааны нэр"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>SKU код *</FieldLabel>
                <Input
                  placeholder="SKU001"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Баркод</FieldLabel>
                <Input
                  placeholder="1234567890"
                  value={formData.barcode}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>Ангилал *</FieldLabel>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Сонгох" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel>Нэгж</FieldLabel>
                <Input
                  placeholder="ширхэг"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>Өртөг *</FieldLabel>
                <Input
                  type="number"
                  placeholder="0"
                  value={formData.costPrice}
                  onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>Зарах үнэ *</FieldLabel>
                <Input
                  type="number"
                  placeholder="0"
                  value={formData.salePrice}
                  onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Үлдэгдэл</FieldLabel>
                <Input
                  type="number"
                  placeholder="0"
                  value={formData.currentStock}
                  onChange={(e) => setFormData({ ...formData, currentStock: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>Доод хэмжээ</FieldLabel>
                <Input
                  type="number"
                  placeholder="0"
                  value={formData.minStock}
                  onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel>Тайлбар</FieldLabel>
              <Textarea
                placeholder="Барааны тайлбар"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Field>
            <div className="flex items-center justify-between">
              <FieldLabel>Идэвхтэй</FieldLabel>
              <Switch
                checked={formData.status === 'active'}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, status: checked ? 'active' : 'inactive' })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Болих
            </Button>
            <Button onClick={handleSave}>Хадгалах</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Бараа устгах</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{selectedProduct?.name}&quot; барааг устгахдаа итгэлтэй байна уу?
              Энэ үйлдлийг буцаах боломжгүй.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Болих</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Устгах
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
