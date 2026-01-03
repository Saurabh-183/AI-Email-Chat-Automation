// Import the functions you need from the SDKs you need

import { initializeApp, getApps, getApp } from 'firebase/app'

import { getMessaging, isSupported, type Messaging } from 'firebase/messaging'

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyCcm4w1kACQIFKltE8JzqT1xJ-7JVCIok8',
  authDomain: 'time-track-11abd.firebaseapp.com',
  projectId: 'time-track-11abd',
  storageBucket: 'time-track-11abd.firebasestorage.app',
  messagingSenderId: '772661150975',
  appId: '1:772661150975:web:0b42d678422fac4f42b8ca',
  measurementId: 'G-PL54LBEZT9'
}

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

// ✅ Initialize Messaging (only in browser)
let messaging: Messaging | null = null

if (typeof window !== 'undefined') {
  isSupported()
    .then(supported => {
      if (supported) {
        messaging = getMessaging(app)
      } else {
        console.warn('⚠️ Firebase Messaging is not supported in this browser.')
      }
    })
    .catch(err => console.error('Error checking FCM support:', err))
}

export { app, messaging }
