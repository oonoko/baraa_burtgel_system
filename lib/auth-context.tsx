'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User, UserRole } from './types'
import { getCurrentUser, setCurrentUser, getUserByEmail } from './storage'
import { initializeDemoData } from './demo-data'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  hasPermission: (permission: Permission) => boolean
}

type Permission = 
  | 'view_dashboard'
  | 'view_users'
  | 'manage_users'
  | 'view_categories'
  | 'manage_categories'
  | 'view_products'
  | 'manage_products'
  | 'view_inventory'
  | 'manage_inventory'
  | 'view_customers'
  | 'manage_customers'
  | 'view_sales'
  | 'create_sales'
  | 'manage_sales'
  | 'view_returns'
  | 'manage_returns'
  | 'view_profit_reports'
  | 'view_reports'
  | 'view_alerts'
  | 'export_data'
  | 'manage_settings'

const rolePermissions: Record<UserRole, Permission[]> = {
  admin: [
    'view_dashboard', 'view_users', 'manage_users',
    'view_categories', 'manage_categories',
    'view_products', 'manage_products',
    'view_inventory', 'manage_inventory',
    'view_customers', 'manage_customers',
    'view_sales', 'create_sales', 'manage_sales',
    'view_returns', 'manage_returns',
    'view_profit_reports', 'view_reports',
    'view_alerts', 'export_data', 'manage_settings',
  ],
  manager: [
    'view_dashboard',
    'view_categories', 'manage_categories',
    'view_products', 'manage_products',
    'view_inventory', 'manage_inventory',
    'view_customers', 'manage_customers',
    'view_sales', 'create_sales', 'manage_sales',
    'view_returns', 'manage_returns',
    'view_profit_reports', 'view_reports',
    'view_alerts', 'export_data',
  ],
  seller: [
    'view_dashboard',
    'view_categories',
    'view_products',
    'view_inventory',
    'view_customers', 'manage_customers',
    'view_sales', 'create_sales',
    'view_alerts',
  ],
  viewer: [
    'view_dashboard',
    'view_categories',
    'view_products',
    'view_inventory',
    'view_customers',
    'view_sales',
    'view_returns',
    'view_profit_reports', 'view_reports',
    'view_alerts', 'export_data',
  ],
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Initialize demo data and check for existing session
    initializeDemoData()
    const savedUser = getCurrentUser()
    if (savedUser) {
      setUser(savedUser)
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const foundUser = getUserByEmail(email)
    
    if (!foundUser) {
      return { success: false, error: 'Хэрэглэгч олдсонгүй' }
    }
    
    if (foundUser.password !== password) {
      return { success: false, error: 'Нууц үг буруу байна' }
    }
    
    if (foundUser.status === 'inactive') {
      return { success: false, error: 'Хэрэглэгч идэвхгүй байна' }
    }
    
    setUser(foundUser)
    setCurrentUser(foundUser)
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    setCurrentUser(null)
  }

  const hasPermission = (permission: Permission): boolean => {
    if (!user) return false
    return rolePermissions[user.role].includes(permission)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function useRequireAuth() {
  const { user, isLoading } = useAuth()
  return { user, isLoading, isAuthenticated: !!user }
}
