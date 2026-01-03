import { api } from '@/services/api'
import AddRole from '@/views/settings/roles/AddRole'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

interface SingleRolePageProps {
  params: { id: string }
}

export default async function SingleRolePage({ params }: SingleRolePageProps) {
  const { id } = params
  const token = cookies().get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  const result = await api.role.getAllRoles(token)

  console.log('result:', result)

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

  // ✅ Find the role matching the id from the params
  const roleId = Number(id)
  const selectedRole = result.data?.find((r: any) => r.id === roleId)

  if (!selectedRole) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h2>Role Not Found</h2>
        <p>No role found with ID: {id}</p>
      </div>
    )
  }

  // ✅ Pass selected role + token to component
  return <AddRole token={token} roleData={selectedRole} />
}
