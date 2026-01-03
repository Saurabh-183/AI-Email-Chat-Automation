import { NextResponse } from 'next/server'
import { api } from '@/services/api'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const result = await api.station.createStation(body)
    return NextResponse.json(result, { status: result.error ? 400 : 200 })
  } catch (error) {
    console.error('Route error:', error)
    return NextResponse.json({ error: true, message: 'Server error while creating station' }, { status: 500 })
  }
}
