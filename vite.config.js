import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const defaultUrl = process.env.VERCEL_URL
    ? 'https://' + process.env.VERCEL_URL
    : 'http://localhost:5173'
  const siteUrl = new URL(env.VITE_SITE_URL || defaultUrl)
  if (!['http:', 'https:'].includes(siteUrl.protocol))
    throw new Error('VITE_SITE_URL must be an HTTP or HTTPS URL.')

  // Social crawlers read the initial HTML before React or the hash router starts.
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'yearbook-sharing-metadata',
        transformIndexHtml(html) {
          return html.replaceAll('__SITE_ORIGIN__', siteUrl.origin)
        },
      },
    ],
  }
})
