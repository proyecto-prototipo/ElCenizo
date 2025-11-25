import { defineConfig } from 'vite'

const repo = process.env.GITHUB_REPOSITORY?.split('/')?.[1] ?? ''
export default defineConfig({
  // Intentionally omitting @vitejs/plugin-react to avoid ESM/require mismatch during build on some
  // Windows/Node setups for this prototype. Vite/esbuild will still handle JSX via esbuild transforms.
  base: process.env.GITHUB_ACTIONS ? `/${repo}/` : '/'
})
