# Host modules

M4 implements the Host foundation and six-board coverage:

- `paths.js`, `settings.js`, `store.js` (items, state, GitHub snapshots)
- `rpc.js`, `handlers.js`, `scheduler.js`
- `normalize.js`, `dedupe.js`, `rank.js`
- `collectors/`
  - `gov-cn` — State Council policy
  - `dshopen` — DSH plugin market
  - `github` — GitHub full/domain leaderboards and daily snapshots
  - `hn` — Hacker News
  - `reddit` — Reddit (degrades when blocked)
  - `rss` — CNX Software / Hackaday / Qt Blog
  - `arxiv` — AI papers (fail-fast when unavailable)
  - `ministries` — PBC / CSRC / NDRC / MIIT

GitHub repositories that match AI domains also carry a `boards` array, so the
same item appears in the AI boards without a duplicate source record.

M5 adds `summarize.js` and `summaries.json`: model discovery, Top N auto summaries,
on-demand generation, content-hash cache, pending/failed states and a settings dialog.

v0.7.0 removes export and retention, adds `favorites.json`, the `toggleFavorite`
RPC, favorite/related priority in latest/hot queries, and a panel-level scroll
container for mouse-wheel scrolling.
