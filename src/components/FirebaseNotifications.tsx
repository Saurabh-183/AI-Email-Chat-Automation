'use client'

import { useEffect } from 'react'
import { listenForMessages, requestNotificationPermission } from '@/libs/NotificationService'

const FirebaseNotifications = () => {
  useEffect(() => {
    // Ask for notification permission + get token
    requestNotificationPermission()

    // Listen for foreground messages
    listenForMessages()
  }, [])

  return null
}

export default FirebaseNotifications
