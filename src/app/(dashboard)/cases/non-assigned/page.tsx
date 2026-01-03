import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import NonAssigned from '@/views/cases/NonAssigned'

export default async function NonAssignedCasesPage() {
  const token = cookies().get('accessToken')?.value

  // Redirect if no auth token
  if (!token) redirect('/login')

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_FRONTEND_URL || ''}/api/districts`, {
      headers: {
        Cookie: cookies().toString()
      },
      cache: 'no-store'
    })

    if (!res.ok) {
      throw new Error(`Failed to fetch districts: ${res.status}`)
    }

    const districts = await res.json()

    // Pass SSR-fetched data as props
    return <NonAssigned abhi={token} districtList={districts} />
  } catch (error) {
    console.error('District SSR Error:', error)
    return <div>Failed to load districts</div>
  }
}
