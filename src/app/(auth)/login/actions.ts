'use server'

import { redirect } from 'next/navigation'
import { createSession } from '@/lib/auth/session'

export type LoginState = { error: string }

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const password = formData.get('password') as string

  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    return { error: '서버 설정 오류: 관리자 비밀번호가 설정되지 않았습니다.' }
  }

  if (password !== adminPassword) {
    return { error: '비밀번호가 올바르지 않습니다.' }
  }

  await createSession()
  redirect('/invoices')
}
