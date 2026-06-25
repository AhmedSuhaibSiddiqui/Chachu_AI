import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Ignore backend, log files, temporary DBs, and cache folders to prevent accidental full page reloads
      ignored: [
        '**/node_modules/**',
        '**/.git/**',
        '**/.gemini/**',
        '**/backend/**',
        '**/*.db*',
        '**/*.log'
      ]
    }
  }
})
