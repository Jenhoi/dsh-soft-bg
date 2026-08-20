# dsh-soft-bg

> **使用者请先阅读 [`docs/USAGE.zh.md`](docs/USAGE.zh.md)（随安装包分发）**——安装、配置、常见问题都在里面；本 README 面向开发者与维护者。

DeepSeek Harness Web 界面的护眼背景色插件：把**应用背景**（会话画布 + 侧栏）按**浅色/深色主题**分别替换为柔和颜色，内置三组一键护眼预设（暖纸 / 护眼绿 / 柔和灰），每个颜色槽都可独立设为「跟随默认」。

- 改色通过官方主题令牌覆盖 API（`ctx.theme.overrideTokens`）实现，**不注入任何 CSS**：自动跟随明暗主题与内置 Appearance 设置（Light/Dark/System）切换，不会与主题功能冲突。
- 只动背景（画布 `--dsw-alias-bg-base`、侧栏 `--dsw-specific-sidebar-fill`）；文字、气泡、浮层等全部保持默认。
- 配置项显示在 Settings → Plugins 的 `soft-bg` 卡片中，修改后**实时生效**。

## 分发给他人使用

插件以 npm 包形式分发，**使用者不需要任何构建工具**（tarball 内已含构建产物与补丁脚本）。

### 方式一：直接分发 tarball（无需 npm 账号）

作者侧（本机已构建）：

```powershell
cd E:\code\dsh-plugin\packages\soft-bg
npm pack        # prepack 会自动先构建，产出 dsh-soft-bg-1.0.0.tgz
```

把 `dsh-soft-bg-1.0.0.tgz` 发给使用者。使用者侧（Windows 示例，macOS/Linux 同理）：

```powershell
# 0. 前提：已全局安装 dsh（npm i -g @deepseek-ai/dsh 或 pnpm add -g @deepseek-ai/dsh）

# 1. 安装插件到 web profile（<路径> 换成 tgz 实际位置）
dsh plugin --profile web add D:\path\to\dsh-soft-bg-1.0.0.tgz

# 2. 给 dsh 打设置白名单补丁（从 profile 目录运行，脚本跨平台自动定位 dsh 安装）
dsh plugin --profile web exec node node_modules/dsh-soft-bg/scripts/patch-apiproxy.mjs

# 3. 在 C:\Users\<用户名>\.dsh\profiles\web\cordis.patch.yml 末尾追加：
```

```yaml
- insert:
    - id: soft-bg
      name: dsh-soft-bg
```

4. **重启 `dsh web`**，浏览器硬刷新（Ctrl+Shift+R），Settings → Plugins 应出现可展开的 `soft-bg` 卡片。

### 方式二：发布到 npm registry（需要 npm 账号）

```powershell
npm publish     # prepack 会自动先构建
```

使用者改为：

```powershell
dsh plugin --profile web add dsh-soft-bg
```

其余步骤（补丁、patch 行、重启）与方式一相同。

### 给使用者的注意事项

- **必须打 apiproxy 白名单补丁**（步骤 2），否则设置无法读写（dsh 已知限制，见 radio-alert 仓库 README 的说明）。
- 补丁脚本同时维护工作区全部插件的命名空间（`radio-alert`、`soft-bg`），幂等可重复执行；**每次升级 dsh 后需要重跑一次**再重启（升级会覆盖补丁）。
- 卸载：`dsh plugin --profile web remove dsh-soft-bg`，删除 patch 行，重启。

## 开发环境自用安装（源码方式）

```powershell
# 1. 在仓库根目录安装工作区依赖并构建本包
cd E:\code\dsh-plugin
pnpm install
pnpm --filter dsh-soft-bg run build

# 2. 安装进 web profile（等价于在 profile 目录执行 pnpm add，建立软链）
dsh plugin --profile web add E:\code\dsh-plugin\packages\soft-bg

# 3. 把下面的行追加到 C:\Users\DMH\.dsh\profiles\web\cordis.patch.yml
```

```yaml
- insert:
    - id: soft-bg
      name: dsh-soft-bg
```

4. **给 dsh 打设置白名单补丁**（一次性，见下方说明）：

```powershell
npm run patch:apiproxy   # 仓库根目录或本包目录均可
```

5. **重启 `dsh web`**（新增插件行/补丁都需要重启生效），然后硬刷新浏览器页面（Ctrl+Shift+R）。

## 配置（Settings → Plugins → soft-bg）

| 字段 | 默认 | 说明 |
|---|---|---|
| enabled | true | 总开关 |
| lightCanvas | #f5f0e6（暖纸） | 浅色主题·画布背景；留空 = 跟随默认 |
| lightSidebar | （空） | 浅色主题·侧栏背景；留空 = 跟随默认 |
| darkCanvas | （空） | 深色主题·画布背景；留空 = 跟随默认 |
| darkSidebar | （空） | 深色主题·侧栏背景；留空 = 跟随默认 |
| 预设 | — | 暖纸 / 护眼绿 / 柔和灰：一键填满四个颜色槽 |
| 恢复默认 | — | 四个颜色槽全部清空（回到跟随默认） |

## 工作原理

- 节点半（`src/index.ts`）：注册 `soft-bg` 设置命名空间（`applies: 'live'`），无 HTTP 路由。
- 浏览器半（`src/client/index.ts`）：订阅设置，把每个颜色槽组装成 `{ light, dark }` 令牌对，调用 `ctx.theme.overrideTokens('dsh-soft-bg', tokens)`；设置变化时先销毁旧层再重建新层。`enabled` 关闭或全部颜色槽为空时不做任何覆盖。
- 「跟随默认」一侧使用 `BUILTIN_TOKEN_COLORS`（src/shared.ts）中的 dsh rc.6 内置色值补齐；**若未来 dsh 版本改动默认色板，需同步更新该常量**（见文件内注释）。
- 设置卡片（`src/client/card.tsx`）注册进 `settings.plugin.item` 槽位，样式沿用 dsw 设计变量，深浅主题自适应。

## 开发

```powershell
cd E:\code\dsh-plugin
pnpm --filter dsh-soft-bg run typecheck   # tsc --noEmit
pnpm --filter dsh-soft-bg run build       # 产出 lib/index.js（node 半）与 lib/client.js（浏览器半）
pnpm --filter dsh-soft-bg run watch       # 增量重建；dsh 的 client-hmr 会自动热更浏览器插件（无需重启 dsh web）
```

## 卸载

```powershell
dsh plugin --profile web remove dsh-soft-bg
```

并从 `cordis.patch.yml` 删除 `soft-bg` 行，然后重启 `dsh web`。
