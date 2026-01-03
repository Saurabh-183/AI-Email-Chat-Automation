import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { api } from '@/services/api'
import CreateStation from '@/views/station/CreateStation'

interface StationPageProps {
  params: { id: string }
}

export default async function StationPage({ params }: StationPageProps) {
  const { id } = params
  const token = cookies().get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  try {
    const stationResponse = await api.station.getStationById(id, token)
    if (stationResponse?.error) {
      throw new Error(stationResponse.message || 'Failed to fetch station details')
    }

    const cookieHeader = cookies().toString()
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

    return <CreateStation stationData={stationResponse.data} districtList={districts} />
  } catch (error: any) {
    console.error('Station Page SSR Error:', error)
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Failed to load station details</h2>
        <p style={{ color: 'red' }}>{error.message}</p>
      </div>
    )
  }
}
