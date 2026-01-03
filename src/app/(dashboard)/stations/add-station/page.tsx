import CreateStation from '@/views/station/CreateStation'
import { cookies } from 'next/headers'

export default async function AddStationPage() {
  try {
    const cookieStore = cookies()
    const cookieHeader = cookieStore.toString()

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_FRONTEND_URL ? process.env.NEXT_PUBLIC_FRONTEND_URL + '/api/districts' : '/api/districts'}`,
      {
        headers: {
          Cookie: cookieHeader
        },
        cache: 'no-store'
      }
    )

    if (!res.ok) {
      throw new Error('Failed to fetch districts')
    }

    const districts = await res.json()

    return <CreateStation districtList={districts} />
  } catch (error) {
    console.error('District SSR Error:', error)
    return <div>Failed to load districts</div>
  }
}
