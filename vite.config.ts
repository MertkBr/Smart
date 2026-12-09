import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: '/Smart/',
<<<<<<< HEAD
})
=======
})
>>>>>>> 92e309aaa3d523b12ac61c3d2e0e9452a70d1f81
