import { request } from '../api/client'
import { mapUser } from '../api/mappers'
import type { ApiUser } from '../../types'
import type { User } from '../../types'

export const authService = {
  register: (input: {
    fullName: string
    email: string
    password: string
    phone?: string
  }) =>
    request<ApiUser>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  login: (email: string, password: string) =>
    request<{ accessToken: string; user: ApiUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<ApiUser>('/auth/me', { auth: true }).then(mapUser),

  forgotPassword: (email: string) =>
    request<{ message: string; devToken?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }),
}

export type { User }
