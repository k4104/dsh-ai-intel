window.__ModuleLoader__.load({
  id: 'dsh-ai-intel',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useCallback, useRef } = React;

    const PANEL_ID = 'ai-intel';
    const LOCALE_NS = 'aiIntel';
    const PAGE_SIZE = 40;

    const DICTIONARIES = {
      zh: {
        entryLabel: 'AI 情报台',
        kicker: 'AI INTEL',
        title: 'AI 情报台',
        subtitle: '聚合 AI 建模、AI PCB、AI 编程、国务院政策、国际热点与 DSH 动态。',
        badge: '关注优先',
        refresh: '立即刷新',
        refreshing: '采集中…',
        lastUpdated: '上次更新',
        never: '尚未采集',
        autoNote: 'Host 自动采集：15 分钟',
        searchPlaceholder: '搜索标题、描述、来源…',
        back: '返回对话',
        tabAll: '全部',
        tabModeling: 'AI 建模',
        tabPcb: 'AI PCB',
        tabCoding: 'AI 编程',
        tabPolicy: '国务院政策',
        tabTrending: '国际热点',
        tabDsh: 'DSH 动态',
        viewAll: '全部',
        viewGithub: 'GitHub 全站',
        viewHn: 'Hacker News',
        viewReddit: 'Reddit',
        domainAll: '全领域',
        domainModeling: 'AI 建模',
        domainPcb: 'AI PCB',
        domainCoding: 'AI 编程',
        sortLatest: '最新',
        sortHot: '最热',
        sortWeekly: '上升最快',
        sortStars: '总星数',
        weeklyPending: '周增数据积累中；首周使用新仓库星榜兜底。',
        newRepo: '新仓库',
        language: '语言',
        sourceStatus: '数据源',
        totalItems: '共',
        itemsUnit: '条',
        showingTop: '当前显示',
        moreHint: '仅显示前 40 条，可用搜索缩小范围。',
        noData: '暂无内容',
        noDataHint: '等待 Host 完成首次采集，或点击“立即刷新”。',
        errorTitle: '加载失败',
        retry: '重试',
        viewOriginal: '原文',
        week: '周',
        summaryLabel: 'AI 摘要',
        summaryPending: '摘要生成中…',
        summaryFailed: 'AI 摘要不可用',
        generateSummary: '生成摘要',
        retrySummary: '重试摘要',
        settings: '设置',
        settingsTitle: '设置',
        favorite: '关注',
        unfavorite: '取消关注',
        favoriteRelated: '关注相关',
        refreshInterval: '刷新间隔（分钟）',
        loadMore: '加载更多',
        loadingMore: '加载中…',
        noMore: '没有更多了',
        backToTop: '返回顶部',
        sources: '数据源',
        sourcesHint: '保存后下一轮采集生效。',
        provider: '模型供应商',
        model: '模型',
        summaryTopN: '每板块预生成摘要数',
        save: '保存',
        saving: '保存中…',
        cancel: '取消',
        noModels: '未找到可用模型，请先在 DSH 中配置模型。',
        points: '点',
        comments: '评论',
        upvotes: '赞',
        unknownSource: '未知来源',
        stateOk: '正常',
        stateDegraded: '降级',
        stateFailed: '失败',
        stateDisabled: '已关闭',
        stateUnconfigured: '未配置',
        stateIdle: '待运行',
        policyTag: '政策',
      },
      en: {
        entryLabel: 'AI Intel',
        kicker: 'AI INTEL',
        title: 'AI Intel',
        subtitle: 'AI modeling, AI PCB, AI coding, State Council policy, global trends and DSH updates.',
        badge: 'Follow priority',
        refresh: 'Refresh now',
        refreshing: 'Collecting…',
        lastUpdated: 'Last updated',
        never: 'Not collected yet',
        autoNote: 'Host auto-collect: every 15 min',
        searchPlaceholder: 'Search title, description, source…',
        back: 'Back to conversation',
        tabAll: 'All',
        tabModeling: 'AI modeling',
        tabPcb: 'AI PCB',
        tabCoding: 'AI coding',
        tabPolicy: 'State Council',
        tabTrending: 'Trending',
        tabDsh: 'DSH',
        viewAll: 'All sources',
        viewGithub: 'GitHub',
        viewHn: 'Hacker News',
        viewReddit: 'Reddit',
        domainAll: 'All GitHub',
        domainModeling: 'AI modeling',
        domainPcb: 'AI PCB',
        domainCoding: 'AI coding',
        sortLatest: 'Latest',
        sortHot: 'Hot',
        sortWeekly: 'Fastest growth',
        sortStars: 'Total stars',
        weeklyPending: 'Weekly growth is accumulating; new repositories are used as a first-week fallback.',
        newRepo: 'new repo',
        language: 'Language',
        sourceStatus: 'Sources',
        totalItems: 'Total',
        itemsUnit: 'items',
        showingTop: 'Showing',
        moreHint: 'Showing the first 40; narrow with search.',
        noData: 'No content',
        noDataHint: 'Wait for the first Host collection or press Refresh now.',
        errorTitle: 'Failed to load',
        retry: 'Retry',
        viewOriginal: 'Original',
        week: 'wk',
        summaryLabel: 'AI summary',
        summaryPending: 'Generating summary…',
        summaryFailed: 'AI summary unavailable',
        generateSummary: 'Generate summary',
        retrySummary: 'Retry summary',
        settings: 'Settings',
        settingsTitle: 'Settings',
        favorite: 'Follow',
        unfavorite: 'Unfollow',
        favoriteRelated: 'Related to followed',
        refreshInterval: 'Refresh interval (minutes)',
        loadMore: 'Load more',
        loadingMore: 'Loading…',
        noMore: 'No more items',
        backToTop: 'Back to top',
        sources: 'Sources',
        sourcesHint: 'Applied on the next collection run.',
        provider: 'Provider',
        model: 'Model',
        summaryTopN: 'Summaries per board',
        save: 'Save',
        saving: 'Saving…',
        cancel: 'Cancel',
        noModels: 'No model found. Configure a model in DSH first.',
        points: 'points',
        comments: 'comments',
        upvotes: 'upvotes',
        unknownSource: 'Unknown source',
        stateOk: 'OK',
        stateDegraded: 'Degraded',
        stateFailed: 'Failed',
        stateDisabled: 'Disabled',
        stateUnconfigured: 'Not configured',
        stateIdle: 'Idle',
        policyTag: 'Policy',
      },
    };

    const PAGE_CSS = `
      .ai-intel-page {
        box-sizing: border-box;
        height: 100%;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 34px clamp(20px, 5vw, 56px) 48px;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
      }
      .ai-intel-shell { width: min(1040px, 100%); margin: 0 auto; }
      .ai-intel-head { display: flex; align-items: flex-start; gap: 16px; }
      .ai-intel-mark {
        display: grid; place-items: center; flex: none; width: 44px; height: 44px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px;
        background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-brand-primary);
      }
      .ai-intel-head-main { flex: 1; min-width: 0; }
      .ai-intel-kicker {
        margin: 0 0 6px; color: var(--dsw-alias-label-secondary);
        font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
      }
      .ai-intel-title { margin: 0; font-size: 24px; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; }
      .ai-intel-subtitle { max-width: 72ch; margin: 8px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.6; }
      .ai-intel-badge {
        display: inline-flex; align-items: center; flex: none; padding: 4px 9px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px;
        background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary);
        font-size: 11px; white-space: nowrap;
      }
      .ai-toolbar {
        display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
        margin-top: 20px; padding: 10px 12px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1);
      }
      .ai-updated, .ai-auto { color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .ai-auto { margin-right: auto; }
      .ai-button {
        appearance: none; padding: 7px 12px; border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
        cursor: pointer; font: inherit; font-size: 12px; font-weight: 500;
      }
      .ai-button:hover { border-color: var(--dsw-alias-brand-primary); }
      .ai-button:disabled { cursor: default; opacity: 0.5; }
      .ai-button-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }
      .ai-search {
        box-sizing: border-box; width: min(260px, 42vw); padding: 7px 10px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
        background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
        font: inherit; font-size: 12px;
      }
      .ai-search:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
      .ai-tabs-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 18px; }
      .ai-tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 3px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
      .ai-tab {
        appearance: none; padding: 6px 11px; border: 0; border-radius: 7px;
        background: transparent; color: var(--dsw-alias-label-secondary);
        cursor: pointer; font: inherit; font-size: 12px; font-weight: 500;
      }
      .ai-tab[data-active="true"] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .ai-sort { display: inline-flex; gap: 4px; margin-left: auto; }
      .ai-sort button {
        appearance: none; padding: 5px 9px; border: 1px solid transparent; border-radius: 7px;
        background: transparent; color: var(--dsw-alias-label-secondary);
        cursor: pointer; font: inherit; font-size: 11px;
      }
      .ai-sort button[data-active="true"] { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
      .ai-domains { display: inline-flex; flex-wrap: wrap; gap: 4px; padding-left: 8px; border-left: 1px solid var(--dsw-alias-border-l1); }
      .ai-domains button {
        appearance: none; padding: 5px 9px; border: 1px solid transparent; border-radius: 7px;
        background: transparent; color: var(--dsw-alias-label-secondary);
        cursor: pointer; font: inherit; font-size: 11px;
      }
      .ai-domains button[data-active="true"] { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
      .ai-statusbar {
        display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
        margin-top: 12px; padding: 8px 12px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 10px; background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary); font-size: 11px;
      }
      .ai-status-label { font-weight: 600; color: var(--dsw-alias-label-primary); }
      .ai-status-item { display: inline-flex; align-items: center; gap: 5px; }
      .ai-status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); }
      .ai-status-dot[data-state="ok"] { background: var(--dsw-alias-state-success-primary); }
      .ai-status-dot[data-state="failed"], .ai-status-dot[data-state="unconfigured"] { background: var(--dsw-alias-state-error-primary); }
      .ai-status-dot[data-state="degraded"], .ai-status-dot[data-state="disabled"] { background: var(--dsw-alias-state-warn-primary); }
      .ai-summary { margin: 14px 2px 8px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .ai-list { display: grid; gap: 10px; }
      .ai-item {
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1); padding: 14px 16px;
      }
      .ai-item:hover { border-color: var(--dsw-alias-border-l2); }
      .ai-item-top { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
      .ai-star {
        flex: none; appearance: none; border: 0; background: transparent; padding: 0 2px;
        color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 19px; line-height: 1;
      }
      .ai-star:hover { color: #d99a00; }
      .ai-star[data-active="true"] { color: #e0a400; }
      .ai-tag-related { background: rgba(224, 164, 0, 0.16); color: #9a6b00; }
      .ai-item-title {
        flex: 1; min-width: 0; color: var(--dsw-alias-label-primary);
        font-size: 14px; font-weight: 600; line-height: 1.45; text-decoration: none;
      }
      .ai-item-title:hover { color: var(--dsw-alias-brand-primary); text-decoration: underline; }
      .ai-metric {
        flex: none; padding: 2px 7px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px; color: var(--dsw-alias-label-secondary);
        font-size: 11px; white-space: nowrap;
      }
      .ai-metric-hot { color: var(--dsw-alias-state-success-primary); border-color: currentColor; }
      .ai-item-desc {
        margin: 8px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6;
        display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
      }
      .ai-summary-block {
        margin-top: 8px; padding: 8px 10px;
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
        background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
        font-size: 12px; line-height: 1.6;
      }
      .ai-summary-label {
        display: inline-block; margin-right: 6px; padding: 1px 5px;
        border-radius: 4px; background: var(--dsw-alias-brand-primary); color: #fff;
        font-size: 10px; font-weight: 600;
      }
      .ai-summary-pending, .ai-summary-failed { color: var(--dsw-alias-label-secondary); }
      .ai-summary-failed { border-color: var(--dsw-alias-state-error-primary); }
      .ai-summary-action { display: flex; justify-content: flex-end; margin-top: 8px; opacity: 0.65; }
      .ai-item:hover .ai-summary-action { opacity: 1; }
      .ai-summary-button {
        appearance: none; padding: 2px 7px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 6px; background: transparent; color: var(--dsw-alias-brand-primary);
        cursor: pointer; font: inherit; font-size: 11px;
      }
      .ai-summary-button:hover { background: var(--dsw-alias-bg-layer-2); }
      .ai-summary-button:disabled { cursor: default; opacity: 0.45; }
      .ai-item-meta {
        display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
        margin-top: 10px; color: var(--dsw-alias-label-secondary); font-size: 11px;
      }
      .ai-source-badge {
        padding: 2px 7px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2);
      }
      .ai-tag { padding: 1px 6px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
      .ai-item-link { margin-left: auto; color: var(--dsw-alias-brand-primary); text-decoration: none; }
      .ai-item-link:hover { text-decoration: underline; }
      .ai-banner {
        margin-top: 12px; padding: 9px 12px; border: 1px solid var(--dsw-alias-state-error-primary);
        border-radius: 9px; color: var(--dsw-alias-state-error-primary); font-size: 12px;
      }
      .ai-empty {
        margin-top: 16px; padding: 34px 18px; border: 1px dashed var(--dsw-alias-border-l2);
        border-radius: 12px; text-align: center; color: var(--dsw-alias-label-secondary);
      }
      .ai-empty strong { display: block; margin-bottom: 6px; color: var(--dsw-alias-label-primary); font-size: 13px; }
      .ai-skeleton { margin-top: 16px; display: grid; gap: 10px; }
      .ai-skeleton i {
        display: block; height: 74px; border-radius: 12px;
        background: linear-gradient(90deg, var(--dsw-alias-bg-layer-1), var(--dsw-alias-bg-layer-2), var(--dsw-alias-bg-layer-1));
        background-size: 200% 100%; animation: ai-intel-shimmer 1.4s ease infinite;
        border: 1px solid var(--dsw-alias-border-l1);
      }
      @keyframes ai-intel-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      .ai-modal-backdrop {
        position: fixed; inset: 0; z-index: 50; display: flex; align-items: center;
        justify-content: center; padding: 20px; background: rgba(0, 0, 0, 0.45);
      }
      .ai-modal {
        box-sizing: border-box; width: min(560px, 100%); max-height: 85vh; overflow: auto;
        padding: 18px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px;
        background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
      }
      .ai-modal h2 { margin: 0 0 4px; font-size: 16px; }
      .ai-modal p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
      .ai-field { display: grid; gap: 6px; margin-top: 14px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
      .ai-field select, .ai-field input {
        padding: 7px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
        background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit;
      }
      .ai-sources { display: flex; flex-wrap: wrap; gap: 8px 14px; margin-top: 14px; }
      .ai-sources-title { width: 100%; color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .ai-source-option { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--dsw-alias-label-primary); }
      .ai-source-option input { margin: 0; }
      .ai-modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; flex-wrap: wrap; }
      .ai-modal-error { margin-top: 10px; color: var(--dsw-alias-state-error-primary); font-size: 12px; }
      .ai-sentinel { display: flex; justify-content: center; align-items: center; margin-top: 16px; min-height: 34px; }
      .ai-back-top {
        position: fixed; right: 28px; bottom: 28px; z-index: 45;
        display: inline-flex; align-items: center; gap: 6px;
        padding: 9px 13px; border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 999px; background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.16);
        cursor: pointer; font: inherit; font-size: 12px; font-weight: 600;
      }
      .ai-back-top:hover { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
      .ai-muted { color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .ai-foot { margin-top: 18px; display: flex; justify-content: flex-end; }
      @media (max-width: 640px) {
        .ai-intel-page { padding: 22px 16px 36px; }
        .ai-intel-head { flex-wrap: wrap; }
        .ai-intel-title { font-size: 20px; }
        .ai-intel-badge { order: 3; }
        .ai-sort { margin-left: 0; }
        .ai-search { width: 100%; }
        .ai-back-top { right: 16px; bottom: 16px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .ai-skeleton i { animation: none; }
      }
    `;

    function createStore(initial) {
      let value = initial;
      const listeners = new Set();
      return {
        get: () => value,
        set: (next) => {
          if (next === value) return;
          value = next;
          for (const listener of [...listeners]) listener();
        },
        subscribe: (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      };
    }

    const unreadStore = createStore(0);

    function RadarGlyph({ size }) {
      const edge = size || 20;
      return h(
        'svg',
        { width: edge, height: edge, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', focusable: 'false' },
        h('path', { d: 'M4 18V9m5 9V5m5 13v-7m5 7V8', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('circle', { cx: 19, cy: 5, r: 2, fill: 'var(--dsw-alias-brand-primary, #4f7cff)' }),
      );
    }

    function PanelIcon({ size }) {
      const [unread, setUnread] = useState(unreadStore.get());
      useEffect(() => unreadStore.subscribe(() => setUnread(unreadStore.get())), []);
      const edge = size || 20;
      return h(
        'svg',
        { width: edge, height: edge, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', focusable: 'false' },
        h('path', { d: 'M4 18V9m5 9V5m5 13v-7m5 7V8', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        unread > 0
          ? h('circle', { cx: 20, cy: 4, r: 3, fill: 'var(--dsw-alias-state-error-primary, #e5484d)' })
          : h('circle', { cx: 19, cy: 5, r: 2, fill: 'var(--dsw-alias-brand-primary, #4f7cff)' }),
      );
    }

    function unwrapRpc(result) {
      if (result?.ok === true) return result.value;
      if (result?.ok === false) {
        const error = new Error(result.error?.message || result.error?.code || 'rpc-failed');
        error.code = result.error?.code;
        throw error;
      }
      return result;
    }

    function rpcCall(ctx, method, payload = {}, signal) {
      return ctx.connection.rpc
        .call('/api', 'ai-intel', { method, payload }, signal)
        .then(unwrapRpc);
    }

    function formatNumber(value, lang) {
      const number = Number(value);
      if (!Number.isFinite(number)) return '0';
      return number.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US');
    }

    function formatDate(value, lang) {
      if (!value) return '';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return String(value);
      return date.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
      });
    }

    function viewTag(view) {
      if (view === 'all') return undefined;
      if (view === 'github') return 'GitHub';
      if (view === 'hn') return 'HN';
      if (view === 'reddit') return 'Reddit';
      return view;
    }

    function stateLabel(t, state) {
      const key = {
        ok: 'stateOk', degraded: 'stateDegraded', failed: 'stateFailed',
        disabled: 'stateDisabled', unconfigured: 'stateUnconfigured', idle: 'stateIdle',
      }[state] || 'stateIdle';
      return t(key);
    }

    function ItemCard({ item, t, lang, onSummarize, summaryBusy, onToggleFavorite, favoriteBusy }) {
      const metrics = item.metrics || {};
      const hasStars = Number.isFinite(Number(metrics.stars))
        || Number.isFinite(Number(metrics.starsDelta7d));
      const hasPoints = Number.isFinite(Number(metrics.points));
      const hasUpvotes = Number.isFinite(Number(metrics.upvotes));
      const hasComments = Number.isFinite(Number(metrics.comments));
      const tagKeys = {
        '新仓库': 'newRepo',
        'AI 建模': 'domainModeling',
        'AI PCB': 'domainPcb',
        'AI 编程': 'domainCoding',
      };
      const tags = (item.tags || [])
        .filter((tag) => tag !== 'DSH 插件' && tag !== 'GitHub')
        .slice(0, 3)
        .map((tag) => (tagKeys[tag] ? t(tagKeys[tag]) : tag));
      const language = item.extra?.language;
      const summaryState = item.summaryState || 'none';
      const summary = item.summary;
      return h(
        'article',
        { className: 'ai-item' },
        h(
          'div',
          { className: 'ai-item-top' },
          h('button', {
            type: 'button',
            className: 'ai-star',
            'data-active': Boolean(item.favorite),
            'aria-pressed': Boolean(item.favorite),
            'aria-label': item.favorite ? t('unfavorite') : t('favorite'),
            title: item.favorite ? t('unfavorite') : t('favorite'),
            disabled: Boolean(favoriteBusy),
            onClick: (event) => {
              event.preventDefault();
              event.stopPropagation();
              onToggleFavorite?.(item);
            },
          }, item.favorite ? '★' : '☆'),
          h('a', {
            className: 'ai-item-title',
            href: item.url,
            target: '_blank',
            rel: 'noopener noreferrer',
          }, item.title),
          hasStars && Number.isFinite(Number(metrics.starsDelta7d))
            ? h('span', { className: 'ai-metric ai-metric-hot' }, `+${formatNumber(metrics.starsDelta7d, lang)}★/${t('week')}`)
            : null,
          hasStars && Number.isFinite(Number(metrics.stars))
            ? h('span', { className: 'ai-metric' }, `${formatNumber(metrics.stars, lang)}★`)
            : null,
          hasPoints
            ? h('span', { className: 'ai-metric' }, `${formatNumber(metrics.points, lang)} ${t('points')}`)
            : null,
          hasUpvotes
            ? h('span', { className: 'ai-metric' }, `${formatNumber(metrics.upvotes, lang)} ${t('upvotes')}`)
            : null,
          hasComments
            ? h('span', { className: 'ai-metric' }, `${formatNumber(metrics.comments, lang)} ${t('comments')}`)
            : null,
        ),
        item.description
          ? h('p', { className: 'ai-item-desc' }, item.description)
          : null,
        summaryState === 'ready' && summary
          ? h(
            'div',
            { className: 'ai-summary-block' },
            h('span', { className: 'ai-summary-label' }, t('summaryLabel')),
            summary,
          )
          : summaryState === 'pending'
            ? h('div', { className: 'ai-summary-block ai-summary-pending' }, `${t('summaryLabel')} · ${t('summaryPending')}`)
            : summaryState === 'failed'
              ? h('div', { className: 'ai-summary-block ai-summary-failed', title: item.summaryError || '' }, `${t('summaryLabel')} · ${t('summaryFailed')}`)
              : null,
        summaryState !== 'ready' && summaryState !== 'pending'
          ? h(
            'div',
            { className: 'ai-summary-action' },
            h('button', {
              type: 'button',
              className: 'ai-summary-button',
              onClick: () => onSummarize?.(item),
              disabled: Boolean(summaryBusy),
            }, summaryBusy ? t('summaryPending') : (summaryState === 'failed' ? t('retrySummary') : t('generateSummary'))),
          )
          : null,
        h(
          'div',
          { className: 'ai-item-meta' },
          h('span', { className: 'ai-source-badge' }, item.source?.name || t('unknownSource')),
          item.publishedAt ? h('span', null, formatDate(item.publishedAt, lang)) : null,
          item.related ? h('span', { className: 'ai-tag ai-tag-related' }, t('favoriteRelated')) : null,
          ...tags.map((tag) => h('span', { className: 'ai-tag', key: tag }, tag)),
          language ? h('span', { className: 'ai-tag' }, language) : null,
          h('a', {
            className: 'ai-item-link',
            href: item.url,
            target: '_blank',
            rel: 'noopener noreferrer',
          }, `${t('viewOriginal')} ↗`),
        ),
      );
    }

    function Tabs({ tab, counts, onChange, t }) {
      const items = [
        ['all', 'tabAll'],
        ['ai-modeling', 'tabModeling'],
        ['ai-pcb', 'tabPcb'],
        ['ai-coding', 'tabCoding'],
        ['policy', 'tabPolicy'],
        ['trending', 'tabTrending'],
        ['dsh', 'tabDsh'],
      ];
      return h(
        'div',
        { className: 'ai-tabs', role: 'tablist' },
        ...items.map(([key, label]) => h(
          'button',
          {
            key,
            type: 'button',
            className: 'ai-tab',
            role: 'tab',
            'aria-selected': tab === key,
            'data-active': tab === key,
            onClick: () => onChange(key),
          },
          `${t(label)}${Number.isFinite(Number(counts?.[key])) ? ` ${formatNumber(counts[key], 'zh')}` : ''}`,
        )),
      );
    }

    function StatusBar({ status, t }) {
      const sources = status?.sources || [];
      if (sources.length === 0) return null;
      return h(
        'div',
        { className: 'ai-statusbar', 'aria-live': 'polite' },
        h('span', { className: 'ai-status-label' }, t('sourceStatus')),
        ...sources.map((source) => h(
          'span',
          {
            key: source.id,
            className: 'ai-status-item',
            title: source.lastError || stateLabel(t, source.state),
          },
          h('span', { className: 'ai-status-dot', 'data-state': source.state }),
          `${source.name}${source.itemCount ? ` ${formatNumber(source.itemCount, 'zh')}` : ''}`,
        )),
      );
    }

    function SettingsDialog({
      t, providers, provider, model, topN, refreshInterval, sources, busy, error,
      onChangeProvider, onChangeModel, onChangeTopN, onChangeRefresh, onToggleSource, onSave, onClose,
    }) {
      const selected = providers.find((entry) => entry.id === provider);
      const models = selected?.models || [];
      return h(
        'div',
        { className: 'ai-modal-backdrop', onClick: onClose },
        h(
          'div',
          { className: 'ai-modal', onClick: (event) => event.stopPropagation() },
          h('h2', null, t('settingsTitle')),
          h('p', null, t('autoNote')),
          sources.length > 0
            ? h(
              'div',
              { className: 'ai-sources' },
              h('div', { className: 'ai-sources-title' }, `${t('sources')} · ${t('sourcesHint')}`),
              ...sources.map((source) => h(
                'label',
                { className: 'ai-source-option', key: source.id },
                h('input', {
                  type: 'checkbox',
                  checked: Boolean(source.enabled),
                  onChange: (event) => onToggleSource(source.id, event.target.checked),
                }),
                source.name || source.id,
              )),
            )
            : null,
          providers.length === 0
            ? h('p', { className: 'ai-modal-error' }, t('noModels'))
            : h(
              'label',
              { className: 'ai-field' },
              t('provider'),
              h(
                'select',
                { value: provider, onChange: (event) => onChangeProvider(event.target.value) },
                ...providers.map((entry) => h('option', { key: entry.id, value: entry.id }, entry.name || entry.id)),
              ),
            ),
          providers.length > 0
            ? h(
              'label',
              { className: 'ai-field' },
              t('model'),
              h(
                'select',
                { value: model, onChange: (event) => onChangeModel(event.target.value) },
                ...models.map((entry) => h('option', { key: entry.id, value: entry.id }, entry.name || entry.id)),
              ),
            )
            : null,
          h(
            'label',
            { className: 'ai-field' },
            t('summaryTopN'),
            h('input', {
              type: 'number',
              min: 0,
              max: 50,
              value: topN,
              onChange: (event) => onChangeTopN(event.target.value),
            }),
          ),
          h(
            'label',
            { className: 'ai-field' },
            t('refreshInterval'),
            h('input', {
              type: 'number',
              min: 1,
              max: 1440,
              value: refreshInterval,
              onChange: (event) => onChangeRefresh(event.target.value),
            }),
          ),
          error ? h('div', { className: 'ai-modal-error' }, error) : null,
          h(
            'div',
            { className: 'ai-modal-actions' },
            h('button', { type: 'button', className: 'ai-button ai-button-ghost', onClick: onClose }, t('cancel')),
            h('button', { type: 'button', className: 'ai-button', onClick: onSave, disabled: busy }, busy ? t('saving') : t('save')),
          ),
        ),
      );
    }

    function App({ ctx, t }) {
      const tr = useCallback((key) => {
        const value = t(key);
        return value === undefined || value === null || value === '' ? key : value;
      }, [t]);
      const lang = typeof document !== 'undefined' && (document.documentElement.lang || '').startsWith('zh')
        ? 'zh'
        : 'en';

      const [tab, setTab] = useState('all');
      const [sort, setSort] = useState('latest');
      const [trendingView, setTrendingView] = useState('all');
      const [items, setItems] = useState([]);
      const [total, setTotal] = useState(0);
      const [status, setStatus] = useState(null);
      const [loading, setLoading] = useState(true);
      const [refreshing, setRefreshing] = useState(false);
      const [summarizingId, setSummarizingId] = useState(null);
      const [favoriteBusy, setFavoriteBusy] = useState(null);
      const [showSettings, setShowSettings] = useState(false);
      const [modelData, setModelData] = useState(null);
      const [draftProvider, setDraftProvider] = useState('');
      const [draftModel, setDraftModel] = useState('');
      const [draftTopN, setDraftTopN] = useState(10);
      const [draftRefresh, setDraftRefresh] = useState(15);
      const [draftSources, setDraftSources] = useState({});
      const [settingsBusy, setSettingsBusy] = useState(false);
      const [settingsError, setSettingsError] = useState(null);
      const [error, setError] = useState(null);
      const [queryInput, setQueryInput] = useState('');
      const [query, setQuery] = useState('');
      const [hasMore, setHasMore] = useState(false);
      const [loadingMore, setLoadingMore] = useState(false);
      const [showBackToTop, setShowBackToTop] = useState(false);

      const mountedRef = useRef(true);
      const refreshingRef = useRef(false);
      const snapshotSeqRef = useRef(0);
      const itemsRef = useRef([]);
      const sentinelRef = useRef(null);
      const pageRef = useRef(null);
      const headerRef = useRef(null);
      const lastRunSeenRef = useRef(null);
      const statusFnRef = useRef(null);
      const snapshotFnRef = useRef(null);

      const call = useCallback((method, payload = {}, signal) => (
        ctx.connection.rpc
          .call('/api', 'ai-intel', { method, payload }, signal)
          .then(unwrapRpc)
      ), [ctx]);

      const loadStatus = useCallback(async (signal) => {
        const value = await call('status', {}, signal);
        if (mountedRef.current && value) {
          setStatus(value);
          unreadStore.set(Number(value.unread) || 0);
        }
        return value;
      }, [call]);

      const loadSnapshot = useCallback(async ({ silent = false } = {}) => {
        const seq = ++snapshotSeqRef.current;
        if (!silent) setLoading(true);
        setError(null);
        try {
          const limit = silent
            ? Math.min(100, Math.max(PAGE_SIZE, itemsRef.current.length))
            : PAGE_SIZE;
          const value = await call('snapshot', {
            board: tab,
            sort,
            query,
            ...(tab === 'trending' ? { ...(viewTag(trendingView) ? { tag: viewTag(trendingView) } : {}) } : {}),
            limit,
            offset: 0,
          });
          if (!mountedRef.current || seq !== snapshotSeqRef.current) return;
          setItems(Array.isArray(value?.items) ? value.items : []);
          setTotal(Number(value?.total) || 0);
          setHasMore(Boolean(value?.hasMore));
        } catch (loadError) {
          if (mountedRef.current && seq === snapshotSeqRef.current) {
            setError(loadError?.message || 'load-failed');
          }
        } finally {
          if (mountedRef.current && !silent && seq === snapshotSeqRef.current) setLoading(false);
        }
      }, [call, tab, sort, query, trendingView]);

      const loadMore = useCallback(async () => {
        if (loadingMore || !hasMore) return;
        const seq = snapshotSeqRef.current;
        setLoadingMore(true);
        setError(null);
        try {
          const value = await call('snapshot', {
            board: tab,
            sort,
            query,
            ...(tab === 'trending' ? { ...(viewTag(trendingView) ? { tag: viewTag(trendingView) } : {}) } : {}),
            limit: PAGE_SIZE,
            offset: itemsRef.current.length,
          });
          if (!mountedRef.current || seq !== snapshotSeqRef.current) return;
          const incoming = Array.isArray(value?.items) ? value.items : [];
          setItems((previous) => {
            const seen = new Set(previous.map((item) => item.id));
            return [...previous, ...incoming.filter((item) => !seen.has(item.id))];
          });
          setTotal(Number(value?.total) || 0);
          setHasMore(Boolean(value?.hasMore));
        } catch (loadError) {
          if (mountedRef.current && seq === snapshotSeqRef.current) {
            setError(loadError?.message || 'load-failed');
          }
        } finally {
          if (mountedRef.current) setLoadingMore(false);
        }
      }, [call, tab, sort, query, trendingView, hasMore, loadingMore]);

      const summarizeItem = useCallback(async (item) => {
        if (!item?.id || summarizingId) return;
        setSummarizingId(item.id);
        setError(null);
        try {
          await call('summarize', { id: item.id });
          await loadSnapshot({ silent: true });
        } catch (summaryError) {
          if (mountedRef.current) setError(summaryError?.message || 'summary-failed');
        } finally {
          if (mountedRef.current) setSummarizingId(null);
        }
      }, [call, loadSnapshot, summarizingId]);

      async function toggleFavorite(item) {
        if (!item?.id || favoriteBusy) return;
        const next = !item.favorite;
        setFavoriteBusy(item.id);
        setItems((previous) => previous.map((entry) => (
          entry.id === item.id
            ? { ...entry, favorite: next, related: next ? false : entry.related }
            : entry
        )));
        try {
          await call('toggleFavorite', { id: item.id });
        } catch (favoriteError) {
          setItems((previous) => previous.map((entry) => (
            entry.id === item.id ? { ...entry, favorite: !next } : entry
          )));
          setError(favoriteError?.message || 'favorite-failed');
        } finally {
          setFavoriteBusy(null);
        }
      }

      async function openSettings() {
        setShowSettings(true);
        setSettingsBusy(true);
        setSettingsError(null);
        try {
          const [models, current] = await Promise.all([
            call('models', {}),
            call('settings.get', {}),
          ]);
          const providers = Array.isArray(models?.providers) ? models.providers : [];
          const cfg = current?.settings || {};
          const provider = cfg.model?.provider || providers[0]?.id || '';
          const providerEntry = providers.find((entry) => entry.id === provider) || providers[0];
          const model = cfg.model?.model || providerEntry?.models?.[0]?.id || '';
          setModelData({ providers });
          setDraftProvider(providerEntry?.id || '');
          setDraftModel(model);
          setDraftTopN(Number(cfg.summaryTopN) || 10);
          setDraftRefresh(Number(cfg.refreshIntervalMinutes) || 15);
          setDraftSources({ ...(cfg.sources || {}) });
        } catch (settingsLoadError) {
          setSettingsError(settingsLoadError?.message || 'settings-failed');
        } finally {
          setSettingsBusy(false);
        }
      }

      function toggleDraftSource(id, enabled) {
        setDraftSources((previous) => ({ ...previous, [id]: Boolean(enabled) }));
      }

      function changeProvider(provider) {
        setDraftProvider(provider);
        const entry = modelData?.providers?.find((item) => item.id === provider);
        setDraftModel(entry?.models?.[0]?.id || '');
      }

      async function saveSummarySettings() {
        setSettingsBusy(true);
        setSettingsError(null);
        try {
          await call('settings.set', {
            settings: {
              model: { provider: draftProvider, model: draftModel },
              summaryTopN: Math.max(0, Math.min(50, Number(draftTopN) || 0)),
              refreshIntervalMinutes: Math.max(1, Math.min(1440, Number(draftRefresh) || 15)),
              sources: { ...draftSources },
            },
          });
          setShowSettings(false);
          await loadStatus();
        } catch (settingsSaveError) {
          setSettingsError(settingsSaveError?.message || 'settings-failed');
        } finally {
          setSettingsBusy(false);
        }
      }

      itemsRef.current = items;
      statusFnRef.current = loadStatus;
      snapshotFnRef.current = loadSnapshot;

      const refreshNow = useCallback(async () => {
        if (refreshingRef.current) return;
        refreshingRef.current = true;
        setRefreshing(true);
        setError(null);
        try {
          await call('refresh', {});
          for (let attempt = 0; attempt < 180; attempt += 1) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            if (!mountedRef.current) return;
            const next = await loadStatus();
            if (!next?.running) {
              lastRunSeenRef.current = next?.lastRunAt || lastRunSeenRef.current;
              await loadSnapshot({ silent: true });
              break;
            }
          }
        } catch (refreshError) {
          if (mountedRef.current) setError(refreshError?.message || 'refresh-failed');
        } finally {
          refreshingRef.current = false;
          if (mountedRef.current) setRefreshing(false);
        }
      }, [call, loadStatus, loadSnapshot]);

      useEffect(() => {
        mountedRef.current = true;
        const controller = new AbortController();
        (async () => {
          try {
            const initial = await loadStatus(controller.signal);
            lastRunSeenRef.current = initial?.lastRunAt || null;
            if (initial?.unread > 0) {
              await call('markRead', { all: true }, controller.signal).catch(() => {});
              unreadStore.set(0);
            }
            if ((!initial?.lastRunAt || Number(initial?.total) === 0) && !initial?.running) {
              await call('refresh', {}, controller.signal).catch(() => {});
            }
          } catch (initialError) {
            if (mountedRef.current) setError(initialError?.message || 'load-failed');
          }
        })();

        const timer = setInterval(async () => {
          try {
            const next = await statusFnRef.current?.();
            if (next?.lastRunAt && next.lastRunAt !== lastRunSeenRef.current) {
              lastRunSeenRef.current = next.lastRunAt;
              await snapshotFnRef.current?.({ silent: true });
            }
          } catch {
            // Polling is best effort; the next tick will retry.
          }
        }, 30_000);

        return () => {
          mountedRef.current = false;
          controller.abort();
          clearInterval(timer);
        };
      }, [call, loadStatus]);

      useEffect(() => {
        void loadSnapshot();
      }, [loadSnapshot]);

      useEffect(() => {
        if (!items.some((item) => item.summaryState === 'pending')) return undefined;
        const timer = setInterval(() => {
          snapshotFnRef.current?.({ silent: true });
        }, 3000);
        return () => clearInterval(timer);
      }, [items]);

      useEffect(() => {
        const node = sentinelRef.current;
        if (!node || !hasMore || loadingMore || typeof IntersectionObserver === 'undefined') {
          return undefined;
        }
        const root = node.closest('.ai-intel-page') || null;
        const observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) void loadMore();
        }, { root, rootMargin: '240px' });
        observer.observe(node);
        return () => observer.disconnect();
      }, [hasMore, loadingMore, loadMore, items.length]);

      useEffect(() => {
        const page = pageRef.current;
        if (!page) return undefined;
        const onScroll = () => {
          const header = headerRef.current;
          const threshold = header ? header.offsetTop + header.offsetHeight : 120;
          setShowBackToTop(page.scrollTop > Math.max(80, threshold - 24));
        };
        page.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => page.removeEventListener('scroll', onScroll);
      }, []);

      const backToTop = useCallback(() => {
        const page = pageRef.current;
        if (!page) return;
        const reduce = typeof window !== 'undefined'
          && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        page.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }, []);

      useEffect(() => {
        const timer = setTimeout(() => setQuery(queryInput.trim()), 300);
        return () => clearTimeout(timer);
      }, [queryInput]);

      function changeTab(next) {
        setTab(next);
        setTrendingView('all');
        setSort(next === 'dsh' ? 'weekly' : next === 'trending' ? 'hot' : 'latest');
      }

      function changeView(view) {
        setTrendingView(view);
        setSort(['github', 'AI 建模', 'AI PCB', 'AI 编程'].includes(view) ? 'stars' : 'hot');
      }

      function goBack() {
        ctx?.layout?.selectPanel?.(null);
      }

      const repoView = ['github', 'AI 建模', 'AI PCB', 'AI 编程'].includes(trendingView);
      const sortOptions = tab === 'dsh'
        ? [['weekly', 'sortWeekly'], ['stars', 'sortStars']]
        : tab === 'trending' && repoView
          ? [['stars', 'sortStars'], ['weekly', 'sortWeekly']]
          : [['latest', 'sortLatest'], ['hot', 'sortHot']];
      const viewOptions = [
        ['all', 'viewAll'],
        ['github', 'viewGithub'],
        ['AI 建模', 'domainModeling'],
        ['AI PCB', 'domainPcb'],
        ['AI 编程', 'domainCoding'],
        ['hn', 'viewHn'],
        ['reddit', 'viewReddit'],
      ];
      const counts = status?.counts || {};
      const lastUpdated = status?.lastRunAt
        ? formatDate(status.lastRunAt, lang)
        : tr('never');
      const weeklyPending = tab === 'trending'
        && repoView
        && sort === 'weekly'
        && items.length > 0
        && !items.some((item) => Number.isFinite(Number(item.metrics?.starsDelta7d)));

      return h(
        'div',
        { className: 'ai-intel-page', ref: pageRef },
        h('style', null, PAGE_CSS),
        h(
          'div',
          { className: 'ai-intel-shell' },
          h(
            'header',
            { className: 'ai-intel-head', ref: headerRef },
            h('div', { className: 'ai-intel-mark', 'aria-hidden': 'true' }, h(RadarGlyph, { size: 22 })),
            h(
              'div',
              { className: 'ai-intel-head-main' },
              h('p', { className: 'ai-intel-kicker' }, tr('kicker')),
              h('h1', { className: 'ai-intel-title' }, tr('title')),
              h('p', { className: 'ai-intel-subtitle' }, tr('subtitle')),
            ),
            h('span', { className: 'ai-intel-badge' }, tr('badge')),
          ),
          h(
            'div',
            { className: 'ai-toolbar' },
            h('span', { className: 'ai-updated' }, `${tr('lastUpdated')}: ${lastUpdated}`),
            h('span', { className: 'ai-auto' }, tr('autoNote')),
            h('button', {
              type: 'button',
              className: 'ai-button',
              onClick: refreshNow,
              disabled: refreshing,
            }, refreshing ? tr('refreshing') : tr('refresh')),
            h('input', {
              className: 'ai-search',
              value: queryInput,
              onChange: (event) => setQueryInput(event.target.value),
              placeholder: tr('searchPlaceholder'),
              'aria-label': tr('searchPlaceholder'),
              spellCheck: false,
            }),
            h('button', {
              type: 'button',
              className: 'ai-button ai-button-ghost',
              onClick: openSettings,
            }, tr('settings')),
            h('button', {
              type: 'button',
              className: 'ai-button ai-button-ghost',
              onClick: goBack,
            }, tr('back')),
          ),
          h(
            'div',
            { className: 'ai-tabs-row' },
            h(Tabs, { tab, counts, onChange: changeTab, t: tr }),
            tab === 'trending'
              ? h(
                'div',
                { className: 'ai-domains' },
                ...viewOptions.map(([key, label]) => h('button', {
                  key,
                  type: 'button',
                  'data-active': trendingView === key,
                  onClick: () => changeView(key),
                }, tr(label))),
              )
              : null,
            h(
              'div',
              { className: 'ai-sort' },
              ...sortOptions.map(([key, label]) => h('button', {
                key,
                type: 'button',
                'data-active': sort === key,
                onClick: () => setSort(key),
              }, tr(label))),
            ),
          ),
          error
            ? h(
              'div',
              { className: 'ai-banner', role: 'alert' },
              `${tr('errorTitle')}: ${error} `,
              h('button', {
                type: 'button',
                className: 'ai-button ai-button-ghost',
                onClick: () => loadSnapshot(),
              }, tr('retry')),
            )
            : null,
          h(StatusBar, { status, t: tr }),
          h(
            'div',
            { className: 'ai-summary' },
            `${tr('totalItems')} ${formatNumber(total, lang)} ${tr('itemsUnit')} · ${tr('showingTop')} ${formatNumber(items.length, lang)}`,
          ),
          weeklyPending ? h('div', { className: 'ai-summary' }, tr('weeklyPending')) : null,
          loading
            ? h('div', { className: 'ai-skeleton', 'aria-busy': 'true' }, h('i'), h('i'), h('i'), h('i'))
            : items.length > 0
              ? h(
                'div',
                { className: 'ai-list' },
                ...items.map((item) => h(ItemCard, {
                  key: item.id,
                  item,
                  t: tr,
                  lang,
                  onSummarize: summarizeItem,
                  summaryBusy: summarizingId === item.id,
                  onToggleFavorite: toggleFavorite,
                  favoriteBusy: favoriteBusy === item.id,
                })),
              )
              : h(
                'div',
                { className: 'ai-empty' },
                h('strong', null, tr('noData')),
                h('span', null, tr('noDataHint')),
              ),
          !loading && items.length > 0
            ? h(
              'div',
              { className: 'ai-sentinel', ref: sentinelRef },
              hasMore
                ? h('button', {
                  type: 'button',
                  className: 'ai-button',
                  onClick: loadMore,
                  disabled: loadingMore,
                }, loadingMore ? tr('loadingMore') : tr('loadMore'))
                : h('span', { className: 'ai-muted' }, tr('noMore')),
            )
            : null,
          h(
            'div',
            { className: 'ai-foot' },
            h('button', {
              type: 'button',
              className: 'ai-button ai-button-ghost',
              onClick: goBack,
            }, tr('back')),
          ),
          showBackToTop
            ? h('button', {
              type: 'button',
              className: 'ai-back-top',
              'aria-label': tr('backToTop'),
              title: tr('backToTop'),
              onClick: backToTop,
            }, `↑ ${tr('backToTop')}`)
            : null,
        ),
        showSettings
          ? h(SettingsDialog, {
            t: tr,
            providers: modelData?.providers || [],
            provider: draftProvider,
            model: draftModel,
            topN: draftTopN,
            refreshInterval: draftRefresh,
            sources: (status?.sources || []).map((source) => ({
              id: source.id,
              name: source.name,
              enabled: draftSources[source.id] !== false,
            })),
            busy: settingsBusy,
            error: settingsError,
            onChangeProvider: changeProvider,
            onChangeModel: setDraftModel,
            onChangeTopN: setDraftTopN,
            onChangeRefresh: setDraftRefresh,
            onToggleSource: toggleDraftSource,
            onSave: saveSummarySettings,
            onClose: () => setShowSettings(false),
          })
          : null,
      );
    }

    return {
      inject: ['slots', 'connection', 'locale', 'layout'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(LOCALE_NS, DICTIONARIES),
          'ai-intel: locale dictionaries',
        );

        const t = ctx.locale.bind(LOCALE_NS);

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: PANEL_ID,
              order: 26,
              label: () => t('entryLabel'),
            },
            PanelIcon,
          ),
        );

        ctx.slots.inject('main', () =>
          ctx.slots.register(
            {
              name: 'main',
              key: PANEL_ID,
              locale: LOCALE_NS,
            },
            (props) => h(App, Object.assign({}, props, { ctx, t })),
          ),
        );

        ctx.effect(() => {
          let active = true;
          const refresh = async () => {
            try {
              const value = await rpcCall(ctx, 'status', {});
              if (active) unreadStore.set(Number(value?.unread) || 0);
            } catch {
              // The red dot is best effort; panel polling will retry.
            }
          };
          void refresh();
          const timer = setInterval(refresh, 60_000);
          return () => {
            active = false;
            clearInterval(timer);
          };
        }, 'ai-intel: unread');
      },
    };
  },
});
