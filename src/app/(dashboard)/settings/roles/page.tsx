import { api } from '@/services/api'
import ListRole from '@/views/settings/RoleList'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function Page() {
  const token = cookies().get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  const result = await api.role.getAllRoles(token)

  if (result.error && result.message === 'Missing authentication token') {
    redirect('/login')
  }

  if (result.error) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h2>Failed to Load Roles</h2>
        <p>{result.message}</p>
      </div>
    )
  }

  return <ListRole token={token} data={result?.data} />
}
