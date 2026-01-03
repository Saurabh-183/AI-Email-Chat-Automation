import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const token = cookies().get('accessToken')?.value

    if (!token) {
      return NextResponse.json({ error: 'Missing authentication token' }, { status: 401 })
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/admin/all-district`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      cache: 'no-store'
    })

    if (!res.ok) throw new Error(`Failed to fetch districts: ${res.status}`)

    const response = await res.json()

    const districts =
      response?.data?.map((d: any) => ({
        value: d.districtCode ?? d.id,
        label: d.districtName ?? 'Unknown District'
      })) ?? []

    return NextResponse.json(districts)
  } catch (err: any) {
    console.error('District API Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
