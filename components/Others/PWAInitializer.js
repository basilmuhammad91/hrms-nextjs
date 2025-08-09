// components/PWAInitializer.js
'use client'

import { useEffect } from 'react'

export default function PWAInitializer() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      const registerServiceWorker = async () => {
        if ('serviceWorker' in navigator) {
          try {
            await navigator.serviceWorker.register('/sw.js')
            console.log('SW registered in development mode')
          } catch (error) {
            console.error('SW registration failed:', error)
          }
        }
      }
      
      window.addEventListener('load', registerServiceWorker)
      return () => window.removeEventListener('load', registerServiceWorker)
    }
  }, [])

  return null
}