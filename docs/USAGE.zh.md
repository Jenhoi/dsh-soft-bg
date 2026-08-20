# dsh-soft-bg 使用说明

护眼背景色插件，用于 DeepSeek Harness 的 Web 界面（`dsh web`）。

把**应用背景**（会话画布 + 左侧栏）按**浅色/深色主题**分别替换为柔和颜色：

- 内置三组一键预设：**暖纸**（暖米白）、**护眼绿**（柔绿）、**柔和灰**（中性灰），每组的浅色/深色、画布/侧栏配色都经过可读性筛选。
- 每个「颜色槽」（浅色·画布 / 浅色·侧栏 / 深色·画布 / 深色·侧栏）都可以独立设置颜色，或设为**跟随默认**（保持主题内置色）。
- 只改背景；文字、气泡、浮层、启动屏等保持默认。
- 默认行为：安装启用后，浅色主题的画布自动换成暖纸色 `#f5f0e6`，其余跟随默认。

---

## 一、环境要求

- 已全局安装 DeepSeek Harness CLI：`npm i -g @deepseek-ai/dsh` 或 `pnpm add -g @deepseek-ai/dsh`
- 使用 `dsh web`（即 `web` profile），浏览器访问本机 GUI。

## 二、安装插件

拿到安装包 `dsh-soft-bg-1.0.0.tgz`（或从 npm 安装）后，在任意目录执行：

```powershell
# 方式 A：本地安装包
dsh plugin --profile web add D:\path\to\dsh-soft-bg-1.0.0.tgz

# 方式 B：已发布到 npm
dsh plugin --profile web add dsh-soft-bg
```

## 三、打设置白名单补丁（必须）

dsh 出于安全设计，只允许**白名单内**的设置项被浏览器读写；第三方插件的设置默认不可见。需要执行一次补丁脚本把本插件的设置加入白名单：

```powershell
dsh plugin --profile web exec node node_modules/dsh-soft-bg/scripts/patch-apiproxy.mjs
```

或手动进入 profile 目录执行：

```powershell
cd C:\Users\<你的用户名>\.dsh\profiles\web
node node_modules/dsh-soft-bg/scripts/patch-apiproxy.mjs
```

- 脚本自动定位 dsh 的安装位置（Windows / macOS / Linux，npm 或 pnpm 全局安装均可），并同时维护工作区插件的全部命名空间（`radio-alert`、`soft-bg`）。
- 看到 `added "soft-bg" to WEB_SETTINGS_NAMESPACES` 即成功；重复执行不会重复插入（幂等，无副作用）。
- **每次升级 dsh 后都需要重跑一次**（升级会覆盖补丁），然后重启 `dsh web`。

## 四、注册插件行

打开 profile 的配置文件 `cordis.patch.yml`（Windows：`C:\Users\<你的用户名>\.dsh\profiles\web\cordis.patch.yml`），在文件末尾追加：

```yaml
- insert:
    - id: soft-bg
      name: dsh-soft-bg
```

## 五、重启并验证

1. **重启 `dsh web`**（停止后重新启动）。
2. 浏览器**硬刷新**页面：`Ctrl+Shift+R`（或 macOS 的 `Cmd+Shift+R`）。
3. 打开 **Settings → Plugins**，应看到可展开的 **`soft-bg`** 卡片。
4. 浅色主题下画布应已变为暖纸色 `#f5f0e6`；在卡片里点任意预设可立即换色，开关「启用 / Enabled」可整体关掉。

## 六、设置项说明（Settings → Plugins → soft-bg 卡片）

| 设置项 | 默认 | 说明 |
|---|---|---|
| 启用 / Enabled | 开 | 总开关；关闭后恢复主题默认背景 |
| 预设 / Presets | — | 暖纸 / 护眼绿 / 柔和灰：一键套用整组（含浅色+深色、画布+侧栏） |
| 恢复默认 / Reset | — | 四个颜色槽全部清空，回到跟随默认 |
| 浅色主题·画布 / Light Canvas | #f5f0e6 | 浅色主题下会话画布背景色 |
| 浅色主题·侧栏 / Light Sidebar | 跟随默认 | 浅色主题下左侧栏背景色 |
| 深色主题·画布 / Dark Canvas | 跟随默认 | 深色主题下会话画布背景色 |
| 深色主题·侧栏 / Dark Sidebar | 跟随默认 | 深色主题下左侧栏背景色 |

每个颜色槽：勾选「跟随默认 / Follow default」则使用主题内置色；取消勾选后颜色选择器可自由选色，选择结果实时生效并保存到 dsh 的设置文档（`settings.yaml`）。

## 七、预设色板

| 预设 | 浅色画布 | 浅色侧栏 | 深色画布 | 深色侧栏 |
|---|---|---|---|---|
| 暖纸 | `#f5f0e6` | `#ece5d8` | `#1d1b16` | `#232019` |
| 护眼绿 | `#dfe9dc` | `#d4e0d0` | `#171c16` | `#1e241c` |
| 柔和灰 | `#ececec` | `#e2e2e2` | `#181818` | `#1e1e1e` |

![预设色板](soft-bg-preset-swatches.svg)（同目录的 `soft-bg-preset-swatches.svg` 可用浏览器打开查看色块）

## 八、常见问题

**颜色没变化？**
- 确认卡片「启用 / Enabled」处于开启状态。
- 确认至少有一个颜色槽**不是**「跟随默认」（安装后的默认只有浅色画布被设为暖纸色，其余跟随默认）。
- 检查当前主题：浅色/深色各用各的颜色，深色主题下改浅色槽不会生效。
- 是否硬刷新了页面（Ctrl+Shift+R）？

**Settings → Plugins 里没有 soft-bg 卡片？**
- 是否执行了第三节的补丁脚本？是否重启了 `dsh web`？重启时控制台若有插件相关报错，请把报错信息发给插件作者。

**设置改了没反应？**
- 确认补丁已执行（重复执行一次脚本看输出），未打补丁时设置只能读默认值。

**自定义颜色看不清文字？**
- 预设色板已考虑与默认文字色的对比度；自定义颜色下请自行留意可读性，浅色主题避免过深底色、深色主题避免过亮底色。

**升级 dsh 之后卡片不见了/设置不可改？**
- dsh 升级会覆盖补丁，重跑第三节的补丁脚本并重启 `dsh web` 即可。

## 九、卸载

```powershell
dsh plugin --profile web remove dsh-soft-bg
```

从 `cordis.patch.yml` 删除 `soft-bg` 行，然后重启 `dsh web`。

---

## 附：插件作者维护提示

- 发布新版：`pnpm --filter dsh-soft-bg run build` → 修改 `package.json` 版本号 → `cd packages\soft-bg && npm pack`，把新 tgz 发给使用者。
- 若 dsh 新版本改变了默认色板（`--dsw-alias-bg-base` / `--dsw-specific-sidebar-fill`），同步更新 `src/shared.ts` 的 `BUILTIN_TOKEN_COLORS`。
- 源码与开发说明见插件包内 `README.md`（仓库为多包工作区：`E:\code\dsh-plugin\packages\soft-bg`）。
