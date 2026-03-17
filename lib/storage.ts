'use client'

import type { 
  User, Category, Product, Customer, Sale, Return, 
  InventoryMovement, PriceHistory, Alert 
} from './types'

// Storage keys
const KEYS = {
  USERS: 'bms_users',
  CATEGORIES: 'bms_categories',
  PRODUCTS: 'bms_products',
  CUSTOMERS: 'bms_customers',
  SALES: 'bms_sales',
  RETURNS: 'bms_returns',
  INVENTORY: 'bms_inventory',
  PRICE_HISTORY: 'bms_price_history',
  ALERTS: 'bms_alerts',
  CURRENT_USER: 'bms_current_user',
  INITIALIZED: 'bms_initialized',
}

// Generic storage functions
function getItem<T>(key: string, defaultValue: T[] = []): T[] {
  if (typeof window === 'undefined') return defaultValue
  const item = localStorage.getItem(key)
  if (!item) return defaultValue
  try {
    return JSON.parse(item)
  } catch {
    return defaultValue
  }
}

function setItem<T>(key: string, value: T[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// Users
export function getUsers(): User[] {
  return getItem<User>(KEYS.USERS)
}

export function setUsers(users: User[]): void {
  setItem(KEYS.USERS, users)
}

export function getUserById(id: string): User | undefined {
  return getUsers().find(u => u.id === id)
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase())
}

// Categories
export function getCategories(): Category[] {
  return getItem<Category>(KEYS.CATEGORIES)
}

export function setCategories(categories: Category[]): void {
  setItem(KEYS.CATEGORIES, categories)
}

export function getCategoryById(id: string): Category | undefined {
  return getCategories().find(c => c.id === id)
}

// Products
export function getProducts(): Product[] {
  return getItem<Product>(KEYS.PRODUCTS)
}

export function setProducts(products: Product[]): void {
  setItem(KEYS.PRODUCTS, products)
}

export function getProductById(id: string): Product | undefined {
  return getProducts().find(p => p.id === id)
}

// Customers
export function getCustomers(): Customer[] {
  return getItem<Customer>(KEYS.CUSTOMERS)
}

export function setCustomers(customers: Customer[]): void {
  setItem(KEYS.CUSTOMERS, customers)
}

export function getCustomerById(id: string): Customer | undefined {
  return getCustomers().find(c => c.id === id)
}

// Sales
export function getSales(): Sale[] {
  return getItem<Sale>(KEYS.SALES)
}

export function setSales(sales: Sale[]): void {
  setItem(KEYS.SALES, sales)
}

export function getSaleById(id: string): Sale | undefined {
  return getSales().find(s => s.id === id)
}

// Returns
export function getReturns(): Return[] {
  return getItem<Return>(KEYS.RETURNS)
}

export function setReturns(returns: Return[]): void {
  setItem(KEYS.RETURNS, returns)
}

// Inventory Movements
export function getInventoryMovements(): InventoryMovement[] {
  return getItem<InventoryMovement>(KEYS.INVENTORY)
}

export function setInventoryMovements(movements: InventoryMovement[]): void {
  setItem(KEYS.INVENTORY, movements)
}

// Price History
export function getPriceHistory(): PriceHistory[] {
  return getItem<PriceHistory>(KEYS.PRICE_HISTORY)
}

export function setPriceHistory(history: PriceHistory[]): void {
  setItem(KEYS.PRICE_HISTORY, history)
}

// Alerts
export function getAlerts(): Alert[] {
  return getItem<Alert>(KEYS.ALERTS)
}

export function setAlerts(alerts: Alert[]): void {
  setItem(KEYS.ALERTS, alerts)
}

// Current User Session
export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null
  const item = localStorage.getItem(KEYS.CURRENT_USER)
  if (!item) return null
  try {
    return JSON.parse(item)
  } catch {
    return null
  }
}

export function setCurrentUser(user: User | null): void {
  if (typeof window === 'undefined') return
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user))
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER)
  }
}

// Check if data is initialized
export function isInitialized(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(KEYS.INITIALIZED) === 'true'
}

export function setInitialized(): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEYS.INITIALIZED, 'true')
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Generate sale/return number
export function generateSaleNo(): string {
  const sales = getSales()
  const num = sales.length + 1
  return `INV-${String(num).padStart(6, '0')}`
}

export function generateReturnNo(): string {
  const returns = getReturns()
  const num = returns.length + 1
  return `RET-${String(num).padStart(6, '0')}`
}
