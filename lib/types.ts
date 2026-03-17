// User & Auth Types
export type UserRole = 'admin' | 'manager' | 'seller' | 'viewer'

export interface User {
  id: string
  name: string
  email: string
  password: string // In real app, this would be hashed
  role: UserRole
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

// Category Types
export interface Category {
  id: string
  name: string
  code?: string
  description?: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

// Product Types
export interface Product {
  id: string
  name: string
  sku: string
  barcode?: string
  categoryId: string
  unit: string
  costPrice: number
  salePrice: number
  currentStock: number
  minStock: number
  description?: string
  image?: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

// Customer Types
export interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  company?: string
  taxNo?: string
  address?: string
  notes?: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

// Sales Types
export type PaymentMethod = 'cash' | 'bank' | 'card' | 'credit' | 'other'
export type PaymentStatus = 'paid' | 'partial' | 'unpaid'
export type SaleStatus = 'completed' | 'cancelled' | 'returned_partial' | 'returned_full'

export interface SaleItem {
  id: string
  saleId: string
  productId: string
  quantity: number
  unitPrice: number
  costPriceAtSale: number
  lineTotal: number
  profitAmount: number
}

export interface Sale {
  id: string
  saleNo: string
  customerId?: string
  saleDate: string
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  subtotal: number
  discount: number
  totalAmount: number
  paidAmount: number
  dueAmount: number
  status: SaleStatus
  note?: string
  createdBy: string
  createdAt: string
  updatedAt: string
  items: SaleItem[]
}

// Inventory Types
export type InventoryMovementType = 'initial' | 'purchase' | 'sale' | 'return' | 'cancel' | 'adjust'

export interface InventoryMovement {
  id: string
  productId: string
  type: InventoryMovementType
  quantityIn: number
  quantityOut: number
  balanceAfter: number
  referenceType?: string
  referenceId?: string
  note?: string
  createdBy: string
  createdAt: string
}

// Return Types
export type ReturnType = 'full' | 'partial'

export interface ReturnItem {
  id: string
  returnId: string
  saleItemId: string
  productId: string
  quantity: number
  refundUnitPrice: number
  refundTotal: number
}

export interface Return {
  id: string
  saleId: string
  returnNo: string
  returnDate: string
  customerId?: string
  refundAmount: number
  returnType: ReturnType
  reason?: string
  stockRestore: boolean
  status: 'completed' | 'cancelled'
  createdBy: string
  createdAt: string
  items: ReturnItem[]
}

// Price History Types
export interface PriceHistory {
  id: string
  productId: string
  oldCostPrice: number
  newCostPrice: number
  oldSalePrice: number
  newSalePrice: number
  changedBy: string
  changedAt: string
  note?: string
}

// Alert Types
export type AlertType = 'low_stock' | 'out_of_stock' | 'payment_due' | 'overdue' | 'high_return'

export interface Alert {
  id: string
  type: AlertType
  title: string
  message: string
  referenceType?: string
  referenceId?: string
  isRead: boolean
  createdAt: string
}

// Dashboard Stats
export interface DashboardStats {
  todaySales: number
  monthSales: number
  monthRevenue: number
  monthProfit: number
  totalDue: number
  totalCustomers: number
  totalProducts: number
  lowStockCount: number
  returnsCount: number
}

// Report Types
export interface ProfitReport {
  totalSales: number
  totalRevenue: number
  totalCost: number
  totalProfit: number
  profitMargin: number
}

// Pagination
export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
