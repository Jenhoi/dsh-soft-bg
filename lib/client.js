window.__ModuleLoader__.load({
	id: "dsh-soft-bg",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/shared.ts
var SETTINGS_NAMESPACE = "soft-bg";
var SURFACE_TOKENS = {
  canvas: "--dsw-alias-bg-base",
  sidebar: "--dsw-specific-sidebar-fill"
};
var BUILTIN_TOKEN_COLORS = {
  "--dsw-alias-bg-base": { light: "#ffffff", dark: "rgb(21, 21, 23)" },
  "--dsw-specific-sidebar-fill": { light: "rgb(249, 250, 251)", dark: "rgb(27, 27, 28)" }
};
var COLOR_SLOTS = [
  { field: "lightCanvas", mode: "light", surface: "canvas" },
  { field: "lightSidebar", mode: "light", surface: "sidebar" },
  { field: "darkCanvas", mode: "dark", surface: "canvas" },
  { field: "darkSidebar", mode: "dark", surface: "sidebar" }
];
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

// src/client/card.tsx
var import_react = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
var import_jsx_runtime = require("react/jsx-runtime");
var card = {
  border: "1px solid var(--dsw-alias-border-l2)",
  background: "var(--dsw-alias-bg-layer-3)",
  borderRadius: 12,
  listStyle: "none",
  transition: "border-color .16s, background .16s"
};
var cardOpen = {
  background: "var(--dsw-alias-bg-layer-2)",
  borderColor: "var(--dsw-alias-label-dimmed)"
};
var header = {
  appearance: "none",
  width: "100%",
  font: "inherit",
  color: "inherit",
  textAlign: "left",
  cursor: "pointer",
  background: "transparent",
  border: 0,
  borderRadius: 12,
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "14px 16px"
};
var headText = { display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 };
var name = { color: "var(--dsw-alias-label-primary)", fontSize: 15, fontWeight: 600, lineHeight: 1.4 };
var description = { color: "var(--dsw-alias-label-tertiary)", fontSize: 13, lineHeight: 1.5 };
var chevron = {
  color: "var(--dsw-alias-label-tertiary)",
  flex: "none",
  display: "flex",
  transition: "transform .16s"
};
var body = { borderTop: "1px solid var(--dsw-alias-border-l2)", margin: "0 16px", paddingBottom: 12 };
var row = { display: "flex", alignItems: "center", gap: 10, margin: "8px 0" };
var label = { flex: "0 0 200px", color: "var(--dsw-alias-label-primary)" };
var hint = { color: "var(--dsw-alias-label-tertiary)", fontSize: 12, margin: "8px 0 0" };
var swatch = { display: "inline-block", width: 12, height: 12, borderRadius: "50%", border: "1px solid rgba(0,0,0,.3)" };
var presetBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  marginRight: 8,
  padding: "4px 10px",
  borderRadius: 8,
  border: "1px solid var(--dsw-alias-border-l2)",
  background: "transparent",
  color: "inherit",
  cursor: "pointer",
  font: "inherit",
  fontSize: 13
};
function useSettings(scope) {
  const snap = (0, import_react.useSyncExternalStore)(
    (listener) => scope.subscribe(listener),
    () => scope.getSnapshot()
  );
  return snap.status === "ready" && snap.value ? { ...DEFAULT_SETTINGS, ...snap.value } : { ...DEFAULT_SETTINGS };
}
function slotColor(settings, slot) {
  return settings[slot.field] || BUILTIN_TOKEN_COLORS[SURFACE_TOKENS[slot.surface]][slot.mode];
}
var MODE_LABEL = {
  light: "\u6D45\u8272\u4E3B\u9898 / Light theme",
  dark: "\u6DF1\u8272\u4E3B\u9898 / Dark theme"
};
var SURFACE_LABEL = {
  canvas: "\u753B\u5E03 / Canvas",
  sidebar: "\u4FA7\u680F / Sidebar"
};
function SoftBgCard({ scope }) {
  const [open, setOpen] = (0, import_react.useState)(false);
  const settings = useSettings(scope);
  const set = (field, value) => {
    void scope.set(field, value);
  };
  const applyPreset = (key) => {
    const preset = PRESETS[key];
    void scope.set("enabled", true);
    for (const slot of COLOR_SLOTS) void scope.set(slot.field, preset[slot.field]);
  };
  const resetAll = () => {
    for (const slot of COLOR_SLOTS) void scope.set(slot.field, "");
  };
  const slotRows = COLOR_SLOTS.map((slot) => {
    const value = settings[slot.field];
    const following = value === "";
    const display = slotColor(settings, slot);
    const pickerValue = /^#[0-9a-fA-F]{6}$/.test(display) ? display : "#000000";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: label, children: [
        MODE_LABEL[slot.mode],
        " \xB7 ",
        SURFACE_LABEL[slot.surface]
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "input",
        {
          type: "color",
          value: pickerValue,
          disabled: following,
          onChange: (e) => set(slot.field, e.target.value)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 13 }, children: following ? `\u8DDF\u968F\u9ED8\u8BA4\uFF08${display}\uFF09` : value }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { fontSize: 13, display: "inline-flex", alignItems: "center", gap: 4 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "checkbox",
            checked: following,
            onChange: (e) => set(slot.field, e.target.checked ? "" : display)
          }
        ),
        "\u8DDF\u968F\u9ED8\u8BA4 / Follow default"
      ] })
    ] }, slot.field);
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { style: { ...card, ...open ? cardOpen : void 0 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", style: header, "aria-expanded": open, onClick: () => setOpen(!open), children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: headText, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: name, children: "soft-bg" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: description, children: "\u62A4\u773C\u80CC\u666F\u8272\uFF1A\u753B\u5E03 + \u4FA7\u680F\uFF0C\u6309\u6D45\u8272/\u6DF1\u8272\u4E3B\u9898\u5206\u522B\u8BBE\u7F6E / Eye-care background colors for canvas and sidebar, per light/dark theme" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { ...chevron, transform: open ? "rotate(180deg)" : void 0 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.IconChevronDownOutline14, { size: 14 }) })
    ] }),
    open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: body, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: row, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: label, children: "\u542F\u7528 / Enabled" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: settings.enabled, onChange: (e) => set("enabled", e.target.checked) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: row, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: label, children: "\u9884\u8BBE / Presets" }),
        PRESET_ORDER.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", style: presetBtn, onClick: () => applyPreset(key), children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: key }),
          COLOR_SLOTS.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "span",
            {
              style: { ...swatch, backgroundColor: PRESETS[key][slot.field] }
            },
            slot.field
          ))
        ] }, key)),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", style: presetBtn, onClick: resetAll, children: "\u6062\u590D\u9ED8\u8BA4 / Reset" })
      ] }),
      slotRows,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: hint, children: "\u9884\u8BBE\u8272\u677F\u5DF2\u8003\u8651\u4E0E\u9ED8\u8BA4\u6587\u5B57\u8272\u7684\u5BF9\u6BD4\u5EA6\uFF1B\u81EA\u5B9A\u4E49\u989C\u8272\u65F6\u8BF7\u7559\u610F\u53EF\u8BFB\u6027\u3002\u7559\u7A7A\uFF08\u8DDF\u968F\u9ED8\u8BA4\uFF09\u5219\u4F7F\u7528\u4E3B\u9898\u5185\u7F6E\u8272\u3002" })
    ] }) : null
  ] });
}

