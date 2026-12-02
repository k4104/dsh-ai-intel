# AI 情报台 / DSH AI Intel

[![CI](https://github.com/k4104/dsh-ai-intel/actions/workflows/ci.yml/badge.svg)](https://github.com/k4104/dsh-ai-intel/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/dsh-ai-intel)](https://www.npmjs.com/package/dsh-ai-intel)
[![开放插件市场](https://img.shields.io/endpoint?url=https%3A%2F%2Fdshopen.org%2Fbadge%2Fdsh-ai-intel.json)](https://dshopen.org/zh/plugins/dsh-ai-intel/)
[![Release](https://img.shields.io/github/v/release/k4104/dsh-ai-intel)](https://github.com/k4104/dsh-ai-intel/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.2.x-4f7cff)](https://github.com/deepseek-ai)

DeepSeek Harness（DSH）的只读情报聚合插件。侧边栏一个入口，主区域一个多板块看板，把 AI 建模、AI PCB、AI 编程、国务院政策、国际热点与 DSH 动态集中展示，标注来源，支持自动/手动刷新、AI 中文摘要、搜索与星标关注。

> **当前版本：v0.8.2**
> npm 已发布，dshopen 已收录。可在 DSH「发现」搜索 **AI 情报台**，或使用 npm 标准安装；源码 `link:` 方式保留给本地开发。

## 界面预览

<p align="center">
  <img src="https://raw.githubusercontent.com/k4104/dsh-ai-intel/main/docs/screenshots/01-overview.png" alt="AI 情报台总览" width="49%" />
  <img src="https://raw.githubusercontent.com/k4104/dsh-ai-intel/main/docs/screenshots/02-favorite.png" alt="星标关注" width="49%" />
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/k4104/dsh-ai-intel/main/docs/screenshots/03-back-to-top.png" alt="返回顶部" width="70%" />
</p>

## 功能

| 功能 | 说明 |
|---|---|
| 六个板块 | AI 建模、AI PCB、AI 编程、国务院政策、国际热点、DSH 动态 |
| 混合流 | 「全部」标签按时间/热度混合展示 |
| GitHub 榜单 | 全站总星、7 日星增，以及 AI 建模 / AI PCB / AI 编程分领域榜 |
| 政策 | 国务院 + 央行、证监会、发改委、工信部等部委 |
| AI 摘要 | 每板块 Top N 自动生成，支持按需生成、缓存、失败重试 |
| 搜索 | 标题、摘要、描述、来源、标签；300ms 防抖 |
| 滚动加载 | 每页 40 条，滚动到底部自动加载，保留「加载更多」按钮 |
| 星标关注 | 每条内容左侧 `☆/★`；关注状态保存在本地 |
| 相关优先 | 关注内容及同具体标签内容在「最新/热度」列表中优先 |
| 未读红点 | 有新内容时侧栏图标显示红点，打开面板清零 |
| 返回顶部 | 顶部滚出视口后右下角出现按钮，一键平滑回顶 |
| 数据源开关 | 可在设置中启用/停用单个源，下一轮采集生效 |

**不包含**：导出、30 天自动保留/清理、登录或发布内容。

## 数据源

| 源 | 内容 | 默认间隔 |
|---|---|---|
| 中国政府网 | 国务院最新政策 | 15 分钟 |
| DSH 插件市场 | dshopen 插件索引 | 60 分钟 |
| GitHub | 总星 / 周增 / AI 分领域 | 15 分钟 |
| Hacker News | 首页热榜 | 15 分钟 |
| Reddit | MachineLearning / LocalLLaMA / embedded | 15 分钟；当前出口 IP 返回 403 |
| RSS | CNX Software / Hackaday / Qt Blog | 30 分钟 |
| arXiv | AI 建模 / PCB / 编程论文 | 60 分钟 |
| 央行 / 证监会 / 发改委 / 工信部 | 部委政策 | 60 分钟 |

单个源失败不影响其他板块；失败源保留旧缓存并显示状态。

## 安装

### 从源码安装（当前推荐）

需要 Node.js ≥ 22.19、DSH 0.2.x 桌面版。

```bash
git clone https://github.com/k4104/dsh-ai-intel.git
cd dsh-ai-intel
pnpm install
dsh plugin --profile desktop add "link:$(pwd)"
```

Windows PowerShell 示例：

```powershell
git clone https://github.com/k4104/dsh-ai-intel.git
cd dsh-ai-intel
pnpm install
dsh plugin --profile desktop add "link:G:\path\to\dsh-ai-intel"
```

安装后完全退出并重新打开 DSH；侧边栏出现「AI 情报台」。

> `link:` 适合本地开发和当前未上架阶段，不写入插件市场安装文档。

### 插件市场 / npm 安装

dshopen 已收录，可在 DSH「发现」搜索 **AI 情报台** / `dsh-ai-intel` 安装，或使用标准 CLI：

```bash
dsh plugin --profile desktop add dsh-ai-intel
```

### 卸载

```bash
dsh plugin --profile desktop remove dsh-ai-intel
```

或在 DSH 插件管理器中卸载，然后重启。卸载不会删除数据目录；彻底清理前请先备份：

```text
<DSH_HOME>/integrations/ai-intel
```

## 配置

打开面板右上角「设置」：

- **模型供应商 / 模型**：AI 摘要使用 DSH 当前配置的模型。
- **每板块预生成摘要数**：默认 10，可设 0 关闭自动摘要。
- **刷新间隔**：默认 15 分钟，保存后重建定时器。
- **数据源开关**：下一轮采集生效。

GitHub Token（可选）：

```bash
DSH_AI_INTEL_GITHUB_TOKEN=...
```

或写入 DSH credentials（引用名 `DSH_AI_INTEL_GITHUB_TOKEN`）。无 Token 时 GitHub 搜索按较低限额运行，全站快照降级。

### 数据目录

```text
<DSH_HOME>/integrations/ai-intel/
├── items.jsonl       # 条目
├── state.json        # 运行状态、未读游标、源状态
├── settings.json     # 非敏感设置
├── summaries.json    # AI 摘要缓存
├── favorites.json    # 星标关注
├── snapshots/github  # 每日星数快照
└── cache/
```

历史内容**不自动删除**；如需清理，请先备份再手动处理。

## 项目结构

```text
.
├── index.js                 # DSH Host 入口：服务装配与 RPC 注册
├── client.js                # 无构建 Web 客户端：侧栏、看板、设置
├── src/
│   ├── rpc.js               # /api/ai-intel RPC
│   ├── handlers.js          # status/snapshot/refresh/summarize/favorite...
│   ├── store.js             # JSONL + 内存索引、关注、排序
│   ├── scheduler.js         # 15 分钟调度与源隔离
│   ├── normalize.js         # 原始数据标准化
│   ├── dedupe.js / rank.js  # 去重与评分
│   ├── summarize.js         # AI 摘要队列与缓存
│   └── collectors/          # GitHub / 政策 / HN / RSS / arXiv / 部委
├── locale/                  # 中英文名称
├── scripts/                 # M2–M6 冒烟测试
├── cordis.patch.yml         # DSH bundle 补丁
└── .github/workflows/ci.yml # 语法、冒烟测试、npm pack 检查
```

客户端通过 DSH 槽位 `sidebar.panellist` 和 `main` 挂载；Host 通过 `ctx.connection.fetch.register` 暴露 `/api/ai-intel`。数据采集、摘要和关注均在本地完成，不引入前端构建步骤。

## 开发

```bash
pnpm install
node --check client.js
node scripts/m5-summary-smoke.mjs   # 摘要缓存/状态
node scripts/m6-smoke.mjs           # 关注优先/分页/设置
npm pack --dry-run                  # 检查发布内容
```

修改 `client.js` 后刷新 DSH 页面；修改 Host 代码后完全重启 DSH。

## 安全与隐私

- 只采集公开信息，不登录、不发布、不绕过访问控制。
- 不接入 X / Facebook 原站，使用 Hacker News、Reddit 等公开平台替代。
- AI 摘要会把条目标题/描述发送给 DSH 配置的模型；敏感内容请先停用摘要或关闭对应源。
- 关注状态、摘要和采集数据只保存在本地数据目录。
- 不做遥测，不上传用户数据。
- GitHub Token 仅通过环境变量或 DSH credentials 读取，不写入仓库。

## 已知限制

- Reddit 在当前出口 IP 下返回 403（JSON/RSS 均不可用）。
- 证监会等政府站点偶发网络失败；失败时保留缓存。
- 关注优先只作用于「最新/热度」；GitHub 星榜和 DSH 周榜保持原排行。
- 未实现导出与自动保留清理；历史数据需自行管理。
- dshopen 已收录；npm 与插件市场均可安装。
- 主要在 Windows 11 + DSH 0.2.2 上验证。

## 贡献

欢迎提交 Issue 或 Pull Request。提交前请：

1. 不提交 Token、代理凭据、个人数据目录或 `node_modules`。
2. 运行语法检查和 `scripts/m5-summary-smoke.mjs`、`scripts/m6-smoke.mjs`。
3. 新增数据源时同时更新源状态、限流和 README 数据源表。

## English

DSH AI Intel is a read-only dashboard plugin for DeepSeek Harness. It aggregates AI modeling, AI PCB, AI coding, Chinese State Council policy, global tech trends, and DSH ecosystem updates. It includes AI-generated Chinese summaries, search, source toggles, star/follow with related-item priority, unread badges, infinite scroll and a back-to-top button. No export or automatic retention is included. Install from source with `dsh plugin --profile desktop add "link:<path>"` until the npm/plugin-market release is available.

## License

MIT. See [LICENSE](./LICENSE).
