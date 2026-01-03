'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AuthWatcher() {
  const router = useRouter()

  useEffect(() => {
    const checkExpiry = () => {
      const expiry = localStorage.getItem('tokenExpiry')
      if (expiry && Date.now() > Number(expiry)) {
        // Token expired → logout
        localStorage.removeItem('tokenExpiry')
        document.cookie = 'accessToken=; Max-Age=0; path=/;' // clear cookie
        router.replace('/login')
      }
    }

    checkExpiry() // check on load

    // Check every 1 minute
    const interval = setInterval(checkExpiry, 60 * 1000)
    return () => clearInterval(interval)
  }, [router])

  return null
}
