import { cookies } from 'next/headers'

export const roleApi = {
  async getAllRoles(authToken?: string) {
    try {
      const token = authToken || cookies().get('accessToken')?.value
      if (!token) {
        return { error: true, message: 'Missing authentication token', data: [] }
      }

      const url = `${process.env.NEXT_PUBLIC_BASE_URL}/admin/list-user-role`
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      })

      if (!res.ok) {
        const message = await res.text()
        
        return { error: true, message: message || 'Failed to fetch roles', data: [] }
      }

      const json = await res.json()

      return { error: false, data: json?.userRoleList || [] }
    } catch (err: any) {
      return { error: true, message: err.message || 'Something went wrong', data: [] }
    }
  }
}
