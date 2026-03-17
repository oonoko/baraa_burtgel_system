'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import {
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Users,
  Package,
  AlertTriangle,
  RotateCcw,
  CreditCard,
  ArrowRight,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { Bar, BarChart, Line, LineChart, XAxis, YAxis, Pie, PieChart, Cell, ResponsiveContainer } from 'recharts'
import { StatCard } from '@/components/stat-card'
import { useAuth } from '@/lib/auth-context'
import { getSales, getProducts, getCustomers, getReturns, getCategories, getCategoryById, getCustomerById, getUserById } from '@/lib/storage'
import { formatCurrency, formatDate, getPaymentStatusName, getRoleName } from '@/lib/formatters'

export default function DashboardPage() {
  const { user, hasPermission } = useAuth()

  const stats = useMemo(() => {
    const sales = getSales()
    const products = getProducts()
    const customers = getCustomers()
    const returns = getReturns()
    const categories = getCategories()

    const now = new Date()
    const today = now.toISOString().split('T')[0]
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    // Filter sales by user if seller role
    const filteredSales = user?.role === 'seller' 
      ? sales.filter(s => s.createdBy === user.id)
      : sales

    const todaySales = filteredSales.filter(s => s.saleDate.startsWith(today) && s.status === 'completed')
    const monthSales = filteredSales.filter(s => s.saleDate.startsWith(thisMonth) && s.status === 'completed')

    const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalAmount, 0)
    const monthRevenue = monthSales.reduce((sum, s) => sum + s.totalAmount, 0)
    const monthProfit = monthSales.reduce((sum, s) => 
      sum + s.items.reduce((itemSum, item) => itemSum + item.profitAmount, 0), 0
    )
    const totalDue = filteredSales
      .filter(s => s.status === 'completed')
      .reduce((sum, s) => sum + s.dueAmount, 0)

    const lowStockProducts = products.filter(p => p.status === 'active' && p.currentStock <= p.minStock && p.currentStock > 0)
    const outOfStockProducts = products.filter(p => p.status === 'active' && p.currentStock === 0)

    // Monthly sales data for chart (last 6 months)
    const monthlyData = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = date.toLocaleDateString('mn-MN', { month: 'short' })
      
      const monthSalesData = filteredSales.filter(s => s.saleDate.startsWith(monthKey) && s.status === 'completed')
      const revenue = monthSalesData.reduce((sum, s) => sum + s.totalAmount, 0)
      const profit = monthSalesData.reduce((sum, s) => 
        sum + s.items.reduce((itemSum, item) => itemSum + item.profitAmount, 0), 0
      )
      
      monthlyData.push({ month: monthName, revenue: revenue / 1000000, profit: profit / 1000000 })
    }

    // Category sales distribution
    const categoryData = categories.map(cat => {
      const catSales = filteredSales
        .filter(s => s.status === 'completed')
        .flatMap(s => s.items)
        .filter(item => {
          const product = products.find(p => p.id === item.productId)
          return product?.categoryId === cat.id
        })
      const total = catSales.reduce((sum, item) => sum + item.lineTotal, 0)
      return { name: cat.name, value: total, fill: '' }
    }).filter(c => c.value > 0)

    const colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))']
    categoryData.forEach((item, index) => {
      item.fill = colors[index % colors.length]
    })

    // Top selling products
    const productSales: Record<string, { name: string; quantity: number; revenue: number; profit: number }> = {}
    filteredSales
      .filter(s => s.status === 'completed')
      .flatMap(s => s.items)
      .forEach(item => {
        const product = products.find(p => p.id === item.productId)
        if (!product) return
        if (!productSales[item.productId]) {
          productSales[item.productId] = { name: product.name, quantity: 0, revenue: 0, profit: 0 }
        }
        productSales[item.productId].quantity += item.quantity
        productSales[item.productId].revenue += item.lineTotal
        productSales[item.productId].profit += item.profitAmount
      })

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Recent sales
    const recentSales = filteredSales.slice(0, 10)

    return {
      todaySalesCount: todaySales.length,
      todayRevenue,
      monthSalesCount: monthSales.length,
      monthRevenue,
      monthProfit,
      totalDue,
      totalCustomers: customers.length,
      totalProducts: products.filter(p => p.status === 'active').length,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      returnsCount: returns.length,
      monthlyData,
      categoryData,
      topProducts,
      recentSales,
      lowStockProducts: lowStockProducts.slice(0, 5),
    }
  }, [user])

  const isSeller = user?.role === 'seller'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {isSeller ? 'Миний борлуулалт' : 'Хянах самбар'}
        </h1>
        <p className="text-muted-foreground">
          {isSeller 
            ? `Сайн байна уу, ${user?.name}! Өнөөдрийн таны борлуулалтын мэдээлэл.`
            : 'Бизнесийн гол үзүүлэлтүүд болон тайлан'
          }
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Өнөөдрийн борлуулалт"
          value={formatCurrency(stats.todayRevenue)}
          description={`${stats.todaySalesCount} захиалга`}
          icon={ShoppingCart}
        />
        <StatCard
          title="Энэ сарын орлого"
          value={formatCurrency(stats.monthRevenue)}
          description={`${stats.monthSalesCount} захиалга`}
          icon={DollarSign}
        />
        {hasPermission('view_profit_reports') && (
          <StatCard
            title="Энэ сарын ашиг"
            value={formatCurrency(stats.monthProfit)}
            description="Нийт ашиг"
            icon={TrendingUp}
          />
        )}
        {hasPermission('view_profit_reports') && (
          <StatCard
            title="Авлага"
            value={formatCurrency(stats.totalDue)}
            description="Төлөгдөөгүй дүн"
            icon={CreditCard}
          />
        )}
        {!hasPermission('view_profit_reports') && (
          <>
            <StatCard
              title="Нийт харилцагч"
              value={stats.totalCustomers}
              icon={Users}
            />
            <StatCard
              title="Нийт бараа"
              value={stats.totalProducts}
              icon={Package}
            />
          </>
        )}
      </div>

      {hasPermission('view_profit_reports') && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Нийт харилцагч"
            value={stats.totalCustomers}
            icon={Users}
          />
          <StatCard
            title="Нийт бараа"
            value={stats.totalProducts}
            icon={Package}
          />
          <StatCard
            title="Бага үлдэгдэл"
            value={stats.lowStockCount}
            description={`${stats.outOfStockCount} дууссан`}
            icon={AlertTriangle}
            className={stats.lowStockCount > 0 ? 'border-amber-200 bg-amber-50/50' : ''}
          />
          <StatCard
            title="Буцаалт"
            value={stats.returnsCount}
            description="Нийт буцаалт"
            icon={RotateCcw}
          />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Monthly Sales Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Сарын борлуулалт</CardTitle>
            <CardDescription>Сүүлийн 6 сарын орлого ба ашиг (сая төгрөгөөр)</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                revenue: { label: 'Орлого', color: 'hsl(var(--chart-1))' },
                profit: { label: 'Ашиг', color: 'hsl(var(--chart-2))' },
              }}
              className="h-[300px] w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyData}>
                  <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}М`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} name="Орлого" />
                  <Bar dataKey="profit" fill="var(--color-profit)" radius={[4, 4, 0, 0]} name="Ашиг" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Ангиллаар</CardTitle>
            <CardDescription>Борлуулалтын ангиллын хуваарилалт</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.categoryData.length > 0 ? (
              <ChartContainer
                config={Object.fromEntries(
                  stats.categoryData.map((item, index) => [
                    item.name,
                    { label: item.name, color: item.fill }
                  ])
                )}
                className="h-[300px] w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {stats.categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                Мэдээлэл байхгүй
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Sales */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Сүүлийн борлуулалт</CardTitle>
              <CardDescription>Сүүлд хийгдсэн борлуулалтууд</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/sales">
                Бүгдийг харах
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Дугаар</TableHead>
                  <TableHead>Харилцагч</TableHead>
                  <TableHead>Дүн</TableHead>
                  <TableHead>Төлөв</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentSales.slice(0, 5).map((sale) => {
                  const customer = sale.customerId ? getCustomerById(sale.customerId) : null
                  return (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.saleNo}</TableCell>
                      <TableCell>{customer?.name || 'Жижиглэн'}</TableCell>
                      <TableCell>{formatCurrency(sale.totalAmount)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            sale.paymentStatus === 'paid' ? 'default' :
                            sale.paymentStatus === 'partial' ? 'secondary' : 'destructive'
                          }
                        >
                          {getPaymentStatusName(sale.paymentStatus)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Top Products / Low Stock */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>
                {stats.lowStockCount > 0 ? 'Бага үлдэгдэлтэй бараа' : 'Их зарагдсан бараа'}
              </CardTitle>
              <CardDescription>
                {stats.lowStockCount > 0 
                  ? 'Нөөцлөх шаардлагатай бараанууд'
                  : 'Хамгийн их борлуулалттай бараа'
                }
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href={stats.lowStockCount > 0 ? '/dashboard/inventory' : '/dashboard/products'}>
                Бүгдийг харах
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats.lowStockCount > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Бараа</TableHead>
                    <TableHead className="text-right">Үлдэгдэл</TableHead>
                    <TableHead className="text-right">Доод хэмжээ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.lowStockProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={product.currentStock === 0 ? 'destructive' : 'secondary'}>
                          {product.currentStock}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {product.minStock}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Бараа</TableHead>
                    <TableHead className="text-right">Тоо</TableHead>
                    <TableHead className="text-right">Орлого</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.topProducts.map((product, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-right">{product.quantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(product.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
