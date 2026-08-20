/**
 * Settings card for the Plugins section (`settings.plugin.item` slot).
 *
 * Behaves like the built-in plugin cards: a header button expands/collapses
 * the controls (chevron rotates, card background shifts), and every control
 * writes its field through the settings scope the moment it changes, so
 * adjustments take effect live. One-click presets fill all four color slots;
 * "恢复默认 / Reset" clears them back to follow-default.
 *
 * The card chrome mirrors the built-in PluginCard styles (border/radius/
 * background via the dsw design-system variables, so the dark theme is
 * honored) but is self-contained: our bundle must not depend on another
 * plugin bundle's runtime exports.
 */
import { useState, useSyncExternalStore, type CSSProperties } from 'react'
import { IconChevronDownOutline14 } from '@deepseek-ai/dsh-client-ui-primitives'
import type { SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import {
  BUILTIN_TOKEN_COLORS,
  COLOR_SLOTS,
  DEFAULT_SETTINGS,
  PRESETS,
  PRESET_ORDER,
  SURFACE_TOKENS,
  type ColorSlot,
  type PresetKey,
  type SoftBgSettings,
} from '../shared.ts'

/** Props injected by the slot entry's inject factory (see client/index.ts). */
export interface SoftBgCardProps {
  /** Bound settings scope for the soft-bg namespace. */
  scope: SettingsScope<SoftBgSettings>
}

// Card chrome (values mirrored from the built-in PluginCard styles).
const card: CSSProperties = {
  border: '1px solid var(--dsw-alias-border-l2)',
  background: 'var(--dsw-alias-bg-layer-3)',
  borderRadius: 12,
  listStyle: 'none',
  transition: 'border-color .16s, background .16s',
}
const cardOpen: CSSProperties = {
  background: 'var(--dsw-alias-bg-layer-2)',
  borderColor: 'var(--dsw-alias-label-dimmed)',
}
const header: CSSProperties = {
  appearance: 'none',
  width: '100%',
  font: 'inherit',
  color: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  background: 'transparent',
  border: 0,
  borderRadius: 12,
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '14px 16px',
}
const headText: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }
const name: CSSProperties = { color: 'var(--dsw-alias-label-primary)', fontSize: 15, fontWeight: 600, lineHeight: 1.4 }
const description: CSSProperties = { color: 'var(--dsw-alias-label-tertiary)', fontSize: 13, lineHeight: 1.5 }
const chevron: CSSProperties = {
  color: 'var(--dsw-alias-label-tertiary)',
  flex: 'none',
  display: 'flex',
  transition: 'transform .16s',
}
const body: CSSProperties = { borderTop: '1px solid var(--dsw-alias-border-l2)', margin: '0 16px', paddingBottom: 12 }
const row: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, margin: '8px 0' }
const label: CSSProperties = { flex: '0 0 200px', color: 'var(--dsw-alias-label-primary)' }
const hint: CSSProperties = { color: 'var(--dsw-alias-label-tertiary)', fontSize: 12, margin: '8px 0 0' }
const swatch: CSSProperties = { display: 'inline-block', width: 12, height: 12, borderRadius: '50%', border: '1px solid rgba(0,0,0,.3)' }
const presetBtn: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  marginRight: 8,
  padding: '4px 10px',
  borderRadius: 8,
  border: '1px solid var(--dsw-alias-border-l2)',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: 13,
}

/** Effective settings: schema defaults overlaid with the served section. */
function useSettings(scope: SettingsScope<SoftBgSettings>): SoftBgSettings {
  // Arrow wrappers: React calls the subscribe/getSnapshot callbacks later
  // without binding `this`, and SettingsScopeController's methods rely on
  // `this.store` — bare method references would crash with "undefined.store".
  const snap = useSyncExternalStore(
    (listener: () => void) => scope.subscribe(listener),
    () => scope.getSnapshot(),
  )
  return snap.status === 'ready' && snap.value
    ? { ...DEFAULT_SETTINGS, ...(snap.value as Partial<SoftBgSettings>) }
    : { ...DEFAULT_SETTINGS }
}

