# dshopen 收录申请材料

提交地址：https://github.com/polang233/dsh-plugin-index/issues/new?template=plugin-add.yml

## Issue 标题

```text
[plugin-add] dsh-ai-intel
```

## 正文模板

```markdown
### 插件名称

AI 情报台 / dsh-ai-intel

### npm 包名

`dsh-ai-intel`

### 源码仓库

https://github.com/k4104/dsh-ai-intel

### 许可证

MIT

### 简介

DeepSeek Harness 的只读情报聚合看板：聚合 AI 建模、AI PCB、AI 编程、国务院政策、国际热点与 DSH 动态，标注来源，支持自动/手动刷新、AI 中文摘要、搜索、星标关注、相关优先和数据源开关。

### 主要功能

- 六个板块 + 全部混合流
- GitHub 全站/分领域总星与周增榜
- 国务院政策与央行、证监会、发改委、工信部
- 每板块 Top N AI 中文摘要，支持按需生成与缓存
- 星标关注；关注和同标签相关内容在最新/热度中优先
- 未读红点、滚动加载、返回顶部
- 设置中可启用/停用单个数据源

### 安装

npm 已发布（0.8.2）：

```bash
dsh plugin --profile desktop add dsh-ai-intel
```

### 截图

- https://raw.githubusercontent.com/k4104/dsh-ai-intel/main/docs/screenshots/01-overview.png
- https://raw.githubusercontent.com/k4104/dsh-ai-intel/main/docs/screenshots/02-favorite.png
- https://raw.githubusercontent.com/k4104/dsh-ai-intel/main/docs/screenshots/03-back-to-top.png

### 数据与安全说明

- 只采集公开信息，不登录、不发布、不绕过访问控制。
- 不接入 X / Facebook 原站，使用 Hacker News、Reddit 等公开平台替代。
- AI 摘要会把条目标题/描述发送给用户自己在 DSH 中配置的模型；用户可关闭自动摘要或停用数据源。
- 不做遥测，不上传用户数据。
- GitHub Token 仅通过环境变量或 DSH credentials 读取，不进入前端或仓库。
- 插件不修改 DSH 权限/审批，不执行任意命令。

### 已知限制

- Reddit 在当前出口 IP 下返回 403。
- 不包含导出；历史数据不自动清理。
- 关注优先只作用于最新/热度列表，不改变 GitHub 星榜和 DSH 周榜排行。
```
