/**
 * dsh-soft-bg build script.
 *
 * Two outputs:
 *  - lib/index.js   node half (ESM, runs inside the dsh process; @deepseek-ai/*
 *                   imports stay external so they resolve to the same
 *                   instances the dsh process uses).
 *  - lib/client.js  browser half (CJS body wrapped in the client module table's
 *                   registration handoff — the exact shape client-modules
 *                   serves at /plugins/<id>/client.js).
 *
 * `--watch` rebuilds both halves; the dsh client-hmr node half polls the
 * bundle files and hot-reloads the browser plugin on change.
 */
import { build, context } from 'esbuild'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const watch = process.argv.includes('--watch')

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

// Registration handoff template — mirrors the built-in client bundles.
const banner = [
  `window.__ModuleLoader__.load({`,
  `\tid: ${JSON.stringify(pkg.name)},`,
  `\tfactory: (require) => {`,
  `\t\tvar module = { exports: {} };`,
  `\t\tvar exports = module.exports;`,
].join('\n')

const footer = [
  `\t\treturn module.exports;`,
  `\t}`,
  `});`,
].join('\n')

/** @type {import('esbuild').BuildOptions[]} */
const configs = [
  {
    // Node half: host-side plugin (settings namespace).
    entryPoints: [join(root, 'src/index.ts')],
    outfile: join(root, 'lib/index.js'),
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: ['node20'],
    external: ['@deepseek-ai/*'],
    logLevel: 'info',
  },
  {
    // Browser half: runtime imports limited to the module table's platform
    // words (react / react/jsx-runtime come from the shell); everything else
    // is type-only and erased at build.
    entryPoints: [join(root, 'src/client/index.ts')],
    outfile: join(root, 'lib/client.js'),
    bundle: true,
    format: 'cjs',
    platform: 'browser',
    target: ['es2020'],
    external: ['react', 'react/jsx-runtime', '@deepseek-ai/dsh-client-ui-primitives'],
    banner: { js: banner },
    footer: { js: footer },
    logLevel: 'info',
  },
]

if (watch) {
  for (const options of configs) {
    const ctx = await context(options)
    await ctx.watch()
    console.log(`[dsh-soft-bg] watching ${options.entryPoints[0]} -> ${options.outfile}`)
  }
} else {
  for (const options of configs) {
    await build(options)
  }
  console.log('[dsh-soft-bg] build complete')
}
