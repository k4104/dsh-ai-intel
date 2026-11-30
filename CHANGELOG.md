# Changelog

## 0.8.2 — 2026-11-30

- Documentation release: npm badges, npm install instructions, and dshopen submission status.

## 0.8.1 — 2026-11-30

- Republish after an npm staging placeholder occupied 0.8.0. No functional changes.

## 0.8.0 — 2026-11-30

- Added per-source enable/disable checkboxes in settings; changes apply on the next collection run.
- Added the source list to the settings dialog, including Reddit and ministry sources.

## 0.7.1 — 2026-11-30

- Added a floating “back to top” button that appears after the header scrolls out of view and smoothly returns to the top.

## 0.7.0 — 2026-11-30

- Narrowed the plugin to read-only information viewing.
- Removed Markdown/JSON export (client dialog, RPC, Store exporter).
- Removed 30-day retention and the retention setting; historical content is no longer auto-pruned.
- Fixed mouse-wheel scrolling: the panel is now its own scroll container.
- Added star/follow per item, persisted in `favorites.json`.
- Followed items and related items (shared specific tags) are prioritized in latest/hot lists.
- Added `toggleFavorite` RPC and favorite/related flags on snapshot items.

## 0.6.0 — 2026-11-30

- M6 experience milestone.
- Added scroll pagination with an IntersectionObserver sentinel and a manual “load more” fallback; silent refresh preserves the current page size.
- Added sidebar unread red dot backed by a small polling store and `markRead`.
- Added Markdown/JSON export via `export` RPC, with board/all scope, 7/30-day range, 5 MB guard and sanitized JSON.
- Export uses the File System Access API save picker when available, with a Blob anchor fallback.
- Expanded settings with refresh interval and retention days.
- Added M6 smoke test for export, pagination and settings merge.

## 0.5.0 — 2026-11-30

- M5 AI summary milestone.
- Added `Summarizer` using `ctx.llm.stream`: model discovery, auto Top N per board, on-demand generation, 3-way concurrency, daily cap and 45s per-attempt timeout.
- Added `summaries.json` cache with content hash, pending/failed states and summary merging in queries.
- Added summary UI: AI summary block, generate/retry button, pending polling and a summary settings dialog (provider/model/Top N).
- Default model resolution uses the first configured provider; in this environment `deepseek-official / deepseek-flash` works. Model selection is persisted in settings.
- LLM requests use content blocks (`system` + `messages`) and a session id; empty output is retried once with a “put the answer in the body” nudge.

## 0.4.0 — 2026-11-30

- M4 coverage milestone: all six boards now have content or an explicit empty state.
- Added Hacker News front-page collector (points/comments metrics).
- Added Reddit public JSON collector (source degrades to failed on HTTP 403 in the current network).
- Added RSS collector for CNX Software, Hackaday and Qt Blog.
- Added arXiv collector for AI modeling / PCB / coding papers (fail-fast when the API is unavailable).
- Added generic ministry collectors for PBC, CSRC, NDRC and MIIT.
- Added multi-board storage: GitHub repositories also appear in their AI board via `boards`.
- Client: seven tabs (All + six boards), international source selector (All/GitHub/domains/HN/Reddit), HN/Reddit metrics.

## 0.3.0 — 2026-11-30

- M3 GitHub milestone.
- Added GitHub Search API collector: full-site total stars, weekly growth, and AI modeling / AI PCB / AI coding domains.
- Added daily GitHub snapshots (top 200 without a token, top 1000 with `DSH_AI_INTEL_GITHUB_TOKEN`), 14-day retention and seven-day deltas.
- Added first-week new-repository fallback for the weekly board.
- Added `GitHub 热点` tab, domain selector, total/weekly sorting, language badges and rate-limit-aware requests.
- Added Store snapshot reads/writes and tag filtering.

## 0.2.0 — 2026-11-30

- M2 data milestone.
- Added Host RPC (`/api/ai-intel`), JSONL store, settings, scheduler and source health.
- Added State Council policy collector (`gov.cn` `ZUIXINZHENGCE.json`, 1117 items).
- Added DSH plugin market collector (`dshopen.org/index.json`, 1526 normalized entries).
- Added normalization, exact dedupe, scoring and latest/hot/weekly/stars ordering.
- Replaced the placeholder panel with the M2 dashboard: tabs, search, manual refresh, source status and metrics.
- Added smoke scripts for collectors/store and scheduler.

## 0.1.0 — 2026-11-30

- Initial M1 skeleton.
- Added publishable `package.json` with `dsh` bundle/client manifest and locale/icon.
- Added Host entry placeholder (`index.js`).
- Added Client sidebar entry and placeholder main panel (`client.js`).
- Added `cordis.patch.yml`, `locale/zh.json`, `locale/en.json`, `icon.svg`.
- Added README and MIT license.
