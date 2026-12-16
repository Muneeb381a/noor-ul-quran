import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Lists every built file for the service worker to cache on install
function precacheList() {
  let outDir
  let version
  return {
    name: 'precache-list',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    // A new build changes sw.js, so browsers install it and drop the old files
    closeBundle() {
      const sw = join(outDir, 'sw.js')
      writeFileSync(sw, readFileSync(sw, 'utf8').replace('nq-shell-dev', `nq-shell-${version}`))
    },
    generateBundle(_, bundle) {
      const publicFiles = readdirSync('public', { withFileTypes: true }).filter((f) => f.isFile()).map((f) => f.name)
      const files = [...Object.keys(bundle), ...publicFiles]
        .filter((file) => file !== 'sw.js')
        .map((file) => `/${file}`)
      const source = JSON.stringify([...new Set(['/index.html', ...files])])
      version = createHash('sha256').update(source).digest('hex').slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'precache.json', source })
    },
  }
}

export default defineConfig({
  plugins: [react(), precacheList()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