/** The color a slot currently displays (explicit value or the built-in default). */
function slotColor(settings: SoftBgSettings, slot: ColorSlot): string {
  return settings[slot.field] || BUILTIN_TOKEN_COLORS[SURFACE_TOKENS[slot.surface]][slot.mode]
}

const MODE_LABEL: Record<'light' | 'dark', string> = {
  light: '浅色主题 / Light theme',
  dark: '深色主题 / Dark theme',
}
const SURFACE_LABEL: Record<'canvas' | 'sidebar', string> = {
  canvas: '画布 / Canvas',
  sidebar: '侧栏 / Sidebar',
}

export function SoftBgCard({ scope }: SoftBgCardProps) {
  const [open, setOpen] = useState(false)
  const settings = useSettings(scope)
  const set = (field: keyof SoftBgSettings, value: unknown): void => {
    void scope.set(field, value)
  }
  const applyPreset = (key: PresetKey): void => {
    const preset = PRESETS[key]
    void scope.set('enabled', true)
    for (const slot of COLOR_SLOTS) void scope.set(slot.field, preset[slot.field])
  }
  const resetAll = (): void => {
    for (const slot of COLOR_SLOTS) void scope.set(slot.field, '')
  }
  const slotRows = COLOR_SLOTS.map((slot) => {
    const value = settings[slot.field]
    const following = value === ''
    const display = slotColor(settings, slot)
    const pickerValue = /^#[0-9a-fA-F]{6}$/.test(display) ? display : '#000000'
    return (
      <div style={row} key={slot.field}>
        <span style={label}>
          {MODE_LABEL[slot.mode]} · {SURFACE_LABEL[slot.surface]}
        </span>
        <input
          type="color"
          value={pickerValue}
          disabled={following}
          onChange={(e) => set(slot.field, e.target.value)}
        />
        <span style={{ fontSize: 13 }}>{following ? `跟随默认（${display}）` : value}</span>
        <label style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <input
            type="checkbox"
            checked={following}
            onChange={(e) => set(slot.field, e.target.checked ? '' : display)}
          />
          跟随默认 / Follow default
        </label>
      </div>
    )
  })

  return (
    <li style={{ ...card, ...(open ? cardOpen : undefined) }}>
      <button type="button" style={header} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span style={headText}>
          <span style={name}>soft-bg</span>
          <span style={description}>
            护眼背景色：画布 + 侧栏，按浅色/深色主题分别设置 / Eye-care background colors for canvas and sidebar, per light/dark theme
          </span>
        </span>
        <span style={{ ...chevron, transform: open ? 'rotate(180deg)' : undefined }}>
          <IconChevronDownOutline14 size={14} />
        </span>
      </button>
      {open ? (
        <div style={body}>
          <div style={row}>
            <span style={label}>启用 / Enabled</span>
            <input type="checkbox" checked={settings.enabled} onChange={(e) => set('enabled', e.target.checked)} />
          </div>
          <div style={row}>
            <span style={label}>预设 / Presets</span>
            {PRESET_ORDER.map((key) => (
              <button type="button" key={key} style={presetBtn} onClick={() => applyPreset(key)}>
                <span>{key}</span>
                {COLOR_SLOTS.map((slot) => (
                  <span
                    key={slot.field}
                    style={{ ...swatch, backgroundColor: PRESETS[key][slot.field] }}
                  />
                ))}
              </button>
            ))}
            <button type="button" style={presetBtn} onClick={resetAll}>
              恢复默认 / Reset
            </button>
          </div>
          {slotRows}
          <div style={hint}>
            预设色板已考虑与默认文字色的对比度；自定义颜色时请留意可读性。留空（跟随默认）则使用主题内置色。
          </div>
        </div>
      ) : null}
    </li>
  )
}
