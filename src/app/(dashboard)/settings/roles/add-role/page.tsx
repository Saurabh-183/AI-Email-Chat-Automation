
import { redirect } from 'next/navigation'

import AddRole from '@/views/settings/roles/AddRole'

import { cookies } from 'next/headers'



export default function Page() {

  const token = cookies().get('accessToken')?.value
  if (!token) {
    redirect('/login')
  }

  return <AddRole token={token} />
}
