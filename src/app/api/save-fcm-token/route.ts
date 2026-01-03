import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL!

export async function POST(req: Request) {
  try {
    const { fcmToken, deviceType } = await req.json()

    // 🧩 Basic validation
    if (!fcmToken) {
      return NextResponse.json({ error: 'Missing FCM token' }, { status: 400 })
    }

    // 🔐 Get auth token from secure cookies
    const token = cookies().get('accessToken')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 📡 Send FCM token to backend API
    const res = await fetch(`${API_BASE_URL}/admin/register-fcm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ fcmToken, deviceType })
    })

    const data = await res.json()

    // ✅ Forward backend response back to frontend
    return NextResponse.json(data, { status: res.status })
  } catch (err) {
    console.error('🔥 FCM registration error:', err)
    return NextResponse.json({ error: 'Failed to register FCM token' }, { status: 500 })
  }
}
