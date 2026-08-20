# soft-bg

The eye-care background-color plugin for the DeepSeek Harness web UI: overrides
the app background (canvas + sidebar) per light/dark theme through the built-in
theme service's token-override API, with one-click presets.

## Language

**App background**:
The overall background of the application frame — the conversation canvas plus
the sidebar column. Distinct from the built-in "workspace" component (the
workspace-directory browser/picker), which the term "workspace" means inside DSH.
_Avoid_: workspace background, 工作区背景

**Canvas**:
The main conversation/content column of the app frame; its background token is
`--dsw-alias-bg-base`. The details pane is transparent and shows this color
through.
_Avoid_: main area, 主区域

**Sidebar**:
The left navigation/session-list column of the app frame; its background token is
`--dsw-specific-sidebar-fill` (grayish in light mode, deliberately different
from the canvas color).
_Avoid_: left panel, 左侧面板

**Surface**:
A region of the app frame with its own background token. Each surface carries its
own color in each theme mode, so surfaces may differ within one theme.
_Avoid_: panel, area, 区域

**Theme mode**:
The active light/dark scheme of the web client, driven by the
`body[data-ds-dark-theme]` attribute. The user's preference (light | dark |
system) lives in the built-in `ui-theme` settings namespace and is owned by the
built-in Appearance setting — plugins must not touch it.
_Avoid_: theme, 主题

**Token override**:
A plugin-provided theme layer applied with `ctx.theme.overrideTokens(packageId,
{ token: { light, dark } })`, stacked over the active theme and re-applied
automatically when the theme mode changes. The supported way for a plugin to
restyle the app, as opposed to injecting raw CSS.
_Avoid_: CSS injection, style override, 样式注入

**Settings namespace**:
A named settings section registered by the plugin's node half via
`@deepseek-ai/dsh-settings` and whitelisted in the host's
`WEB_SETTINGS_NAMESPACES` (apiproxy); the browser half reads and writes it
through a bound settings scope. An unwhitelisted namespace answers
`settings-not-exposed` and silently stays at defaults.
_Avoid_: config section, 配置项

**Global scope**:
The background-color plugin's coloring applies to the whole app frame for all
sessions and views — one color scheme, not per-session colors.
_Avoid_: per-session theming

**Color slot**:
One cell of the background-color plugin's settings: a surface (canvas or
sidebar) × theme mode (light or dark). A slot holds either a hex color or
follow-default.
_Avoid_: setting field, 配置位

**Follow default**:
A color slot's state of keeping the built-in theme color for its theme mode
(no token override applied). The default state of every slot; represented in
settings as an empty string.
_Avoid_: auto, 不干预

**Eye-care preset**:
A bundled group of colors for all four color slots (light/dark ×
canvas/sidebar), applied to the slots in one click. The plugin ships presets
(暖纸 / 护眼绿 / 柔和灰) plus a free color picker per slot.
_Avoid_: theme pack, 主题包
