import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

// Build the downloadable HTML viewer from the same module as the React package.
// The studio loads this string lazily, only when a widget is exported.
export function storefrontBundle() {
  const id = 'virtual:v10-storefront'
  const source = fileURLToPath(new URL('./viewer.js', import.meta.url))
  return {
    name: 'v10-offline-storefront',
    resolveId(name) {
      if (name === id) return '\0' + id
    },
    async load(name) {
      if (name !== '\0' + id) return
      this.addWatchFile(source)
      const resolvePackage = createRequire(import.meta.url).resolve
      const licenses = await Promise.all(['three', 'fflate'].map(async name =>
        readFile(resolve(dirname(resolvePackage(name)), '..', 'LICENSE'), 'utf8')))
      const { outputFiles } = await build({
        entryPoints: [source],
        write: false,
        bundle: true,
        format: 'iife',
        globalName: 'ShopViewer',
        minify: true,
        target: 'es2020',
        legalComments: 'eof',
        banner: { js: '/*!\n' + licenses.join('\n') + '\n*/' },
      })
      const packed = gzipSync(outputFiles[0].contents, { level: 9 }).toString('base64')
      return 'export default ' + JSON.stringify(packed)
    },
  }
}
