'use client'

import type { User, Category, Product, Customer, Sale, InventoryMovement, Alert } from './types'
import { 
  setUsers, setCategories, setProducts, setCustomers, 
  setSales, setInventoryMovements, setAlerts, setInitialized, isInitialized, generateId 
} from './storage'

const demoUsers: User[] = [
  {
    id: 'user-1',
    name: 'Админ',
    email: 'admin@demo.mn',
    password: 'admin123',
    role: 'admin',
    status: 'active',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-2',
    name: 'Менежер Бат',
    email: 'manager@demo.mn',
    password: 'manager123',
    role: 'manager',
    status: 'active',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-3',
    name: 'Борлуулагч Болд',
    email: 'seller@demo.mn',
    password: 'seller123',
    role: 'seller',
    status: 'active',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-4',
    name: 'Нягтлан Сараа',
    email: 'viewer@demo.mn',
    password: 'viewer123',
    role: 'viewer',
    status: 'active',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
]

const demoCategories: Category[] = [
  { id: 'cat-1', name: 'Электроник', code: 'ELEC', description: 'Электрон бараа', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cat-2', name: 'Хувцас', code: 'CLOTH', description: 'Хувцас хэрэглэл', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cat-3', name: 'Хүнсний бараа', code: 'FOOD', description: 'Хүнсний бүтээгдэхүүн', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cat-4', name: 'Гэр ахуй', code: 'HOME', description: 'Гэр ахуйн бараа', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cat-5', name: 'Гоо сайхан', code: 'BEAUTY', description: 'Гоо сайхны бүтээгдэхүүн', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
]

const demoProducts: Product[] = [
  { id: 'prod-1', name: 'iPhone 15 Pro', sku: 'IP15PRO', categoryId: 'cat-1', unit: 'ширхэг', costPrice: 2800000, salePrice: 3500000, currentStock: 25, minStock: 5, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-2', name: 'Samsung Galaxy S24', sku: 'SGS24', categoryId: 'cat-1', unit: 'ширхэг', costPrice: 2200000, salePrice: 2800000, currentStock: 30, minStock: 5, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-3', name: 'MacBook Pro 14"', sku: 'MBP14', categoryId: 'cat-1', unit: 'ширхэг', costPrice: 5500000, salePrice: 6800000, currentStock: 10, minStock: 3, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-4', name: 'AirPods Pro', sku: 'APP2', categoryId: 'cat-1', unit: 'ширхэг', costPrice: 450000, salePrice: 580000, currentStock: 50, minStock: 10, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-5', name: 'Эрэгтэй куртка', sku: 'MJKT01', categoryId: 'cat-2', unit: 'ширхэг', costPrice: 150000, salePrice: 220000, currentStock: 40, minStock: 10, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-6', name: 'Эмэгтэй цамц', sku: 'WSHIRT01', categoryId: 'cat-2', unit: 'ширхэг', costPrice: 35000, salePrice: 55000, currentStock: 100, minStock: 20, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-7', name: 'Жинс өмд', sku: 'JEANS01', categoryId: 'cat-2', unit: 'ширхэг', costPrice: 65000, salePrice: 95000, currentStock: 60, minStock: 15, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-8', name: 'Цагаан будаа 5кг', sku: 'RICE5KG', categoryId: 'cat-3', unit: 'уут', costPrice: 18000, salePrice: 25000, currentStock: 200, minStock: 50, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-9', name: 'Ургамлын тос 1л', sku: 'OIL1L', categoryId: 'cat-3', unit: 'шил', costPrice: 8500, salePrice: 12000, currentStock: 150, minStock: 30, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-10', name: 'Сүү 1л', sku: 'MILK1L', categoryId: 'cat-3', unit: 'сав', costPrice: 3500, salePrice: 4800, currentStock: 3, minStock: 20, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-11', name: 'Тоос сорогч', sku: 'VAC01', categoryId: 'cat-4', unit: 'ширхэг', costPrice: 280000, salePrice: 380000, currentStock: 15, minStock: 5, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-12', name: 'Угаалгын машин', sku: 'WASH01', categoryId: 'cat-4', unit: 'ширхэг', costPrice: 850000, salePrice: 1100000, currentStock: 8, minStock: 3, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-13', name: 'Нүүрний крем', sku: 'FCREAM01', categoryId: 'cat-5', unit: 'ширхэг', costPrice: 45000, salePrice: 68000, currentStock: 80, minStock: 20, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-14', name: 'Шампунь 500мл', sku: 'SHAMP01', categoryId: 'cat-5', unit: 'шил', costPrice: 15000, salePrice: 22000, currentStock: 120, minStock: 25, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'prod-15', name: 'Уруулын будаг', sku: 'LIPSTK01', categoryId: 'cat-5', unit: 'ширхэг', costPrice: 28000, salePrice: 42000, currentStock: 0, minStock: 15, status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
]

const demoCustomers: Customer[] = [
  { id: 'cust-1', name: 'Батбаяр', phone: '99001122', email: 'batbayar@email.mn', company: 'АББ ХХК', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cust-2', name: 'Оюунчимэг', phone: '88112233', email: 'oyunaa@email.mn', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cust-3', name: 'Төмөрбаатар', phone: '95556677', company: 'Говь ХХК', taxNo: '1234567', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cust-4', name: 'Сарангэрэл', phone: '80001234', email: 'sarangrl@email.mn', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cust-5', name: 'Ганболд', phone: '99887766', company: 'Монгол АПУ ХХК', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cust-6', name: 'Энхжаргал', phone: '88776655', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cust-7', name: 'Наранцэцэг', phone: '95001122', email: 'nara@email.mn', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'cust-8', name: 'Мөнхбат', phone: '80112233', company: 'Эрдэнэт үйлдвэр', status: 'active', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
]

function generateDemoSales(): Sale[] {
  const sales: Sale[] = []
  const now = new Date()
  
  // Generate sales for the last 90 days
  for (let i = 0; i < 150; i++) {
    const daysAgo = Math.floor(Math.random() * 90)
    const saleDate = new Date(now)
    saleDate.setDate(saleDate.getDate() - daysAgo)
    
    const customerId = demoCustomers[Math.floor(Math.random() * demoCustomers.length)].id
    const sellerId = ['user-2', 'user-3'][Math.floor(Math.random() * 2)]
    const paymentMethods: Array<'cash' | 'bank' | 'card' | 'credit'> = ['cash', 'bank', 'card', 'credit']
    const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)]
    
    // Random 1-4 items per sale
    const itemCount = Math.floor(Math.random() * 4) + 1
    const selectedProducts = [...demoProducts]
      .sort(() => Math.random() - 0.5)
      .slice(0, itemCount)
    
    let subtotal = 0
    let totalProfit = 0
    const items = selectedProducts.map((product, idx) => {
      const quantity = Math.floor(Math.random() * 3) + 1
      const lineTotal = product.salePrice * quantity
      const profit = (product.salePrice - product.costPrice) * quantity
      subtotal += lineTotal
      totalProfit += profit
      
      return {
        id: `item-${i}-${idx}`,
        saleId: `sale-${i}`,
        productId: product.id,
        quantity,
        unitPrice: product.salePrice,
        costPriceAtSale: product.costPrice,
        lineTotal,
        profitAmount: profit,
      }
    })
    
    const discount = Math.random() > 0.8 ? Math.floor(subtotal * 0.05) : 0
    const totalAmount = subtotal - discount
    const isPaid = Math.random() > 0.15
    const paidAmount = isPaid ? totalAmount : (paymentMethod === 'credit' ? 0 : Math.floor(totalAmount * 0.5))
    
    sales.push({
      id: `sale-${i}`,
      saleNo: `INV-${String(i + 1).padStart(6, '0')}`,
      customerId,
      saleDate: saleDate.toISOString(),
      paymentMethod,
      paymentStatus: paidAmount >= totalAmount ? 'paid' : (paidAmount > 0 ? 'partial' : 'unpaid'),
      subtotal,
      discount,
      totalAmount,
      paidAmount,
      dueAmount: totalAmount - paidAmount,
      status: 'completed',
      createdBy: sellerId,
      createdAt: saleDate.toISOString(),
      updatedAt: saleDate.toISOString(),
      items,
    })
  }
  
  return sales.sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime())
}

function generateInventoryMovements(): InventoryMovement[] {
  const movements: InventoryMovement[] = []
  
  // Initial stock for all products
  demoProducts.forEach(product => {
    movements.push({
      id: generateId(),
      productId: product.id,
      type: 'initial',
      quantityIn: product.currentStock + 50, // Original stock
      quantityOut: 0,
      balanceAfter: product.currentStock + 50,
      note: 'Анхны үлдэгдэл',
      createdBy: 'user-1',
      createdAt: '2024-01-01T00:00:00Z',
    })
  })
  
  return movements
}

function generateAlerts(): Alert[] {
  const alerts: Alert[] = []
  
  // Low stock alerts
  demoProducts.filter(p => p.currentStock <= p.minStock && p.currentStock > 0).forEach(product => {
    alerts.push({
      id: generateId(),
      type: 'low_stock',
      title: 'Бага үлдэгдэл',
      message: `${product.name} барааны үлдэгдэл бага байна (${product.currentStock} ширхэг)`,
      referenceType: 'product',
      referenceId: product.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    })
  })
  
  // Out of stock alerts
  demoProducts.filter(p => p.currentStock === 0).forEach(product => {
    alerts.push({
      id: generateId(),
      type: 'out_of_stock',
      title: 'Дууссан бараа',
      message: `${product.name} бараа дууссан байна`,
      referenceType: 'product',
      referenceId: product.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    })
  })
  
  return alerts
}

export function initializeDemoData(): void {
  if (isInitialized()) return
  
  setUsers(demoUsers)
  setCategories(demoCategories)
  setProducts(demoProducts)
  setCustomers(demoCustomers)
  setSales(generateDemoSales())
  setInventoryMovements(generateInventoryMovements())
  setAlerts(generateAlerts())
  setInitialized()
}
