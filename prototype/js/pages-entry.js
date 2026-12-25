/* 知源 · 企业知识库平台 演示原型 —— 页面：登录页 / 工作台 */
(function () {
  const AW = window.AW;
  const ROLE_COLOR = { employee: 'blue', knowledge_admin: 'purple', approver: 'amber', system_admin: 'cyan', security_admin: 'cyan', dealer: 'green' };
  AW.roleColor = function (r) { return ROLE_COLOR[r] || 'gray'; };
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? '上午好' : h < 18 ? '下午好' : '晚上好';
  }

  /* ========== 登录页 ========== */
  AW.pageRenderers['login'] = function () {
    const cards = AW.PERSONAS.map(p => {
      const u = AW.store.users.find(x => x.id === p.userId);
      const roles = u.roles.map(r => '<span class="badge badge-' + AW.roleColor(r) + '">' + AW.esc(AW.ROLE_SHORT[r]) + '</span>').join(' ');
      return '<button class="persona-card' + (u.domain === 'dealer' ? ' dealer' : '') + '" data-action="login-as" data-key="' + p.key + '" data-testid="persona-' + p.key + '">' +
        '<div class="persona-top">' + AW.avatar(u) + '<div><div class="persona-name">' + AW.esc(u.name) + '</div><div class="persona-job">' + AW.esc(u.title) + ' · ' + AW.esc(u.orgName) + '</div></div></div>' +
        '<div class="persona-roles">' + roles + '</div>' +
        '<div class="persona-scope">' + AW.esc(p.scope) + '</div></button>';
    }).join('');
    return '<div class="login-hero" data-testid="login-page">' +
      '<div class="login-left">' +
      '<div class="login-logo"><div class="login-mark">知</div> 知源 · 企业知识库平台</div>' +
      '<h1>让企业知识资产<br>可用、可信、可溯源</h1>' +
      '<p class="lead">统一知识底座 + 精细化权限隔离 + RAG 智能问答与引用溯源。对内服务员工，对外服务经销商，支撑中台业务，沉淀企业知识资产。</p>' +
      '<div class="login-points">' +
      '<div class="login-point"><div class="lp-ico">🗂️</div><div><b>统一知识底座</b>知识空间 / 目录分类 / 标签 / 版本管理 / 文档模板 / 审批流 / 过期提醒</div></div>' +
      '<div class="login-point"><div class="lp-ico">🔐</div><div><b>精细权限隔离</b>组织 / 角色 / 一人多角色 / 跨组织授权；内部域与经销商域硬隔离</div></div>' +
      '<div class="login-point"><div class="lp-ico">✨</div><div><b>AI 引用可溯源</b>先鉴权后检索，回答强制引用 [n] 可展开原文，无依据明确拒答</div></div>' +
      '</div></div>' +
      '<div class="login-right">' +
      '<h2>选择演示身份进入</h2>' +
      '<p class="sub">原型提供 4 个演示身份，点击即进入对应工作台；进入后可在右上角随时切换角色视角，验证页面与数据范围隔离。</p>' +
      '<div class="persona-grid">' + cards + '</div>' +
      '<div class="sso-row">' +
      '<button class="btn btn-soft" data-action="login-as" data-key="lin" data-testid="login-feishu">飞书一键登录（内部员工）</button>' +
      '<button class="btn" data-action="login-as" data-key="chen" data-testid="login-oidc">业务中台账号登录（经销商）</button>' +
      '</div>' +
      '<div class="sso-note">方案说明：内部员工走飞书 OAuth2 / 业务中台 OIDC；经销商账号由业务中台经销商主数据同步创建并登录；所有访问需登录，默认禁止匿名访问；本地应急账号仅系统管理员可用（默认停用）。演示环境不调用真实 SSO，仅模拟登录态。</div>' +
      '</div></div>';
  };
  AW.actions['login-as'] = function (el) {
    const key = el.dataset.key;
    const p = AW.PERSONAS.find(x => x.key === key);
    if (!p) return;
    AW.state.personaKey = key;
    const u = AW.store.users.find(x => x.id === p.userId);
    AW.audit('认证', '登录', u.name + '（' + AW.roleNames(u.roles) + '）', '成功', '演示身份登录 · 身份域：' + (u.domain === 'dealer' ? '经销商域' : '内部域'));
    AW.toast('已以「' + p.label + '」身份进入', 'success');
    AW.go('workbench');
  };

  /* ========== 工作台 ========== */
  function docMiniRow(doc) {
    return '<div class="rank-item" style="cursor:pointer" data-action="open-doc" data-id="' + doc.id + '">' +
      '<div class="rank-main"><div class="rank-title">' + AW.esc(doc.title) + '</div>' +
      '<div class="rank-sub">' + AW.esc(AW.docPath(doc)) + ' · ' + AW.esc(doc.updatedAt) + '</div></div>' +
      '<div class="inline-actions">' + AW.statusBadge(doc) + '</div></div>';
  }

  AW.pageRenderers['workbench'] = function () {
    const user = AW.currentUser();
    if (!user) return AW.forbiddenHTML('workbench');
    const isDealer = user.domain === 'dealer';
    const allVisible = AW.visibleDocs(user);
    const docs = allVisible.filter(d => ['published', 'expired'].includes(d.status));
    const recent = docs.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
    const hot = docs.slice().sort((a, b) => b.views - a.views).slice(0, 5);
    const favIds = AW.store.favorites[user.id] || [];
    const favDocs = favIds.map(id => AW.getDoc(id)).filter(Boolean);
    const subIds = AW.store.subscriptions[user.id] || [];
    const subDocs = subIds.map(id => AW.getDoc(id)).filter(Boolean);
    const myDocs = AW.store.docs.filter(d => d.ownerId === user.id);
    const pendingApprovals = AW.store.approvals.filter(a => a.status === 'pending');
    const expiredDocs = docs.filter(d => d.status === 'expired');
    const nearDocs = docs.filter(d => d.status === 'published' && AW.daysUntil(d.expireAt) != null && AW.daysUntil(d.expireAt) >= 0 && AW.daysUntil(d.expireAt) <= 30);
    const canApprove = AW.can('approval:view');
    const recent7 = docs.filter(d => AW.daysAgo(d.updatedAt) <= 7).length;

    const quick = [];
    if (AW.can('doc:create')) quick.push({ label: '✏️ 上传文档', page: 'doc-upload' });
    quick.push({ label: '🔍 全文检索', page: 'search' });
    quick.push({ label: '✨ AI 智能问答', page: 'qa' });
    quick.push({ label: '🗂️ 知识空间', page: 'spaces' });
    if (canApprove) quick.push({ label: '✅ 待我审批（' + pendingApprovals.length + '）', page: 'approval' });
    if (AW.canSeePage('permission')) quick.push({ label: '🔐 权限管理', page: 'permission' });
    if (AW.can('analytics:view')) quick.push({ label: '📊 数据看板', page: 'dashboard' });
    if (AW.canSeePage('system')) quick.push({ label: '⚙️ 系统管理', page: 'system' });

    const roleBadges = user.roles.map(r => '<span class="badge badge-' + AW.roleColor(r) + '">' + AW.esc(AW.ROLE_SHORT[r]) + '</span>').join(' ');

    let stats = '';
    if (isDealer) {
      stats = [
        { label: '可访问对外文档', value: docs.length, sub: '仅对外版 · 已发布 / 已过期' },
        { label: '我的收藏', value: favDocs.length, sub: '经销商账号' },
        { label: '我的订阅', value: subDocs.length, sub: '文档更新提醒' },
        { label: '即将到期', value: nearDocs.length, sub: '30 天内到期的对外政策' }
      ].map(s => '<div class="kpi-card"><div class="kpi-label">' + AW.esc(s.label) + '</div><div class="kpi-value">' + s.value + '</div><div class="kpi-sub">' + AW.esc(s.sub) + '</div></div>').join('');
    } else if (canApprove) {
      stats = [
        { label: '可访问文档', value: docs.length, sub: '已发布 + 已过期（按当前视角）' },
        { label: '待我审批', value: pendingApprovals.length, sub: '含文档发布 / 版本更新 / 权限变更' },
        { label: '过期 / 7 天内到期', value: expiredDocs.length + ' / ' + nearDocs.length, sub: '需治理的文档' },
        { label: '我的收藏', value: favDocs.length, sub: '订阅 ' + subDocs.length + ' 篇' }
      ].map(s => '<div class="kpi-card"><div class="kpi-label">' + AW.esc(s.label) + '</div><div class="kpi-value">' + s.value + '</div><div class="kpi-sub">' + AW.esc(s.sub) + '</div></div>').join('');
    } else {
      stats = [
        { label: '可访问文档', value: docs.length, sub: '对外 + 内部 + 授权受限' },
        { label: '近 7 天更新', value: recent7, sub: '新发布或更新的文档' },
        { label: '我的收藏', value: favDocs.length, sub: '订阅 ' + subDocs.length + ' 篇' },
        { label: '我的提交', value: myDocs.length, sub: '草稿 / 待审批 / 已驳回 / 已发布' }
      ].map(s => '<div class="kpi-card"><div class="kpi-label">' + AW.esc(s.label) + '</div><div class="kpi-value">' + s.value + '</div><div class="kpi-sub">' + AW.esc(s.sub) + '</div></div>').join('');
    }

    /* 待办与提醒 */
    let todoHtml = '';
    if (canApprove) {
      todoHtml += '<div class="card-title" style="margin-bottom:8px">待我审批 <span class="badge badge-amber">' + pendingApprovals.length + '</span></div>';
      if (!pendingApprovals.length) todoHtml += AW.empty('✅', '全部处理完成', '暂无待你审批的单据。');
      else todoHtml += pendingApprovals.map(a => '<div class="gov-item"><div><div style="font-weight:650;color:var(--text)">' + AW.esc(a.docTitle) + '</div><div class="small muted">' + AW.esc(a.typeLabel) + ' · ' + AW.esc(a.submitterName) + ' · ' + AW.esc(a.submitTime) + ' · 当前节点：' + AW.esc((a.steps[a.stepIndex] || {}).name || '') + '</div></div><button class="btn btn-soft btn-sm" data-action="wb-open-approval" data-id="' + a.id + '" data-testid="wb-approval-' + a.id + '">去审批</button></div>').join('');
    }
    if (AW.can('catalog:manage') && (expiredDocs.length || nearDocs.length)) {
      todoHtml += '<div class="divider"></div><div class="card-title" style="margin-bottom:8px">内容治理提醒</div>';
      expiredDocs.filter(d => !isDealer || true).forEach(d => {
        todoHtml += '<div class="gov-item danger"><div class="gl">已过期：' + AW.esc(d.title) + '（有效期至 ' + AW.esc(d.expireAt) + '）</div><button class="btn btn-xs" data-action="open-doc" data-id="' + d.id + '">查看</button></div>';
      });
      nearDocs.forEach(d => {
        todoHtml += '<div class="gov-item warn"><div class="gl">即将到期：' + AW.esc(d.title) + '（' + AW.esc(d.expireAt) + '，剩 ' + AW.daysUntil(d.expireAt) + ' 天）</div><button class="btn btn-xs" data-action="open-doc" data-id="' + d.id + '">查看</button></div>';
      });
    }
    if (!canApprove && !isDealer) {
      todoHtml += '<div class="card-title" style="margin-bottom:8px">我的提交</div>';
      if (!myDocs.length) todoHtml += AW.empty('📝', '还没有提交记录', '在上传文档中创建草稿并提交审批，进度会显示在这里。', '<button class="btn btn-primary btn-sm" data-action="stat-route" data-page="doc-upload">去上传文档</button>');
      else todoHtml += myDocs.map(d => '<div class="gov-item"><div><div style="font-weight:650;color:var(--text)">' + AW.esc(d.title) + '</div><div class="small muted">' + AW.esc(d.version) + ' · 更新于 ' + AW.esc(d.updatedAt) + '</div></div><div class="inline-actions">' + AW.statusBadge(d) + '<button class="btn btn-xs" data-action="open-doc" data-id="' + d.id + '">查看</button></div></div>').join('');
    }
    if (isDealer) {
      todoHtml += '<div class="card-title" style="margin-bottom:8px">政策与资料提醒</div>';
      expiredDocs.forEach(d => {
        todoHtml += '<div class="gov-item danger"><div class="gl">已过期：' + AW.esc(d.title) + '（请以最新政策为准）</div><button class="btn btn-xs" data-action="open-doc" data-id="' + d.id + '">查看</button></div>';
      });
      nearDocs.forEach(d => {
        todoHtml += '<div class="gov-item warn"><div class="gl">即将到期：' + AW.esc(d.title) + '（' + AW.esc(d.expireAt) + '，剩 ' + AW.daysUntil(d.expireAt) + ' 天）</div><button class="btn btn-xs" data-action="open-doc" data-id="' + d.id + '">查看</button></div>';
      });
      if (!expiredDocs.length && !nearDocs.length) todoHtml += '<p class="small muted">暂无到期提醒</p>';
    }
    if (!todoHtml) todoHtml = AW.empty('📭', '暂无待办', '当前没有需要处理的事项。');

    return (isDealer ? '<div class="banner banner-dealer"><span>🔒</span><div><b>经销商视角 · 仅对外资料</b>：当前账号（' + AW.esc(user.orgName) + ' · ' + AW.esc(user.name) + '）仅可访问已发布的对外版政策与产品资料；内部 SOP、机密文档与内部制度不在可见范围内。页面文档右侧联动展示当前页面说明。</div></div>' : '') +
      '<div class="card" style="margin-bottom:12px;background:linear-gradient(120deg,#fff,#f4f8ff)"><div class="card-body" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
      AW.avatar(user) + '<div style="flex:1;min-width:220px"><div style="font-size:19px;font-weight:750;letter-spacing:-0.01em">' + greeting() + '，' + AW.esc(user.name) + '</div><div class="small muted" style="margin-top:3px">' + AW.esc(user.title) + ' · ' + AW.esc(user.orgName) + ' · ' + (isDealer ? '经销商域' : '内部域') + '</div><div class="persona-roles" style="margin-top:6px">' + roleBadges + '</div></div>' +
      '<div class="inline-actions"><button class="btn btn-primary" data-action="stat-route" data-page="qa" data-testid="wb-ask-ai">✨ 问 AI</button><button class="btn" data-action="stat-route" data-page="search" data-testid="wb-search">🔍 全文检索</button>' + (AW.can('doc:create') ? '<button class="btn" data-action="stat-route" data-page="doc-upload" data-testid="wb-upload">✏️ 上传文档</button>' : '') + '</div>' +
      '</div></div>' +
      '<div class="kpi-grid" style="grid-template-columns:repeat(4,minmax(0,1fr))" data-testid="wb-stats">' + stats + '</div>' +
      '<div class="card" style="margin-bottom:12px"><div class="card-body tight"><div class="toolbar" style="margin-bottom:0"><span class="small muted" style="font-weight:650;color:#334155">快捷入口</span>' + quick.map(q => '<button class="chip" data-action="stat-route" data-page="' + q.page + '">' + AW.esc(q.label) + '</button>').join('') + '</div></div></div>' +
      '<div class="grid grid-2">' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">最近更新</h3><p class="card-sub">当前视角可见的最近更新文档</p></div><button class="btn btn-ghost btn-sm" data-action="stat-route" data-page="spaces">查看全部 →</button></div><div class="card-body">' + (recent.length ? '<div class="rank-list" data-testid="wb-recent">' + recent.map(docMiniRow).join('') + '</div>' : AW.empty('📄', '暂无文档', '当前视角下暂无可访问的文档。')) + '</div></div>' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">' + (isDealer ? '热门资料' : '推荐阅读 / 热门资料') + '</h3><p class="card-sub">按访问量排序（当前视角可见）</p></div><button class="btn btn-ghost btn-sm" data-action="stat-route" data-page="search">去检索 →</button></div><div class="card-body">' + (hot.length ? '<div class="rank-list" data-testid="wb-hot">' + hot.map(docMiniRow).join('') + '</div>' : AW.empty('🔥', '暂无热门内容', '文档产生访问后这里会展示热门排行。')) + '</div></div>' +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:12px">' +
      '<div class="card"><div class="card-head"><h3 class="card-title">待办与提醒</h3>' + (canApprove ? '<button class="btn btn-ghost btn-sm" data-action="stat-route" data-page="approval">进入审批中心 →</button>' : '') + '</div><div class="card-body">' + todoHtml + '</div></div>' +
      '<div class="card"><div class="card-head"><h3 class="card-title">我的收藏与订阅</h3></div><div class="card-body">' +
      '<div class="small muted" style="font-weight:650;margin-bottom:6px">我的收藏（' + favDocs.length + '）</div>' +
      (favDocs.length ? favDocs.map(d => '<div class="gov-item" style="margin-bottom:5px"><button class="t-title" data-action="open-doc" data-id="' + d.id + '">' + AW.esc(d.title) + '</button><button class="btn btn-xs btn-ghost" data-action="doc-favorite" data-id="' + d.id + '">取消</button></div>').join('') : '<p class="small muted" style="margin:0 0 10px">还没有收藏，去知识空间看看吧。</p>') +
      '<div class="divider"></div><div class="small muted" style="font-weight:650;margin-bottom:6px">我的订阅（' + subDocs.length + '）</div>' +
      (subDocs.length ? subDocs.map(d => '<div class="gov-item" style="margin-bottom:5px"><button class="t-title" data-action="open-doc" data-id="' + d.id + '">' + AW.esc(d.title) + '</button><span class="badge badge-blue">已订阅</span></div>').join('') : '<p class="small muted" style="margin:0">还没有订阅文档，在文档详情页可订阅更新提醒。</p>') +
      '</div></div></div>';
  };

  AW.actions['wb-open-approval'] = function (el) {
    AW.ui.tabs.approval = 'pending';
    AW.ui.approval.activeId = el.dataset.id;
    AW.go('approval');
  };
})();
