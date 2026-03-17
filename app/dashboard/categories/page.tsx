'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, MoreHorizontal } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { DataTable } from '@/components/data-table'
import { useAuth } from '@/lib/auth-context'
import { getCategories, setCategories, getProducts, generateId } from '@/lib/storage'
import { formatDate } from '@/lib/formatters'
import type { Category } from '@/lib/types'
import { toast } from 'sonner'

export default function CategoriesPage() {
  const { hasPermission } = useAuth()
  const [categories, setCategoriesState] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    status: 'active' as 'active' | 'inactive',
  })

  const canManage = hasPermission('manage_categories')

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = () => {
    const data = getCategories()
    setCategoriesState(data)
    setIsLoading(false)
  }

  const resetForm = () => {
    setFormData({ name: '', code: '', description: '', status: 'active' })
    setSelectedCategory(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (category: Category) => {
    setSelectedCategory(category)
    setFormData({
      name: category.name,
      code: category.code || '',
      description: category.description || '',
      status: category.status,
    })
    setIsDialogOpen(true)
  }

  const openDeleteDialog = (category: Category) => {
    setSelectedCategory(category)
    setIsDeleteDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Ангиллын нэр оруулна уу')
      return
    }

    const now = new Date().toISOString()
    let updatedCategories: Category[]

    if (selectedCategory) {
      // Update
      updatedCategories = categories.map((c) =>
        c.id === selectedCategory.id
          ? { ...c, ...formData, updatedAt: now }
          : c
      )
      toast.success('Ангилал амжилттай засагдлаа')
    } else {
      // Create
      const newCategory: Category = {
        id: generateId(),
        name: formData.name,
        code: formData.code || undefined,
        description: formData.description || undefined,
        status: formData.status,
        createdAt: now,
        updatedAt: now,
      }
      updatedCategories = [...categories, newCategory]
      toast.success('Ангилал амжилттай нэмэгдлээ')
    }

    setCategories(updatedCategories)
    setCategoriesState(updatedCategories)
    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = () => {
    if (!selectedCategory) return

    // Check if category has products
    const products = getProducts()
    const hasProducts = products.some((p) => p.categoryId === selectedCategory.id)
    
    if (hasProducts) {
      toast.error('Энэ ангиллын бараа байгаа тул устгах боломжгүй')
      setIsDeleteDialogOpen(false)
      return
    }

    const updatedCategories = categories.filter((c) => c.id !== selectedCategory.id)
    setCategories(updatedCategories)
    setCategoriesState(updatedCategories)
    setIsDeleteDialogOpen(false)
    toast.success('Ангилал амжилттай устгагдлаа')
    setSelectedCategory(null)
  }

  const columns = [
    {
      key: 'name',
      header: 'Нэр',
      cell: (category: Category) => (
        <div>
          <div className="font-medium">{category.name}</div>
          {category.code && (
            <div className="text-sm text-muted-foreground">{category.code}</div>
          )}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Тайлбар',
      cell: (category: Category) => (
        <span className="text-muted-foreground">
          {category.description || '-'}
        </span>
      ),
    },
    {
      key: 'productCount',
      header: 'Барааны тоо',
      cell: (category: Category) => {
        const products = getProducts()
        const count = products.filter((p) => p.categoryId === category.id).length
        return <span>{count}</span>
      },
    },
    {
      key: 'status',
      header: 'Төлөв',
      cell: (category: Category) => (
        <Badge variant={category.status === 'active' ? 'default' : 'secondary'}>
          {category.status === 'active' ? 'Идэвхтэй' : 'Идэвхгүй'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Үүсгэсэн',
      cell: (category: Category) => formatDate(category.createdAt),
    },
    ...(canManage
      ? [
          {
            key: 'actions',
            header: '',
            cell: (category: Category) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEditDialog(category)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Засах
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => openDeleteDialog(category)}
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ангилал</h1>
          <p className="text-muted-foreground">Барааны ангиллын жагсаалт</p>
        </div>
        {canManage && (
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Ангилал нэмэх
          </Button>
        )}
      </div>

      <DataTable
        data={categories}
        columns={columns}
        searchPlaceholder="Ангилал хайх..."
        searchKeys={['name', 'code', 'description'] as (keyof Category)[]}
        emptyMessage="Ангилал олдсонгүй"
      />

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedCategory ? 'Ангилал засах' : 'Шинэ ангилал'}
            </DialogTitle>
            <DialogDescription>
              Ангиллын мэдээллийг оруулна уу
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Field>
              <FieldLabel>Нэр *</FieldLabel>
              <Input
                placeholder="Ангиллын нэр"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel>Код</FieldLabel>
              <Input
                placeholder="ELEC"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel>Тайлбар</FieldLabel>
              <Textarea
                placeholder="Ангиллын тайлбар"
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
            <AlertDialogTitle>Ангилал устгах</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{selectedCategory?.name}&quot; ангиллыг устгахдаа итгэлтэй байна уу?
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
