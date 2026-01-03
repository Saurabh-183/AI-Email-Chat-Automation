// app/api/station/update/[id]/route.ts
import { api } from '@/services/api'
import { NextResponse } from 'next/server'

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const { id } = params

    if (!id) {
      return NextResponse.json({ error: true, message: 'Station ID is required.' }, { status: 400 })
    }

    const result = await api.station.updateStation(id, body)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error updating station:', error)
    return NextResponse.json({ error: true, message: 'Failed to update station. Please try again.' }, { status: 500 })
  }
}
