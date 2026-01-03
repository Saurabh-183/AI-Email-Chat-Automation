import type { User } from '@/types/userType'
import { cookies } from 'next/headers'

export interface userApiResponse {
  message: string
  status: number
  case: User[]
}

export interface ApiError {
  error: true
  message: string
}

type ApiResult = userApiResponse | ApiError

export const userApi = {
  /**
   * Securely fetch dashboard summary data (server-side only)
   */
  async getAllUsers(authToken?: string): Promise<ApiResult> {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token' }
      }

      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/all-register-users`

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })

      if (!res.ok) {
        const text = await res.text()
        return { error: true, message: `Failed to fetch users data (${res.status}): ${text}` }
      }

      const data = (await res.json()) as userApiResponse
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('User API Error:', message)
      return { error: true, message }
    }
  }
}
