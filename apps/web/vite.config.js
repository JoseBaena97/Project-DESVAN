import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { designTokensPlugin } from './design-tokens.js'

export default defineConfig({
    // designTokensPlugin: variables CSS de los design tokens de @desvan/shared
    plugins: [react(), designTokensPlugin()],
    // El .env vive en la raíz del monorepo (lo comparte con Flask)
    envDir: '../../',
    server: {
        port: 3000
    },
    build: {
        outDir: 'dist'
    }
})
