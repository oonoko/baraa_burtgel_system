'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, MoreHorizontal, Phone, Mail, Building } from 'lucide-react'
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
import { getCustomers, setCustomers, getSales, generateId } from '@/lib/storage'
import { formatCurrency, formatDate } from '@/lib/formatters'
import type { Customer } from '@/lib/types'
import { toast } from 'sonner'

export default function CustomersPage() {
  const { hasPermission } = useAuth()
  const [customers, setCustomersState] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    taxNo: '',
    address: '',
    notes: '',
    status: 'active' as 'active' | 'inactive',
  })

  const canManage = hasPermission('manage_customers')

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = () => {
    const data = getCustomers()
    setCustomersState(data)
    setIsLoading(false)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      company: '',
      taxNo: '',
      address: '',
      notes: '',
      status: 'active',
    })
    setSelectedCustomer(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (customer: Customer) => {
    setSelectedCustomer(customer)
    setFormData({
      name: customer.name,
      phone: customer.phone || '',
      email: customer.email || '',
      company: customer.company || '',
      taxNo: customer.taxNo || '',
      address: customer.address || '',
      notes: customer.notes || '',
      status: customer.status,
    })
    setIsDialogOpen(true)
  }

  const openDeleteDialog = (customer: Customer) => {
    setSelectedCustomer(customer)
    setIsDeleteDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Харилцагчийн нэр оруулна уу')
      return
    }

    const now = new Date().toISOString()
    let updatedCustomers: Customer[]

    if (selectedCustomer) {
      updatedCustomers = customers.map((c) =>
        c.id === selectedCustomer.id
          ? {
              ...c,
              name: formData.name,
              phone: formData.phone || undefined,
              email: formData.email || undefined,
              company: formData.company || undefined,
              taxNo: formData.taxNo || undefined,
              address: formData.address || undefined,
              notes: formData.notes || undefined,
              status: formData.status,
              updatedAt: now,
            }
          : c
      )
      toast.success('Харилцагч амжилттай засагдлаа')
    } else {
      const newCustomer: Customer = {
        id: generateId(),
        name: formData.name,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        company: formData.company || undefined,
        taxNo: formData.taxNo || undefined,
        address: formData.address || undefined,
        notes: formData.notes || undefined,
        status: formData.status,
        createdAt: now,
        updatedAt: now,
      }
      updatedCustomers = [...customers, newCustomer]
      toast.success('Харилцагч амжилттай нэмэгдлээ')
    }

    setCustomers(updatedCustomers)
    setCustomersState(updatedCustomers)
    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = () => {
    if (!selectedCustomer) return

    const sales = getSales()
    const hasSales = sales.some((s) => s.customerId === selectedCustomer.id)

    if (hasSales) {
      toast.error('Энэ харилцагчийн борлуулалт байгаа тул устгах боломжгүй')
      setIsDeleteDialogOpen(false)
      return
    }

    const updatedCustomers = customers.filter((c) => c.id !== selectedCustomer.id)
    setCustomers(updatedCustomers)
    setCustomersState(updatedCustomers)
    setIsDeleteDialogOpen(false)
    toast.success('Харилцагч амжилттай устгагдлаа')
    setSelectedCustomer(null)
  }

  // Calculate customer stats
  const getCustomerStats = (customerId: string) => {
    const sales = getSales().filter(
      (s) => s.customerId === customerId && s.status === 'completed'
    )
    const totalPurchases = sales.length
    const totalAmount = sales.reduce((sum, s) => sum + s.totalAmount, 0)
    const totalDue = sales.reduce((sum, s) => sum + s.dueAmount, 0)
    const lastPurchase = sales.length > 0 
      ? sales.sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime())[0].saleDate
      : null
    return { totalPurchases, totalAmount, totalDue, lastPurchase }
  }

  const columns = [
    {
      key: 'name',
      header: 'Харилцагч',
      cell: (customer: Customer) => (
        <div>
          <div className="font-medium">{customer.name}</div>
          {customer.company && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Building className="h-3 w-3" />
              {customer.company}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Холбоо барих',
      cell: (customer: Customer) => (
        <div className="space-y-1">
          {customer.phone && (
            <div className="flex items-center gap-1 text-sm">
              <Phone className="h-3 w-3 text-muted-foreground" />
              {customer.phone}
            </div>
          )}
          {customer.email && (
            <div className="flex items-center gap-1 text-sm">
              <Mail className="h-3 w-3 text-muted-foreground" />
              {customer.email}
            </div>
          )}
          {!customer.phone && !customer.email && (
            <span className="text-muted-foreground">-</span>
          )}
        </div>
      ),
    },
    {
      key: 'purchases',
      header: 'Худалдан авалт',
      cell: (customer: Customer) => {
        const stats = getCustomerStats(customer.id)
        return (
          <div>
            <div className="font-medium">{formatCurrency(stats.totalAmount)}</div>
            <div className="text-sm text-muted-foreground">{stats.totalPurchases} удаа</div>
          </div>
        )
      },
    },
    {
      key: 'due',
      header: 'Авлага',
      cell: (customer: Customer) => {
        const stats = getCustomerStats(customer.id)
        return stats.totalDue > 0 ? (
          <Badge variant="destructive">{formatCurrency(stats.totalDue)}</Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      },
    },
    {
      key: 'lastPurchase',
      header: 'Сүүлийн авалт',
      cell: (customer: Customer) => {
        const stats = getCustomerStats(customer.id)
        return stats.lastPurchase ? (
          formatDate(stats.lastPurchase)
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      },
    },
    {
      key: 'status',
      header: 'Төлөв',
      cell: (customer: Customer) => (
        <Badge variant={customer.status === 'active' ? 'default' : 'secondary'}>
          {customer.status === 'active' ? 'Идэвхтэй' : 'Идэвхгүй'}
        </Badge>
      ),
    },
    ...(canManage
      ? [
          {
            key: 'actions',
            header: '',
            cell: (customer: Customer) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEditDialog(customer)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Засах
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => openDeleteDialog(customer)}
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
          <h1 className="text-2xl font-bold tracking-tight">Харилцагч</h1>
          <p className="text-muted-foreground">Харилцагчийн жагсаалт ба удирдлага</p>
        </div>
        {canManage && (
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Харилцагч нэмэх
          </Button>
        )}
      </div>

      <DataTable
        data={customers}
        columns={columns}
        searchPlaceholder="Харилцагч хайх..."
        searchKeys={['name', 'phone', 'email', 'company'] as (keyof Customer)[]}
        emptyMessage="Харилцагч олдсонгүй"
      />

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {selectedCustomer ? 'Харилцагч засах' : 'Шинэ харилцагч'}
            </DialogTitle>
            <DialogDescription>
              Харилцагчийн мэдээллийг оруулна уу
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Field>
              <FieldLabel>Нэр *</FieldLabel>
              <Input
                placeholder="Харилцагчийн нэр"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Утас</FieldLabel>
                <Input
                  placeholder="99001122"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>Имэйл</FieldLabel>
                <Input
                  type="email"
                  placeholder="email@example.mn"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Байгууллага</FieldLabel>
                <Input
                  placeholder="ХХК нэр"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>Регистр / ТТД</FieldLabel>
                <Input
                  placeholder="1234567"
                  value={formData.taxNo}
                  onChange={(e) => setFormData({ ...formData, taxNo: e.target.value })}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel>Хаяг</FieldLabel>
              <Input
                placeholder="Хаяг"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel>Тэмдэглэл</FieldLabel>
              <Textarea
                placeholder="Нэмэлт мэдээлэл"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
            <AlertDialogTitle>Харилцагч устгах</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{selectedCustomer?.name}&quot; харилцагчийг устгахдаа итгэлтэй байна уу?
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
