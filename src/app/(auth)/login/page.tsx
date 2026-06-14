'use client'

import { useActionState } from 'react'
import { FileText, Lock } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { loginAction, type LoginState } from './actions'

const initialState: LoginState = { error: '' }

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  )

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        {/* 로고 */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="bg-foreground text-background flex size-10 items-center justify-center rounded-lg">
            <FileText className="size-5" />
          </div>
          <h1 className="text-xl font-semibold">견적서 웹뷰어</h1>
          <p className="text-muted-foreground text-sm">관리자 로그인</p>
        </div>

        {/* 로그인 폼 */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Lock className="size-4" />
              로그인
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">비밀번호</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="관리자 비밀번호 입력"
                  autoComplete="current-password"
                  required
                  disabled={isPending}
                />
              </div>

              {state.error && (
                <p className="text-destructive text-sm" role="alert">
                  {state.error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? '로그인 중...' : '로그인'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
