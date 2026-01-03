'use client'

import { useEffect } from 'react'

const ServiceWorkerRegister = () => {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js')
        .then(reg => console.log('✅ Firebase Service Worker registered:', reg))
        .catch(err => console.error('❌ Firebase Service Worker registration failed:', err))
    }
  }, [])

  return null
}

export default ServiceWorkerRegister
