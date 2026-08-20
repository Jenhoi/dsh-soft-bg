/**
 * Idempotent patch for the installed dsh-host-apiproxy settings allowlist.
 *
 * dsh only exposes settings namespaces to the browser that appear in the
 * hardcoded WEB_SETTINGS_NAMESPACES array of @deepseek-ai/dsh-host-apiproxy
 * (anything else answers `settings-not-exposed`, so the settings scope is
 * not readable/writable from the browser). There is no configuration seam for
 * third-party namespaces, so the workspace plugins add themselves to that
 * array.
 *
 * Run once per dsh installation, and again after every dsh update (updates
 * overwrite the installed package), then restart `dsh web`.
 *
 * Cross-platform: locates the npm or pnpm global root on Windows, macOS, and
 * Linux, and accepts both the nested and hoisted node_modules layouts.
 *
 * Usage (any location):
 *   node scripts/patch-apiproxy.mjs          (repo root or a package dir)
 *   npm run patch:apiproxy                   (repo root)
 *   node node_modules/dsh-radio-alert/scripts/patch-apiproxy.mjs   (packaged)
 *   node node_modules/dsh-soft-bg/scripts/patch-apiproxy.mjs       (packaged)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'

/** Every workspace plugin's settings namespace that must reach the browser. */
const NAMESPACES = ['radio-alert', 'soft-bg']
/** Namespaces from earlier plugin versions, replaced in place when present. */
const LEGACY_NAMESPACES = ['sc2-alert']

/** Run a command and return its trimmed stdout, or undefined on failure. */
function tryCommand(command, args) {
  try {
    const out = execFileSync(command, args, { encoding: 'utf8' }).trim()
    return out || undefined
  } catch {
    return undefined
  }
}

/** npm global root, then pnpm global root, then platform defaults. */
function globalRoots() {
  const roots = []
  for (const root of [
    tryCommand(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['root', '-g']),
    tryCommand(process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm', ['root', '-g']),
  ]) {
    if (root && !roots.includes(root)) roots.push(root)
  }
  if (process.platform === 'win32' && process.env.APPDATA) {
    roots.push(join(process.env.APPDATA, 'npm', 'node_modules'))
    roots.push(join(process.env.LOCALAPPDATA ?? '', 'pnpm', 'global', '5'))
    roots.push(join(homedir(), 'AppData', 'Local', 'pnpm', 'global', '5'))
  } else if (process.platform === 'darwin') {
    roots.push('/usr/local/lib/node_modules')
    roots.push(join(homedir(), '.local', 'share', 'pnpm', 'global', '5'))
  } else {
    roots.push('/usr/local/lib/node_modules')
    roots.push('/usr/lib/node_modules')
    roots.push(join(homedir(), '.local', 'share', 'pnpm', 'global', '5'))
    roots.push(join(homedir(), '.local', 'lib', 'node_modules'))
  }
  return roots
}

/** Candidate locations of the apiproxy lib/index.js under one global root. */
function candidates(root) {
  return [
    join(root, '@deepseek-ai', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-host-apiproxy', 'lib', 'index.js'),
    join(root, '@deepseek-ai', 'dsh-host-apiproxy', 'lib', 'index.js'),
  ]
}

function locate() {
  const tried = []
  for (const root of globalRoots()) {
    for (const file of candidates(root)) {
      tried.push(file)
      if (existsSync(file)) return file
    }
  }
  throw new Error(
    [
      'dsh-host-apiproxy not found. Looked for:',
      ...tried.map((f) => `  - ${f}`),
      'Is dsh installed globally? (npm i -g @deepseek-ai/dsh, or pnpm add -g @deepseek-ai/dsh)',
    ].join('\n'),
  )
}

const file = locate()
const source = readFileSync(file, 'utf8')

const block = /const WEB_SETTINGS_NAMESPACES = \[([\s\S]*?)\];/.exec(source)
if (!block) {
  throw new Error(`${file}: WEB_SETTINGS_NAMESPACES array not found — the installed dsh shape changed; patch manually.`)
}

// Migrate legacy namespaces (e.g. the pre-rename "sc2-alert" entry) in place.
let patched = block[0]
for (const legacy of LEGACY_NAMESPACES) {
  if (block[1].includes(`"${legacy}"`)) {
    patched = patched.replace(`"${legacy}"`, `"${NAMESPACES[0]}"`)
    console.log(`[dsh-plugins] migrated legacy "${legacy}" entry to "${NAMESPACES[0]}".`)
  }
}

// Insert any namespace that is still missing (idempotent).
for (const ns of NAMESPACES) {
  if (!patched.includes(`"${ns}"`)) {
    patched = patched.replace('const WEB_SETTINGS_NAMESPACES = [', `const WEB_SETTINGS_NAMESPACES = [\t"${ns}",`)
    console.log(`[dsh-plugins] ${file}: added "${ns}" to WEB_SETTINGS_NAMESPACES.`)
  }
}

if (patched !== block[0]) {
  writeFileSync(file, source.replace(block[0], patched))
}

for (const ns of NAMESPACES) {
  if (!patched.includes(`"${ns}"`)) {
    throw new Error(`${file}: failed to insert "${ns}" into WEB_SETTINGS_NAMESPACES.`)
  }
}

console.log('[dsh-plugins] WEB_SETTINGS_NAMESPACES now:', NAMESPACES.map((ns) => `"${ns}"`).join(', '))
console.log('[dsh-plugins] restart `dsh web` for the change to take effect.')
