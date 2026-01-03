// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/12.5.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/12.5.0/firebase-messaging-compat.js')

// ✅ Same config as firebase.ts
firebase.initializeApp({
  apiKey: 'AIzaSyCcm4w1kACQIFKltE8JzqT1xJ-7JVCIok8',
  authDomain: 'time-track-11abd.firebaseapp.com',
  projectId: 'time-track-11abd',
  storageBucket: 'time-track-11abd.firebasestorage.app',
  messagingSenderId: '772661150975',
  appId: '1:772661150975:web:0b42d678422fac4f42b8ca',
  measurementId: 'G-PL54LBEZT9'
})

const messaging = firebase.messaging()

// ✅ Handle background messages
messaging.onBackgroundMessage(payload => {
  console.log('📬 Received background message:', payload)

  const notificationTitle = payload.notification?.title || 'New Notification'
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: payload.notification?.icon || '/favicon.ico',
    data: {
      // 👇 Include the target URL (from FCM payload if available)
      url: payload.fcmOptions?.link || '/'
    }
  }

  self.registration.showNotification(notificationTitle, notificationOptions)
})

// ✅ Handle notification click
self.addEventListener('notificationclick', event => {
  console.log('🔔 Notification click:', event.notification.data)
  event.notification.close()

  const targetUrl = event.notification.data?.url || '/'

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      // Check if app is already open
      for (const client of clientList) {
        // If already open in a tab
        if (client.url.includes(self.location.origin)) {
          client.focus()
          client.navigate(targetUrl)
          return
        }
      }
      // If not open, open a new window
      return clients.openWindow(targetUrl)
    })
  )
})
