/* 知源 · 企业知识库平台 演示原型 —— 页面：全文检索 / AI 智能问答 */
(function () {
  const AW = window.AW;
  const esc = AW.esc;

  /* ============================================================
   * P10 全文检索
   * ============================================================ */
  AW.beforeRender['search'] = function () {
    const f = AW.ui.search;
    if (f.query && !f.submitted) AW.runSearch();
  };
  function resultItemHtml(r, tokens) {
    const d = r.doc;
    const s = r.snippet;
    return '<div class="result-item" data-testid="search-result-' + d.id + '">' +
      '<div><button class="result-title" data-action="open-doc" data-id="' + d.id + '" data-testid="search-result-title-' + d.id + '">' + AW.highlight(d.title, tokens) + '</button></div>' +
      '<p class="result-snippet">' + (s.source && s.source !== '摘要' ? '<span class="small muted">[' + esc(s.source) + ']</span> ' : '') + AW.highlight(s.text, tokens) + '</p>' +
      '<div class="result-meta"><span>' + esc(AW.docPath(d)) + '</span><span class="dot">•</span><span>' + esc(d.type) + '</span><span class="dot">•</span><span>' + esc(d.version) + '</span><span class="dot">•</span><span>更新于 ' + esc(d.updatedAt) + '</span><span class="dot">•</span><span>' + d.views + ' 次浏览</span>' +
      '<span class="dot">•</span>' + AW.statusBadge(d) + ' ' + AW.visBadge(d) + (AW.expiryBadge(d) ? ' ' + AW.expiryBadge(d) : '') +
      ((d.tags || []).length ? '<span class="dot">•</span>' + d.tags.slice(0, 3).map(t => '<span class="tag">' + esc(t) + '</span>').join(' ') : '') +
      '</div>' +
      '<div class="inline-actions" style="margin-top:7px"><button class="btn btn-xs btn-soft" data-action="open-doc" data-id="' + d.id + '" data-testid="search-open-' + d.id + '">查看详情</button><button class="btn btn-xs" data-action="doc-favorite" data-id="' + d.id + '">' + (AW.isFavorite(d.id) ? '★ 已收藏' : '☆ 收藏') + '</button></div>' +
      '</div>';
  }
  AW.pageRenderers['search'] = function () {
    const user = AW.currentUser();
    const f = AW.ui.search;
    const isDealer = user.domain === 'dealer';
    const searchable = AW.visibleSearchableDocs(user);
    const hot = (isDealer
      ? window.MOCK_DATA.DASHBOARD.ranges['7'].hotQueriesDealer
      : window.MOCK_DATA.DASHBOARD.ranges['7'].hotQueries).map(x => x.q);
    const history = (AW.store.searchHistory[user.id] || []);
    const spaces = AW.visibleSpaces(user);
    const typeOptions = [{ value: 'all', label: '全部类型' }].concat(['在线文档', 'PDF', 'Word', '表格', 'PPT'].map(t => ({ value: t, label: t })));
    const tagNames = Array.from(new Set(searchable.reduce((a, d) => a.concat(d.tags || []), [])));
    const tagOptions = [{ value: 'all', label: '全部标签' }].concat(tagNames.map(t => ({ value: t, label: t })));
    const timeOptions = [{ value: 'all', label: '更新时间：不限' }, { value: '7', label: '近 7 天' }, { value: '30', label: '近 30 天' }, { value: '90', label: '近 90 天' }];
    const sortOptions = [{ value: 'relevance', label: '排序：相关度' }, { value: 'latest', label: '排序：最新' }, { value: 'hot', label: '排序：最热' }];
    const spaceOptions = [{ value: 'all', label: '全部空间' }].concat(spaces.map(s => ({ value: s.id, label: s.name })));
    const anyFilter = f.spaceId !== 'all' || f.type !== 'all' || f.tag !== 'all' || f.time !== 'all' || f.sort !== 'relevance';
    const subTabs = '<div class="tabs" style="margin-bottom:10px"><button class="tab active" data-action="stat-route" data-page="search" style="cursor:default">🔍 全文检索</button><button class="tab" data-action="stat-route" data-page="qa" data-testid="search-to-qa-tab">✨ AI 智能问答</button></div>';

    let content = '';
    if (!f.submitted) {
      content = '<div class="card"><div class="card-body">' +
        AW.empty('🔍', '输入关键词开始检索', '支持空格分词（同时包含）与中文子串；结果按标题、标签、摘要、正文加权排序，并严格按当前视角的权限过滤。<br>当前可检索 <b>' + searchable.length + '</b> 篇文档' + (isDealer ? '（经销商视角：仅对外版已发布资料）' : '') + '。', '') +
        '<div style="max-width:560px;margin:0 auto"><div class="small muted" style="font-weight:650;margin-bottom:6px">试试这些检索词：</div><div class="qa-suggest">' + hot.map(q => '<button class="suggest-chip" data-action="search-hot" data-q="' + esc(q) + '" data-testid="hot-chip-' + esc(q) + '">' + esc(q) + '</button>').join('') + '</div></div>' +
        '</div></div>';
    } else {
      const tokens = (f.meta && f.meta.tokens) || [];
      let hintHtml = '';
      if (f.hint) hintHtml = '<div class="banner banner-warn" data-testid="search-hint"><span>🔒</span><div>' + esc(f.hint) + '</div></div>';
      let facetsHtml = '';
      if (f.facets && f.facets.length) {
        facetsHtml = '<div class="facets" data-testid="search-facets"><button class="facet' + (f.spaceId === 'all' ? ' active' : '') + '" data-action="search-space-facet" data-space="all">全部空间 <b>' + (f.meta ? f.meta.totalMatched : 0) + '</b></button>' + f.facets.map(fa => '<button class="facet' + (f.spaceId === fa.spaceId ? ' active' : '') + '" data-action="search-space-facet" data-space="' + fa.spaceId + '">' + esc(fa.name) + ' <b>' + fa.count + '</b></button>').join('') + '</div>';
      }
      let listHtml = '';
      if (f.results.length) {
        listHtml = '<div class="card"><div class="card-body" style="padding:0" data-testid="search-results">' + f.results.map(r => resultItemHtml(r, tokens)).join('') + '</div></div>';
      } else {
        listHtml = '<div class="card"><div class="card-body">' + AW.empty('📭', '未找到与「' + esc(f.query) + '」相关的文档', '可以尝试：换一个关键词或更短的词、清除筛选条件，或直接向 AI 提问。<div class="qa-suggest" style="justify-content:center;margin-top:10px">' + hot.slice(0, 4).map(q => '<button class="suggest-chip" data-action="search-hot" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('') + '</div>', '<div class="inline-actions" style="justify-content:center"><button class="btn btn-primary" data-action="search-ask-ai" data-testid="empty-ask-ai">✨ 向 AI 提问「' + esc(f.query) + '」</button>' + (anyFilter ? '<button class="btn" data-action="search-clear-filters">清除筛选</button>' : '') + '</div>') + '</div></div>';
      }
      content = hintHtml +
        '<div class="search-meta" data-testid="search-meta"><span data-testid="search-count">共 <b>' + f.results.length + '</b> 条结果</span><span class="dot">•</span><span>耗时 ' + f.meta.costMs + 'ms（模拟）</span><span class="dot">•</span><span>检索范围：' + searchable.length + ' 篇 · ' + (isDealer ? '经销商视角（仅对外版）' : '内部视角') + '</span>' + (anyFilter ? '<span class="dot">•</span><button class="link" data-action="search-clear-filters" style="border:0;background:transparent;padding:0;font-size:12px">清除筛选</button>' : '') + '</div>' +
        facetsHtml + listHtml;
    }

    return AW.pageHead('全文检索', '统一检索入口：先鉴权后检索，仅返回当前视角有权查看的文档；结果高亮命中片段，支持筛选、分面与排序。', '') + subTabs +
      '<div class="search-hero"><h2>在知识库中检索</h2><p>当前可检索 ' + searchable.length + ' 篇文档' + (isDealer ? ' · 经销商视角仅检索对外版资料，内部资料不在检索范围' : ' · 内部视角按角色与文档密级过滤') + '；支持标题、标签、摘要、正文加权匹配。</p>' +
      '<div class="search-box"><input id="searchInput" type="text" placeholder="输入关键词，如：经销商返利、退换货流程、星云 X3 参数…" value="' + esc(f.query) + '" data-testid="search-input" autocomplete="off"><button class="btn btn-primary" data-action="search-run" data-testid="search-btn">检索</button></div>' +
      '<div class="hot-row"><span>热门：</span>' + hot.map(q => '<button class="chip" data-action="search-hot" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('') + (history.length ? '<span style="margin-left:6px">最近搜索：</span>' + history.map(q => '<button class="chip" data-action="search-hot" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('') : '') + '</div></div>' +
      '<div class="card" style="margin-bottom:12px"><div class="card-body tight"><div class="toolbar" style="margin-bottom:0">' +
      '<select class="select sm" style="width:auto" data-change-action="search-filter" data-filter="spaceId" data-testid="filter-space">' + AW.options(spaceOptions, f.spaceId) + '</select>' +
      '<select class="select sm" style="width:auto" data-change-action="search-filter" data-filter="type" data-testid="filter-type">' + AW.options(typeOptions, f.type) + '</select>' +
      '<select class="select sm" style="width:auto" data-change-action="search-filter" data-filter="tag" data-testid="filter-tag">' + AW.options(tagOptions, f.tag) + '</select>' +
      '<select class="select sm" style="width:auto" data-change-action="search-filter" data-filter="time" data-testid="filter-time">' + AW.options(timeOptions, f.time) + '</select>' +
      '<select class="select sm" style="width:auto" data-change-action="search-filter" data-filter="sort" data-testid="filter-sort">' + AW.options(sortOptions, f.sort) + '</select>' +
      '<span class="spacer"></span><span class="small muted">本页页面文档见右侧 →「全文检索」</span></div></div></div>' + content;
  };

  /* ============================================================
   * P11 AI 智能问答
   * ============================================================ */
  AW.beforeRender['qa'] = function () {};
  AW.afterRender['qa'] = function () {
    const box = document.getElementById('qaMessages');
    if (box) box.scrollTop = box.scrollHeight;
    if (AW.requestedAsk) {
      const q = AW.requestedAsk;
      AW.requestedAsk = null;
      setTimeout(function () { AW.sendQuestion(q); }, 30);
    }
  };
  function formatAnswerText(text) {
    let html = esc(text || '');
    html = html.replace(/\[(\d+)\]/g, '<button class="cite-chip" data-action="qa-cite" data-idx="$1" data-testid="cite-chip-$1" title="查看引用 $1">$1</button>');
    return html.split(/\n\n+/).map(p => '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
  }
  function citationCardHtml(c, msgId) {
    return '<div class="citation-card" data-idx="' + c.idx + '" data-testid="citation-card-' + c.idx + '">' +
      '<div class="c-head" data-action="qa-cite-toggle" data-testid="citation-toggle-' + c.idx + '"><span class="c-idx">' + c.idx + '</span><span class="c-doc">' + esc(c.docTitle) + '</span><span class="c-sec">· ' + esc(c.section) + '</span>' + (c.expired ? ' <span class="badge badge-red">已过期</span>' : '') + '<span class="c-caret">▼</span></div>' +
      '<div class="c-quote">' + esc(c.quote) + '</div>' +
      '<div class="c-foot"><span>版本 ' + esc(c.version) + '</span><span>·</span><span>更新于 ' + esc(c.updatedAt) + '</span><span>·</span><span>相关度 ' + c.relevance + '%</span><span class="spacer"></span><button class="btn btn-xs btn-soft" data-action="qa-cite-open-doc" data-id="' + c.docId + '" data-testid="citation-open-doc-' + c.idx + '">查看原文 →</button></div>' +
      '</div>';
  }
  function assistantMsgHtml(m, user) {
    const isRefusal = m.refused;
    let inner = '';
    if (isRefusal) {
      const title = m.refuseType === 'permission' ? '⛔ 拒答 · 无权限访问' : '🟡 拒答 · 暂无依据';
      inner = '<div class="refusal' + (m.refuseType === 'permission' ? ' permission' : '') + '" data-testid="qa-answer" data-refused="' + esc(m.refuseType || 'no_basis') + '"><b>' + title + '</b>' + formatAnswerText(m.text) + '</div>';
    } else {
      inner = '<div data-testid="qa-answer" data-refused="false">' + formatAnswerText(m.text) + '</div>' +
        (m.citations && m.citations.length
          ? '<div class="qa-citations" data-testid="qa-citations"><div class="qa-cit-title"><span>📎 依据来源（' + m.citations.length + '）· 强制引用溯源</span><span class="small">点击引用卡片展开原文摘录</span></div>' + m.citations.map(c => citationCardHtml(c, m.id)).join('') + '</div>'
          : '');
    }
    const metaText = isRefusal
      ? '拒答时间 ' + esc(m.time) + ' · 拒答类型：' + (m.refuseType === 'permission' ? '无权限/身份域隔离' : '无依据（知识库中无可引用资料）') + ' · 未引用任何无权文档'
      : '回答时间 ' + esc(m.time) + ' · 主题：' + esc(m.topic || '知识问答') + ' · 引用 ' + (m.citations ? m.citations.length : 0) + ' 条 · 基于当前可访问知识生成';
    const fb = isRefusal
      ? '<div class="msg-feedback"><span class="small muted">如需帮助请联系' + (user.domain === 'dealer' ? '渠道运营经理' : '知识管理员') + '；若认为回答有误可反馈：</span><button class="fb-btn' + (m.feedback === 'up' ? ' active' : '') + '" data-action="qa-feedback" data-msg="' + m.id + '" data-rating="up" data-testid="qa-feedback-up-' + m.id + '">👍 有用</button><button class="fb-btn' + (m.feedback === 'down' ? ' active' : '') + '" data-action="qa-feedback" data-msg="' + m.id + '" data-rating="down" data-testid="qa-feedback-down-' + m.id + '">👎 没用</button></div>'
      : '<div class="msg-feedback"><span class="small muted">这条回答有帮助吗？</span><button class="fb-btn' + (m.feedback === 'up' ? ' active' : '') + '" data-action="qa-feedback" data-msg="' + m.id + '" data-rating="up" data-testid="qa-feedback-up-' + m.id + '">👍 有用</button><button class="fb-btn' + (m.feedback === 'down' ? ' active' : '') + '" data-action="qa-feedback" data-msg="' + m.id + '" data-rating="down" data-testid="qa-feedback-down-' + m.id + '">👎 没用</button><button class="fb-btn" data-action="qa-copy">⧉ 复制</button></div>';
    const sug = (m.suggestions && m.suggestions.length)
      ? '<div class="qa-suggest">' + m.suggestions.map(q => '<button class="suggest-chip" data-action="qa-suggest" data-q="' + esc(q) + '" data-testid="qa-followup">' + esc(q) + '</button>').join('') + '</div>'
      : '';
    return '<div class="msg assistant" data-testid="qa-msg-assistant" data-msg-id="' + m.id + '"><div class="msg-avatar">AI</div><div class="msg-bubble"><div class="msg-meta" style="margin-top:0;margin-bottom:4px"><b style="color:var(--text)">知源 AI</b> · 基于知识库的 RAG 问答</div>' + inner + '<div class="msg-meta" data-testid="qa-answer-meta">' + metaText + '</div>' + fb + sug + '</div></div>';
  }
  AW.pageRenderers['qa'] = function () {
    const user = AW.currentUser();
    const isDealer = user.domain === 'dealer';
    const searchable = AW.visibleSearchableDocs(user);
    const sessions = AW.store.qaSessions.filter(s => s.userId === user.id);
    const active = AW.activeQaSession(user);
    const q = AW.ui.qa;
    const sessHtml = sessions.length
      ? sessions.map(s => '<button class="qa-session' + (active && s.id === active.id ? ' active' : '') + '" data-action="qa-select-session" data-id="' + s.id + '" data-testid="qa-session-' + s.id + '"><div class="qs-title">' + esc(s.title || '新对话') + '</div><div class="qs-time">' + esc(s.createdAt) + ' · ' + s.messages.length + ' 条消息</div></button>').join('')
      : '<p class="small muted" style="padding:8px 6px;margin:0">暂无历史会话，点击「新对话」开始提问。</p>';

    let messagesHtml = '';
    if (!active || !active.messages.length) {
      messagesHtml += '<div class="qa-welcome" data-testid="qa-welcome"><div class="qw-ico">✨</div><h3>基于知识库的智能问答</h3><p>回答仅基于你有权查看的资料，并强制标注引用来源 [n]，可展开查看原文；<br>无依据或无权访问时会明确拒答，不编造、不越权。</p>' +
        (isDealer ? '<div class="banner banner-dealer" style="max-width:560px;margin:0 auto 10px;text-align:left"><span>🔒</span><div>当前为经销商视角：仅检索对外版资料；询问内部资料将返回无权限拒答。</div></div>' : '') +
        '<div class="small muted" style="font-weight:650;margin-bottom:6px">你可以这样问：</div><div class="qa-suggest" style="justify-content:center">' + AW.personaSuggestions(user).map(s => '<button class="suggest-chip" data-action="qa-suggest" data-q="' + esc(s) + '" data-testid="qa-suggest-initial">' + esc(s) + '</button>').join('') + '</div></div>';
    } else {
      active.messages.forEach(m => {
        if (m.role === 'user') {
          messagesHtml += '<div class="msg user" data-testid="qa-msg-user"><div class="msg-avatar">' + esc(user.name.slice(0, 1)) + '</div><div><div class="msg-bubble">' + esc(m.text) + '</div><div class="msg-meta" style="text-align:right">' + esc(m.time) + '</div></div></div>';
        } else {
          messagesHtml += assistantMsgHtml(m, user);
        }
      });
    }
    if (q.pending) {
      messagesHtml += '<div class="msg assistant" data-testid="qa-typing"><div class="msg-avatar">AI</div><div class="msg-bubble"><span class="typing"><span class="typing-dots"><span></span><span></span><span></span></span> 正在检索知识库（先鉴权后检索）并生成带引用的回答…</span></div></div>';
    }

    return '<div class="tabs" style="margin-bottom:10px"><button class="tab" data-action="stat-route" data-page="search">🔍 全文检索</button><button class="tab active" data-action="stat-route" data-page="qa" style="cursor:default">✨ AI 智能问答</button></div>' +
      '<div class="qa-layout">' +
      '<div class="qa-sessions"><div class="qa-sess-head"><button class="btn btn-primary btn-sm btn-block" data-action="qa-new-session" data-testid="qa-new-session">＋ 新对话</button></div><div class="qa-sess-list" data-testid="qa-session-list"><div class="small muted" style="padding:4px 7px;font-weight:650">历史会话</div>' + sessHtml + '</div></div>' +
      '<div class="qa-main"><div class="qa-head"><div><div class="row" style="gap:6px"><span style="font-size:15px;font-weight:750">AI 智能问答</span><span class="badge badge-purple">RAG</span><span class="badge badge-blue">强制引用</span>' + (isDealer ? '<span class="badge badge-green">经销商视角 · 仅对外</span>' : '') + '</div><div class="small muted" style="margin-top:3px">当前可检索 <b>' + searchable.length + '</b> 篇文档 · 检索范围按当前角色与文档密级实时过滤（先鉴权后检索）</div></div><div class="qa-kb-badge"><span class="tag">当前身份：' + esc(user.name + ' · ' + AW.roleNames(user.roles)) + '</span></div></div>' +
      '<div class="qa-messages" id="qaMessages" data-testid="qa-messages">' + messagesHtml + '</div>' +
      '<div class="qa-inputbar"><div class="qa-input-row"><textarea id="qaInput" placeholder="输入你的问题，Enter 发送，Shift+Enter 换行" data-bind="ui.qa.input" data-testid="qa-input"' + (q.pending ? ' disabled' : '') + '>' + esc(q.input || '') + '</textarea><button class="btn btn-primary" data-action="qa-send" data-testid="qa-send-btn"' + (q.pending ? ' disabled' : '') + '>' + (q.pending ? '回答中…' : '发送') + '</button></div>' +
      '<div class="qa-tip"><span>回答仅基于知识库中有权查看的资料；每个结论带 [n] 引用，可展开原文摘录并跳转原文；无依据时明确拒答。</span><span>示例：经销商返利怎么计算？ / 星云 X3 怎么安装部署？</span></div></div>' +
      '</div></div>';
  };
})();
