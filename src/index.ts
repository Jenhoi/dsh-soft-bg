/**
 * dsh-soft-bg node half: runs inside the dsh process.
 *
 * Registers the `soft-bg` settings namespace (rendered automatically as a
 * configuration card in Settings → Plugins; changes apply live). No HTTP
 * routes: the browser half applies everything through the theme service.
 */
import type { Context } from '@deepseek-ai/cordis'
import { settingsNamespace } from '@deepseek-ai/dsh-settings'
import z from '@deepseek-ai/schemastery'
import { DEFAULT_SETTINGS, SETTINGS_NAMESPACE } from './shared.ts'

const NS = settingsNamespace(SETTINGS_NAMESPACE)

const SoftBgSettingsSchema = z.object({
  enabled: z
    .boolean()
    .default(true)
    .description('启用护眼背景色 / Enable eye-care background colors'),
  lightCanvas: z
    .string()
    .default(DEFAULT_SETTINGS.lightCanvas)
    .description('浅色主题·画布背景（留空=跟随默认）/ Light theme canvas color (empty = follow default)'),
  lightSidebar: z
    .string()
    .default(DEFAULT_SETTINGS.lightSidebar)
    .description('浅色主题·侧栏背景（留空=跟随默认）/ Light theme sidebar color (empty = follow default)'),
  darkCanvas: z
    .string()
    .default(DEFAULT_SETTINGS.darkCanvas)
    .description('深色主题·画布背景（留空=跟随默认）/ Dark theme canvas color (empty = follow default)'),
  darkSidebar: z
    .string()
    .default(DEFAULT_SETTINGS.darkSidebar)
    .description('深色主题·侧栏背景（留空=跟随默认）/ Dark theme sidebar color (empty = follow default)'),
})

/** Register the settings namespace when the optional host service is composed. */
export function apply(ctx: Context): void {
  ctx.inject(['settings'], (settingsCtx) => {
    settingsCtx.settings.register(NS, SoftBgSettingsSchema, { applies: 'live' })
  })
}