// src/client/index.ts
var inject = ["theme", "settingsScope", "slots"];
function normalizeSettings(raw) {
  return {
    enabled: typeof raw?.enabled === "boolean" ? raw.enabled : DEFAULT_SETTINGS.enabled,
    lightCanvas: typeof raw?.lightCanvas === "string" ? raw.lightCanvas : DEFAULT_SETTINGS.lightCanvas,
    lightSidebar: typeof raw?.lightSidebar === "string" ? raw.lightSidebar : DEFAULT_SETTINGS.lightSidebar,
    darkCanvas: typeof raw?.darkCanvas === "string" ? raw.darkCanvas : DEFAULT_SETTINGS.darkCanvas,
    darkSidebar: typeof raw?.darkSidebar === "string" ? raw.darkSidebar : DEFAULT_SETTINGS.darkSidebar
  };
}
function buildOverrides(settings) {
  const tokens = {};
  for (const slot of COLOR_SLOTS) {
    const token = SURFACE_TOKENS[slot.surface];
    const builtin = BUILTIN_TOKEN_COLORS[token];
    const modes = tokens[token] ?? { light: builtin.light, dark: builtin.dark };
    modes[slot.mode] = settings[slot.field] || builtin[slot.mode];
    tokens[token] = modes;
  }
  return tokens;
}
function apply(ctx) {
  const scope = ctx.settingsScope.bind({ namespace: SETTINGS_NAMESPACE });
  let settings = normalizeSettings(void 0);
  let disposeOverride = null;
  const applyOverride = () => {
    if (disposeOverride) {
      disposeOverride();
      disposeOverride = null;
    }
    if (!settings.enabled) return;
    const hasExplicitColor = COLOR_SLOTS.some((slot) => settings[slot.field] !== "");
    if (!hasExplicitColor) return;
    disposeOverride = ctx.theme.overrideTokens("dsh-soft-bg", buildOverrides(settings));
  };
  const readSettings = () => {
    const snap = scope.getSnapshot();
    settings = normalizeSettings(snap.status === "ready" ? snap.value : void 0);
  };
  readSettings();
  ctx.effect(() => {
    applyOverride();
    const offSettings = scope.subscribe(() => {
      readSettings();
      applyOverride();
    });
    return () => {
      offSettings();
      if (disposeOverride) {
        disposeOverride();
        disposeOverride = null;
      }
    };
  }, "soft-bg: token override layer");
  ctx.slots.inject(
    "settings.plugin.item",
    () => ctx.slots.register(
      {
        name: "settings.plugin.item",
        id: "soft-bg",
        order: 40,
        inject: () => ({ scope })
      },
      SoftBgCard
    )
  );
}
		return module.exports;
	}
});
