import withPWA from 'next-pwa'

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true // Must stay here, not in PWA config
  }


}

const pwaConfig = withPWA({
  dest: 'public',
//   disable: process.env.NODE_ENV === 'development',
disable: false, // Force enable in development

  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: /^https?.*/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'offline-cache',
        networkTimeoutSeconds: 15
      }
    }
  ]
})

export default pwaConfig(nextConfig)