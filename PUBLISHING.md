# 发布与插件市场收录

本文记录 `dsh-ai-intel` 的发布前检查、npm 发布和 dshopen 收录步骤。

## 当前状态

- [x] 公开 GitHub 仓库：https://github.com/k4104/dsh-ai-intel
- [x] `main` 已推送，tag `v0.8.1`，GitHub Release 已创建
- [x] CI 通过（语法检查、M5/M6 冒烟测试、`npm pack --dry-run`）
- [x] `package.json`：`license`、`repository`、`engines.dsh`、`dsh.bundle.patch`、`exports["./client"]` 齐全
- [x] 包名 `dsh-ai-intel` 在 npm 查询为 404（未被占用）
- [x] npm 发布：`0.8.1`、`0.8.2` 已发布（`npm view dsh-ai-intel version`）
- [x] dshopen 收录：issue #870 已通过并关闭；插件已进入公开索引
- [x] 标准安装验证：`dsh plugin --profile desktop add dsh-ai-intel@0.8.2` 成功，界面正常
- [x] README 插件市场徽章：已添加
- [x] 插件页：https://dshopen.org/zh/plugins/dsh-ai-intel/

## 1. 登录 npm

在终端中执行（需要 npm 账号 `k4104` 或对应所有者账号）：

```bash
npm login
npm whoami
```

或在 DSH 会话中直接输入：

```text
! npm login
```

不要使用 scope 包；当前包名就是 `dsh-ai-intel`。

### 2FA 发布方式

npm 账号启用了 2FA，`npm publish` 需要一次性验证码：

```bash
npm publish --otp=123456
```

或者在 npm 账号中创建 **Granular Access Token** 并开启 “bypass 2FA for publishing”，然后：

```bash
export NPM_TOKEN=...
npm config set //registry.npmjs.org/:_authToken "$NPM_TOKEN"
npm publish
```

不要把 token 写入仓库或本文档。

## 2. 发布前检查

```bash
cd "G:/DeepSeekHarness/Data/ai-intel-plugin"

node --check index.js
node --check client.js
node scripts/m5-summary-smoke.mjs
node scripts/m6-smoke.mjs
npm pack --dry-run
```

确认 tarball 包含：

- `index.js`
- `client.js`
- `src/**`
- `cordis.patch.yml`
- `locale/*.json`
- `icon.svg`
- `README.md`
- `CHANGELOG.md`
- `LICENSE`

不应包含 `node_modules`、数据目录、Token、日志、备份或本地绝对路径。

## 3. 发布

```bash
npm publish
```

发布后验证：

```bash
npm view dsh-ai-intel version
npm view dsh-ai-intel license repository
```

预期版本：`0.8.2`。

## 4. 提交 dshopen 收录

地址：

https://github.com/polang233/dsh-plugin-index/issues/new?template=plugin-add.yml

填写信息：

- 插件名：AI 情报台 / `dsh-ai-intel`
- npm 包：`dsh-ai-intel`
- 仓库：https://github.com/k4104/dsh-ai-intel
- 许可证：MIT
- 简介：DSH 只读情报聚合看板，覆盖 AI 建模、AI PCB、AI 编程、国务院政策、国际热点与 DSH 动态；支持 AI 中文摘要、搜索、星标关注、相关优先和数据源开关。
- 截图：
  - `docs/screenshots/01-overview.png`
  - `docs/screenshots/02-favorite.png`
  - `docs/screenshots/03-back-to-top.png`
- 说明：只采集公开信息；不登录、不绕过访问控制；不做遥测；AI 摘要会调用用户配置的 DSH 模型。

可直接使用 [docs/dshopen-submission.md](./docs/dshopen-submission.md) 的正文模板。

dshopen 索引大约每 6 小时重建一次，默认跟踪 npm `latest`。

## 5. 收录后

1. 在 README 顶部添加插件市场徽章：

```md
[![开放插件市场](https://img.shields.io/endpoint?url=https%3A%2F%2Fdshopen.org%2Fbadge%2Fdsh-ai-intel.json)](https://dshopen.org/zh/plugins/dsh-ai-intel/)
```

2. 确认 DSH「发现」中可搜索到「AI 情报台」。
3. 用标准方式安装验证：

```bash
dsh plugin --profile desktop add dsh-ai-intel
```

## 6. 版本升级

- 遵循 semver；破坏性变更提升主版本。
- 更新 `CHANGELOG.md` 和 `package.json` 版本。
- 重新跑 CI 和 `npm pack --dry-run`。
- `npm publish` 后创建对应 GitHub Release/tag。
