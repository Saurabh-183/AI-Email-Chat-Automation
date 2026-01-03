'use client'

import { getToken, onMessage, Messaging } from 'firebase/messaging'
import { messaging } from './firebase'

export const requestNotificationPermission = async (): Promise<string | null> => {
  if (typeof window === 'undefined') return null

  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notifications.')
    return null
  }

  if (!messaging) {
    console.warn('Firebase messaging is not initialized.')
    return null
  }

  try {
    const permission = await Notification.requestPermission()

    if (permission === 'granted') {
      const token = await getToken(messaging as Messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
      })

      if (token) {
        console.log('✅ FCM Token:', token)
        // You can optionally send this token to your backend for user-device mapping
      } else {
        console.warn('⚠️ Failed to retrieve FCM token.')
      }

      return token
    } else {
      console.warn('🚫 Notification permission not granted.')
      return null
    }
  } catch (error) {
    console.error('🔥 Error getting FCM token:', error)
    return null
  }
}

/**
 * Listen for foreground messages
 */
// export const listenForMessages = (): void => {
//   if (!messaging) return

//   onMessage(messaging, payload => {
//     console.log('📩 Foreground message received:', payload)

//     const { title, body, icon } = payload.notification || {}

//     // Show a desktop notification if permission is granted
//     if (Notification.permission === 'granted') {
//       new Notification(title ?? 'New Notification', {
//         body: body ?? '',
//         icon: icon ?? '/favicon.ico'
//       })
//     }
//   })
// }

export const listenForMessages = (callback?: (payload: any) => void): void => {
  if (typeof window === 'undefined' || !messaging) return

  onMessage(messaging, payload => {
    console.log('📩 Foreground FCM:', payload)

    if (callback) callback(payload)

    // Optional native notification
    const { title, body, icon } = payload.notification || {}
    if (Notification.permission === 'granted') {
      new Notification(title || `New Notification`, { body, icon: icon ?? '/favicon.ico' })
    }
  })
}
