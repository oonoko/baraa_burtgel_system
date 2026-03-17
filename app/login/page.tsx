'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Package, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { useAuth } from '@/lib/auth-context'
import { Spinner } from '@/components/ui/spinner'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login, user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard')
    }
  }, [user, isLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    const result = await login(email, password)
    
    if (result.success) {
      router.push('/dashboard')
    } else {
      setError(result.error || 'Нэвтрэхэд алдаа гарлаа')
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Package className="h-7 w-7" />
          </div>
          <div>
            <CardTitle className="text-2xl">Бизнес удирдлагын систем</CardTitle>
            <CardDescription className="mt-2">
              Системд нэвтрэхийн тулд имэйл, нууц үгээ оруулна уу
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            
            <Field>
              <FieldLabel>Имэйл</FieldLabel>
              <Input
                type="email"
                placeholder="email@example.mn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </Field>
            
            <Field>
              <FieldLabel>Нууц үг</FieldLabel>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Нууц үг"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
            
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
              Нэвтрэх
            </Button>
          </form>

          <div className="mt-6 rounded-lg bg-muted/50 p-4">
            <p className="mb-3 text-sm font-medium text-muted-foreground">Туршилтын хэрэглэгчид:</p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded bg-background px-3 py-2">
                <span className="font-medium">Админ</span>
                <code className="text-muted-foreground">admin@demo.mn / admin123</code>
              </div>
              <div className="flex items-center justify-between rounded bg-background px-3 py-2">
                <span className="font-medium">Менежер</span>
                <code className="text-muted-foreground">manager@demo.mn / manager123</code>
              </div>
              <div className="flex items-center justify-between rounded bg-background px-3 py-2">
                <span className="font-medium">Борлуулагч</span>
                <code className="text-muted-foreground">seller@demo.mn / seller123</code>
              </div>
              <div className="flex items-center justify-between rounded bg-background px-3 py-2">
                <span className="font-medium">Нягтлан</span>
                <code className="text-muted-foreground">viewer@demo.mn / viewer123</code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
