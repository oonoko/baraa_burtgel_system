'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  FolderTree,
  Package,
  Warehouse,
  UserCircle,
  ShoppingCart,
  RotateCcw,
  TrendingUp,
  BarChart3,
  Bell,
  FileDown,
  Settings,
  LogOut,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { useAuth } from '@/lib/auth-context'
import { getRoleName } from '@/lib/formatters'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

const menuItems = [
  { title: 'Хянах самбар', icon: LayoutDashboard, href: '/dashboard', permission: 'view_dashboard' },
  { title: 'Хэрэглэгчид', icon: Users, href: '/dashboard/users', permission: 'view_users' },
  { title: 'Ангилал', icon: FolderTree, href: '/dashboard/categories', permission: 'view_categories' },
  { title: 'Бараа', icon: Package, href: '/dashboard/products', permission: 'view_products' },
  { title: 'Агуулах', icon: Warehouse, href: '/dashboard/inventory', permission: 'view_inventory' },
  { title: 'Харилцагч', icon: UserCircle, href: '/dashboard/customers', permission: 'view_customers' },
  { title: 'Борлуулалт', icon: ShoppingCart, href: '/dashboard/sales', permission: 'view_sales' },
  { title: 'Буцаалт', icon: RotateCcw, href: '/dashboard/returns', permission: 'view_returns' },
  { title: 'Ашгийн тайлан', icon: TrendingUp, href: '/dashboard/profit', permission: 'view_profit_reports' },
  { title: 'Тайлан', icon: BarChart3, href: '/dashboard/reports', permission: 'view_reports' },
  { title: 'Сануулга', icon: Bell, href: '/dashboard/alerts', permission: 'view_alerts' },
  { title: 'Экспорт', icon: FileDown, href: '/dashboard/export', permission: 'export_data' },
  { title: 'Тохиргоо', icon: Settings, href: '/dashboard/settings', permission: 'manage_settings' },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { user, logout, hasPermission } = useAuth()

  const filteredMenuItems = menuItems.filter(item => 
    hasPermission(item.permission as Parameters<typeof hasPermission>[0])
  )

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Package className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">Бизнес Систем</span>
            <span className="text-xs text-muted-foreground">Удирдлагын систем</span>
          </div>
        </Link>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Үндсэн цэс</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredMenuItems.slice(0, 7).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={pathname === item.href}>
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Тайлан & Бусад</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredMenuItems.slice(7).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={pathname === item.href}>
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        {user && (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary/10 text-primary">
                {user.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col overflow-hidden">
              <span className="truncate text-sm font-medium">{user.name}</span>
              <span className="text-xs text-muted-foreground">{getRoleName(user.role)}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={logout}
              title="Гарах"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
