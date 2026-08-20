// src/index.ts
import { settingsNamespace } from "@deepseek-ai/dsh-settings";
import z from "@deepseek-ai/schemastery";

// src/shared.ts
var SETTINGS_NAMESPACE = "soft-bg";
var PRESETS = {
  "\u6696\u7EB8": { lightCanvas: "#f5f0e6", lightSidebar: "#ece5d8", darkCanvas: "#1d1b16", darkSidebar: "#232019" },
  "\u62A4\u773C\u7EFF": { lightCanvas: "#dfe9dc", lightSidebar: "#d4e0d0", darkCanvas: "#171c16", darkSidebar: "#1e241c" },
  "\u67D4\u548C\u7070": { lightCanvas: "#ececec", lightSidebar: "#e2e2e2", darkCanvas: "#181818", darkSidebar: "#1e1e1e" }
};
var PRESET_ORDER = Object.keys(PRESETS);
var DEFAULT_SETTINGS = {
  enabled: true,
  lightCanvas: PRESETS["\u6696\u7EB8"].lightCanvas,
  lightSidebar: "",
  darkCanvas: "",
  darkSidebar: ""
};

// src/index.ts
var NS = settingsNamespace(SETTINGS_NAMESPACE);
var SoftBgSettingsSchema = z.object({
  enabled: z.boolean().default(true).description("\u542F\u7528\u62A4\u773C\u80CC\u666F\u8272 / Enable eye-care background colors"),
  lightCanvas: z.string().default(DEFAULT_SETTINGS.lightCanvas).description("\u6D45\u8272\u4E3B\u9898\xB7\u753B\u5E03\u80CC\u666F\uFF08\u7559\u7A7A=\u8DDF\u968F\u9ED8\u8BA4\uFF09/ Light theme canvas color (empty = follow default)"),
  lightSidebar: z.string().default(DEFAULT_SETTINGS.lightSidebar).description("\u6D45\u8272\u4E3B\u9898\xB7\u4FA7\u680F\u80CC\u666F\uFF08\u7559\u7A7A=\u8DDF\u968F\u9ED8\u8BA4\uFF09/ Light theme sidebar color (empty = follow default)"),
  darkCanvas: z.string().default(DEFAULT_SETTINGS.darkCanvas).description("\u6DF1\u8272\u4E3B\u9898\xB7\u753B\u5E03\u80CC\u666F\uFF08\u7559\u7A7A=\u8DDF\u968F\u9ED8\u8BA4\uFF09/ Dark theme canvas color (empty = follow default)"),
  darkSidebar: z.string().default(DEFAULT_SETTINGS.darkSidebar).description("\u6DF1\u8272\u4E3B\u9898\xB7\u4FA7\u680F\u80CC\u666F\uFF08\u7559\u7A7A=\u8DDF\u968F\u9ED8\u8BA4\uFF09/ Dark theme sidebar color (empty = follow default)")
});
function apply(ctx) {
  ctx.inject(["settings"], (settingsCtx) => {
    settingsCtx.settings.register(NS, SoftBgSettingsSchema, { applies: "live" });
  });
}
export {
  apply
};
