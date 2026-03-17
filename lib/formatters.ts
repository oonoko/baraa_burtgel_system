// Format number with thousand separators (Mongolian style)
export function formatNumber(num: number): string {
  return num.toLocaleString('mn-MN')
}

// Format currency (MNT - Mongolian Tugrik)
export function formatCurrency(amount: number): string {
  return `${formatNumber(amount)}₮`
}

// Format date in Mongolian format
export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('mn-MN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

// Format date with time
export function formatDateTime(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleString('mn-MN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Format percentage
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

// Get role display name in Mongolian
export function getRoleName(role: string): string {
  const roles: Record<string, string> = {
    admin: 'Админ',
    manager: 'Менежер',
    seller: 'Борлуулагч',
    viewer: 'Нягтлан',
  }
  return roles[role] || role
}

// Get payment method display name
export function getPaymentMethodName(method: string): string {
  const methods: Record<string, string> = {
    cash: 'Бэлэн',
    bank: 'Данс',
    card: 'Карт',
    credit: 'Зээл',
    other: 'Бусад',
  }
  return methods[method] || method
}

// Get payment status display name
export function getPaymentStatusName(status: string): string {
  const statuses: Record<string, string> = {
    paid: 'Төлөгдсөн',
    partial: 'Хэсэгчилсэн',
    unpaid: 'Төлөгдөөгүй',
  }
  return statuses[status] || status
}

// Get sale status display name
export function getSaleStatusName(status: string): string {
  const statuses: Record<string, string> = {
    completed: 'Гүйцэтгэсэн',
    cancelled: 'Цуцлагдсан',
    returned_partial: 'Хэсэгчлэн буцаалт',
    returned_full: 'Бүрэн буцаалт',
  }
  return statuses[status] || status
}

// Get inventory movement type name
export function getMovementTypeName(type: string): string {
  const types: Record<string, string> = {
    initial: 'Анхны үлдэгдэл',
    purchase: 'Худалдан авалт',
    sale: 'Борлуулалт',
    return: 'Буцаалт',
    cancel: 'Цуцлалт',
    adjust: 'Тохируулга',
  }
  return types[type] || type
}

// Get alert type name
export function getAlertTypeName(type: string): string {
  const types: Record<string, string> = {
    low_stock: 'Бага үлдэгдэл',
    out_of_stock: 'Дууссан',
    payment_due: 'Төлбөр хүлээгдэж буй',
    overdue: 'Хугацаа хэтэрсэн',
    high_return: 'Өндөр буцаалт',
  }
  return types[type] || type
}

// Shorten text with ellipsis
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}
