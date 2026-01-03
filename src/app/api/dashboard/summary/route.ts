import { NextResponse } from 'next/server'

import { cookies } from 'next/headers'

// You can put this base URL in .env
const BASE_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard/summary`

export async function GET(req: Request) {
  try {
    // Extract query params from client request (optional)
    const { searchParams } = new URL(req.url)
    const district = searchParams.get('district') || 'gwl'

    // If your API requires auth, grab the accessToken from cookies
    const token = cookies().get('accessToken')?.value

    // Call the third-party API securely on the server
    const response = await fetch(`${BASE_URL}?district=${district}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }) // attach token if needed
      },
      cache: 'no-store' // ensure no caching of sensitive data
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch summary: ${response.statusText}`)
    }

    const data = await response.json()

    // You can sanitize/filter fields before returning if needed

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('GET /api/dashboard/summary error:', error)

    return NextResponse.json({ error: 'Failed to fetch dashboard summary' }, { status: 500 })
  }
}
