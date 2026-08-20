/**
 * dsh-soft-bg browser half: applies eye-care background colors to the app
 * background (canvas + sidebar) per theme mode through the official theme
 * token-override API, and registers the Settings → Plugins card.
 *
 * Overrides are expressed as `--dsw-*` token layers, never raw CSS: the theme
 * service resolves light/dark per the active scheme and stacks our layer on
 * top of the built-in Appearance setting automatically.
 */
import type { ClientContext, SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings-plugins/client'
// Augments ClientContext with ctx.theme; also exports ThemeTokenOverrides.
import type { ThemeTokenOverrides } from '@deepseek-ai/dsh-client-ui-theme/client'
import {
  BUILTIN_TOKEN_COLORS,
  COLOR_SLOTS,
  DEFAULT_SETTINGS,
  SETTINGS_NAMESPACE,
  SURFACE_TOKENS,
  type SoftBgSettings,
} from '../shared.ts'
import { SoftBgCard } from './card.tsx'

/** Required services: the theme registry, the settings transport, and the slot registry. */
export const inject = ['theme', 'settingsScope', 'slots']

/** Merge the served settings section over the product defaults. */
function normalizeSettings(raw: Partial<SoftBgSettings> | undefined): SoftBgSettings {
  return {
    enabled: typeof raw?.enabled === 'boolean' ? raw.enabled : DEFAULT_SETTINGS.enabled,
    lightCanvas: typeof raw?.lightCanvas === 'string' ? raw.lightCanvas : DEFAULT_SETTINGS.lightCanvas,
    lightSidebar: typeof raw?.lightSidebar === 'string' ? raw.lightSidebar : DEFAULT_SETTINGS.lightSidebar,
    darkCanvas: typeof raw?.darkCanvas === 'string' ? raw.darkCanvas : DEFAULT_SETTINGS.darkCanvas,
    darkSidebar: typeof raw?.darkSidebar === 'string' ? raw.darkSidebar : DEFAULT_SETTINGS.darkSidebar,
  }
}

/** Token layer for the current settings; follow-default sides keep the built-in value. */
function buildOverrides(settings: SoftBgSettings): ThemeTokenOverrides {
  const tokens: ThemeTokenOverrides = {}
  for (const slot of COLOR_SLOTS) {
    const token = SURFACE_TOKENS[slot.surface]
    const builtin = BUILTIN_TOKEN_COLORS[token]
    const modes = tokens[token] ?? { light: builtin.light, dark: builtin.dark }
    modes[slot.mode] = settings[slot.field] || builtin[slot.mode]
    tokens[token] = modes
  }
  return tokens
}

/**
 * Client plugin body: watch settings and re-apply the token override layer,
 * and register the settings card.
 * @param ctx - client cordis context.
 */
export function apply(ctx: ClientContext): void {
  const scope = ctx.settingsScope.bind<SoftBgSettings>({ namespace: SETTINGS_NAMESPACE })
  let settings: SoftBgSettings = normalizeSettings(undefined)
  let disposeOverride: (() => void) | null = null

  const applyOverride = (): void => {
    if (disposeOverride) {
      disposeOverride()
      disposeOverride = null
    }
    if (!settings.enabled) return
    const hasExplicitColor = COLOR_SLOTS.some((slot) => settings[slot.field] !== '')
    if (!hasExplicitColor) return
    disposeOverride = ctx.theme.overrideTokens('dsh-soft-bg', buildOverrides(settings))
  }

  const readSettings = (): void => {
    const snap = scope.getSnapshot()
    settings = normalizeSettings(snap.status === 'ready' ? (snap.value as Partial<SoftBgSettings> | undefined) : undefined)
  }

  readSettings()
  ctx.effect(() => {
    applyOverride()
    const offSettings = scope.subscribe(() => {
      readSettings()
      applyOverride()
    })
    return () => {
      offSettings()
      if (disposeOverride) {
        disposeOverride()
        disposeOverride = null
      }
    }
  }, 'soft-bg: token override layer')

  // Settings card in Settings → Plugins: the section declares the
  // `settings.plugin.item` list slot; each plugin registers its own card.
  ctx.slots.inject('settings.plugin.item', () =>
    ctx.slots.register(
      {
        name: 'settings.plugin.item',
        id: 'soft-bg',
        order: 40,
        inject: () => ({ scope: scope as SettingsScope<SoftBgSettings> }),
      },
      SoftBgCard,
    ),
  )
}
