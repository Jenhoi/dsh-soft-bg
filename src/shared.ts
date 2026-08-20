/**
 * Shared constants for both halves. This module must stay free of imports so
 * it can be bundled into the browser half without pulling in host-only code.
 */

/** Settings namespace owned by the soft-bg plugin (shown in Settings → Plugins). */
export const SETTINGS_NAMESPACE = 'soft-bg' as const

/** App surfaces and the design tokens that carry their background colors. */
export const SURFACE_TOKENS = {
  canvas: '--dsw-alias-bg-base',
  sidebar: '--dsw-specific-sidebar-fill',
} as const

/**
 * Built-in values of the surface tokens on the supported dsh version (rc.6),
 * used for the side of a token that follows the built-in default. Bump these
 * if a future dsh release changes its palette.
 */
export const BUILTIN_TOKEN_COLORS: Record<string, { light: string; dark: string }> = {
  '--dsw-alias-bg-base': { light: '#ffffff', dark: 'rgb(21, 21, 23)' },
  '--dsw-specific-sidebar-fill': { light: 'rgb(249, 250, 251)', dark: 'rgb(27, 27, 28)' },
}

/**
 * The plugin's settings shape (mirrors the host schema in src/index.ts).
 * Empty string means "follow the built-in default" for that slot.
 */
export interface SoftBgSettings {
  enabled: boolean
  lightCanvas: string
  lightSidebar: string
  darkCanvas: string
  darkSidebar: string
}

/** One color slot: the settings field driving one surface × theme mode pair. */
export interface ColorSlot {
  field: keyof Omit<SoftBgSettings, 'enabled'>
  mode: 'light' | 'dark'
  surface: keyof typeof SURFACE_TOKENS
}

/** All four color slots, in the order the settings card presents them. */
export const COLOR_SLOTS: ColorSlot[] = [
  { field: 'lightCanvas', mode: 'light', surface: 'canvas' },
  { field: 'lightSidebar', mode: 'light', surface: 'sidebar' },
  { field: 'darkCanvas', mode: 'dark', surface: 'canvas' },
  { field: 'darkSidebar', mode: 'dark', surface: 'sidebar' },
]

/** One-click eye-care presets: a color for every slot. */
export const PRESETS = {
  '暖纸': { lightCanvas: '#f5f0e6', lightSidebar: '#ece5d8', darkCanvas: '#1d1b16', darkSidebar: '#232019' },
  '护眼绿': { lightCanvas: '#dfe9dc', lightSidebar: '#d4e0d0', darkCanvas: '#171c16', darkSidebar: '#1e241c' },
  '柔和灰': { lightCanvas: '#ececec', lightSidebar: '#e2e2e2', darkCanvas: '#181818', darkSidebar: '#1e1e1e' },
} as const

export type PresetKey = keyof typeof PRESETS

/** Preset order for the settings card. */
export const PRESET_ORDER = Object.keys(PRESETS) as PresetKey[]

/** Default settings: enabled, warm-paper light canvas, everything else follows the built-in default. */
export const DEFAULT_SETTINGS: SoftBgSettings = {
  enabled: true,
  lightCanvas: PRESETS['暖纸'].lightCanvas,
  lightSidebar: '',
  darkCanvas: '',
  darkSidebar: '',
}
