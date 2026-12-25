/* 知源 · 企业知识库平台 演示原型 —— 核心：状态、权限、路由、联动、通用组件 */
(function () {
  const AW = (window.AW = window.AW || {});
  const M = window.MOCK_DATA;
  AW.TODAY = M.TODAY;

  /* ---------- 基础工具 ---------- */
  AW.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  AW.esc = function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  AW.uid = function (prefix) { return (prefix || 'id') + '-' + Math.random().toString(36).slice(2, 8); };
  AW.$ = function (id) { return document.getElementById(id); };
  AW.val = function (id) { const el = document.getElementById(id); return el ? el.value : ''; };
  AW.bindValue = function (path, value) { AW.setPath(AW.ui, String(path || '').replace(/^ui\./, ''), value); };
  AW.setPath = function (obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) { if (cur[parts[i]] == null) cur[parts[i]] = {}; cur = cur[parts[i]]; }
    cur[parts[parts.length - 1]] = value;
  };
  AW.fmtDate = function (d) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + dd;
  };
  AW.nowStamp = function () {
    const t = new Date();
    return AW.TODAY + ' ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
  };
  AW.daysUntil = function (dateStr) {
    if (!dateStr) return null;
    const a = new Date(AW.TODAY + 'T00:00:00'), b = new Date(dateStr + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  };
  AW.daysAgo = function (dateStr) {
    if (!dateStr) return 9999;
    const a = new Date(dateStr.slice(0, 10) + 'T00:00:00'), b = new Date(AW.TODAY + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  };
  AW.rangeDates = function (days) {
    const end = new Date(AW.TODAY + 'T00:00:00');
    const start = new Date(end.getTime() - (days - 1) * 86400000);
    return { start: AW.fmtDate(start), end: AW.fmtDate(end) };
  };
  AW.escapeRegExp = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  AW.percent = function (n, digits) { return (Math.round(n * Math.pow(10, digits == null ? 1 : digits)) / Math.pow(10, digits == null ? 1 : digits)).toFixed(digits == null ? 1 : digits) + '%'; };

  /* ---------- 常量 ---------- */
  const ROLE_ORDER = ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer', 'ai_agent'];
  const ROLE_SHORT = { employee: '内部员工', knowledge_admin: '知识管理员', approver: '审批人', system_admin: '系统管理员', security_admin: '安全管理员', dealer: '经销商', ai_agent: 'AI 员工' };
  const VIS_LABEL = { dealer: '对外可见', internal: '仅内部', restricted: '指定范围', confidential: '机密' };
  const STATUS_LABEL = { published: '已发布', expired: '已过期', pending: '待审批', draft: '草稿', rejected: '已驳回', archived: '已归档' };
  AW.ROLE_SHORT = ROLE_SHORT;
  AW.ROLE_ORDER = ROLE_ORDER;
  AW.VIS_LABEL = VIS_LABEL;
  AW.STATUS_LABEL = STATUS_LABEL;

  const PERSONAS = [
    { key: 'lin', userId: 'u-lin', short: '内部员工', label: '林晓 · 内部员工', scope: '对外 + 内部 + 授权受限文档（不含机密）' },
    { key: 'zhou', userId: 'u-zhou', short: '知识管理员/审批人', label: '周敏 · 知识管理员/审批人', scope: '内部文档（机密仅被点名）+ 目录/审批/看板/报表' },
    { key: 'wang', userId: 'u-wang', short: '系统/安全管理员', label: '王强 · 系统/安全管理员', scope: '全部 14 页 + 全部文档 + 权限/安全/系统配置' },
    { key: 'chen', userId: 'u-chen', short: '经销商', label: '陈晓 · 经销商（华东）', scope: '仅对外版已发布资料（经销商域）' }
  ];
  AW.PERSONAS = PERSONAS;

  const NAV_GROUPS = [
    { title: '入口', items: [{ id: 'login', label: '登录页', icon: '🔑' }, { id: 'workbench', label: '工作台', icon: '🏠' }] },
    { title: '知识内容', items: [{ id: 'spaces', label: '知识空间', icon: '🗂️' }, { id: 'catalog', label: '目录分类与模板', icon: '🏷️' }, { id: 'doc-detail', label: '文档详情', icon: '📄' }, { id: 'doc-upload', label: '文档上传与编辑', icon: '✏️' }, { id: 'approval', label: '文档审批', icon: '✅' }] },
    { title: '权限与安全', items: [{ id: 'permission', label: '权限管理', icon: '🔐' }, { id: 'security', label: '安全与分享管控', icon: '🛡️' }] },
    { title: '智能应用', items: [{ id: 'search', label: '全文检索', icon: '🔍' }, { id: 'qa', label: 'AI 智能问答', icon: '✨' }] },
    { title: '数据运营', items: [{ id: 'dashboard', label: '知识数据看板', icon: '📊' }, { id: 'reports', label: '报表中心', icon: '📑' }] },
    { title: '系统', items: [{ id: 'system', label: '系统管理', icon: '⚙️' }] }
  ];
  AW.NAV_ITEMS = NAV_GROUPS.reduce((acc, g) => acc.concat(g.items), []);

  const PAGE_ACCESS = {
    login: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'],
    workbench: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'],
    spaces: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'],
    catalog: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'doc-detail': ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'],
    'doc-upload': ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    approval: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    permission: ['system_admin', 'security_admin'],
    security: ['system_admin', 'security_admin'],
    search: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'],
    qa: ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'],
    dashboard: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    reports: ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    system: ['system_admin', 'security_admin']
  };
  AW.PAGE_ACCESS = PAGE_ACCESS;

  const ALL_INTERNAL = ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin'];
  const PERM_ROLES = {
    'doc:view': ALL_INTERNAL.concat(['dealer']),
    'doc:download': ALL_INTERNAL.concat(['dealer']),
    'doc:share': ALL_INTERNAL.concat(['dealer']),
    'doc:favorite': ALL_INTERNAL.concat(['dealer']),
    'doc:create': ALL_INTERNAL,
    'doc:edit': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'doc:submit': ALL_INTERNAL,
    'doc:version': ['knowledge_admin', 'system_admin', 'security_admin'],
    'doc:delete': ['knowledge_admin', 'system_admin', 'security_admin'],
    'approval:view': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'approval:approve': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'approval:reject': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'approval:config': ['knowledge_admin', 'system_admin', 'security_admin'],
    'space:manage': ['knowledge_admin', 'system_admin', 'security_admin'],
    'catalog:manage': ['knowledge_admin', 'system_admin', 'security_admin'],
    'tag:manage': ['knowledge_admin', 'system_admin'],
    'template:manage': ['knowledge_admin', 'system_admin', 'security_admin'],
    'org:manage': ['system_admin'],
    'role:assign': ['system_admin', 'security_admin'],
    'permission:grant': ['system_admin', 'security_admin'],
    'permission:revoke': ['system_admin', 'security_admin'],
    'permission:check': ['system_admin', 'security_admin'],
    'security:rule': ['system_admin', 'security_admin'],
    'share:revoke': ['system_admin', 'security_admin'],
    'security:audit': ['system_admin', 'security_admin'],
    'analytics:view': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'analytics:export': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'report:view': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'report:export': ['knowledge_admin', 'approver', 'system_admin', 'security_admin'],
    'report:subscribe': ['knowledge_admin', 'system_admin', 'security_admin'],
    'system:integration': ['system_admin'],
    'sso:config': ['system_admin'],
    'openapi:manage': ['system_admin'],
    'audit:view': ['system_admin', 'security_admin'],
    'audit:export': ['system_admin', 'security_admin'],
    'search:use': ALL_INTERNAL.concat(['dealer']),
    'qa:ask': ALL_INTERNAL.concat(['dealer']),
    'qa:citation': ALL_INTERNAL.concat(['dealer']),
    'qa:feedback': ALL_INTERNAL.concat(['dealer'])
  };
  AW.PERM_ROLES = PERM_ROLES;

  /* ---------- 状态初始化 ---------- */
  AW.state = { personaKey: null, page: 'login', params: {} };
  AW.pageRenderers = {};
  AW.beforeRender = {};
  AW.afterRender = {};
  AW.actions = {};
  AW.changeActions = {};
  AW._deniedLogged = {};

  function freshUi() {
    return {
      docPanelCollapsed: false,
      tabs: { catalog: 'tree', approval: 'pending', permission: 'users', security: 'sensitive', system: 'feishu' },
      spaces: { selectedSpaceId: null, categoryId: 'all', q: '', status: 'all', tag: 'all', createOpen: false, createError: '' },
      catalog: { spaceId: 'sp-product', catId: null, modal: null, error: '' },
      approval: { activeId: null, actionError: '', viewId: null },
      permission: {
        orgId: 'all', userId: null, roleError: '', selectedDocId: 'd07',
        grantModal: false, grantError: '', grantForm: null,
        checkUserId: 'u-chen', checkDocId: 'd04', checkResult: null
      },
      security: { wordError: '', revokeId: null },
      search: { query: '', submitted: false, spaceId: 'all', type: 'all', tag: 'all', time: 'all', sort: 'relevance', results: [], facets: [], meta: null, hint: '' },
      qa: { pending: false, input: '', activeByUser: {} },
      dashboard: { range: '7', roleScope: 'all' },
      reports: { reportId: 'rep-access', range: '7', spaceId: 'all', subscribed: [], subscribeOpen: false },
      upload: { draft: null, errors: {}, scan: null, sourceId: null, mode: 'edit', fileName: '' },
      docDetail: { compare: null, versionFor: null },
      system: { logModule: 'all', logAction: 'all', logResult: 'all', logKeyword: '', logDetailId: null, newKeyOpen: false, keyError: '', newKeyCreated: null },
      workbench: {}
    };
  }
  AW.ui = freshUi();

  function initStore() {
    AW.store = {
      users: AW.clone(M.USERS),
      orgs: AW.clone(M.ORGS),
      spaces: AW.clone(M.SPACES),
      categories: AW.clone(M.CATEGORIES),
      tags: AW.clone(M.TAGS),
      templates: AW.clone(M.TEMPLATES),
      docs: AW.clone(M.DOCS),
      approvals: AW.clone(M.APPROVALS),
      flowTemplates: AW.clone(M.FLOW_TEMPLATES),
      sharePolicies: AW.clone(M.SHARE_POLICIES),
      shareLinks: AW.clone(M.SHARE_LINKS),
      sensitiveRules: AW.clone(M.SENSITIVE_RULES),
      sensitiveWords: AW.clone(M.SENSITIVE_WORDS),
      scanRecords: AW.clone(M.SCAN_RECORDS),
      securityEvents: AW.clone(M.SECURITY_EVENTS),
      auditLogs: AW.clone(M.AUDIT_LOGS),
      notifications: AW.clone(M.NOTIFICATIONS),
      integrations: AW.clone(M.INTEGRATIONS),
      syncLogs: AW.clone(M.SYNC_LOGS),
      sso: AW.clone(M.SSO_CONFIG),
      apiKeys: AW.clone(M.API_KEYS),
      favorites: {},
      subscriptions: {},
      searchHistory: {},
      exports: [],
      qaSessions: [],
      nextAuditId: 101,
      nextApprovalId: 1008,
      nextDocNum: 29
    };
  }
  AW.resetAll = function () {
    initStore();
    AW.ui = freshUi();
    AW.state = { personaKey: null, page: 'login', params: {} };
    AW._deniedLogged = {};
    AW._lastPage = null; AW._lastDocPage = null;
    if (location.hash !== '#/login') location.hash = '#/login'; else AW.render();
  };
  initStore();

  /* ---------- 身份与权限 ---------- */
  AW.currentPersona = function () { return PERSONAS.find(p => p.key === AW.state.personaKey) || null; };
  AW.currentUser = function () {
    const p = AW.currentPersona();
    if (!p) return null;
    return AW.store.users.find(u => u.id === p.userId) || null;
  };
  AW.getUser = function (id) { return AW.store.users.find(u => u.id === id); };
  AW.orgName = function (id) { const o = AW.store.orgs.find(x => x.id === id); return o ? o.name : id; };
  AW.roleNames = function (roles) { return (roles || []).map(r => ROLE_SHORT[r] || r).join(' + '); };
  AW.primaryRoleLabel = function (user) { return user ? AW.roleNames(user.roles) : ''; };
  AW.hasRole = function (role, user) { const u = user || AW.currentUser(); return !!u && u.roles.includes(role); };
  AW.can = function (perm, user) {
    const u = user || AW.currentUser();
    if (!u) return false;
    const allowed = PERM_ROLES[perm] || [];
    return u.roles.some(r => allowed.includes(r));
  };
  AW.canSeePage = function (pageId, user) {
    const u = user || AW.currentUser();
    if (!u) return pageId === 'login';
    const allowed = PAGE_ACCESS[pageId] || [];
    return u.roles.some(r => allowed.includes(r));
  };
  AW.isAdminRole = function (user) {
    return !!user && user.roles.some(r => ['knowledge_admin', 'approver', 'system_admin', 'security_admin'].includes(r));
  };

  /* ---------- 数据访问 ---------- */
  AW.getSpace = function (id) { return AW.store.spaces.find(s => s.id === id); };
  AW.getCategory = function (id) { return AW.store.categories.find(c => c.id === id); };
  AW.childCategories = function (spaceId, parentId) {
    return AW.store.categories.filter(c => c.spaceId === spaceId && (c.parentId || null) === (parentId || null));
  };
  AW.categoryPath = function (catId) {
    const out = [];
    let cur = AW.getCategory(catId), guard = 0;
    while (cur && guard++ < 10) { out.unshift(cur.name); cur = cur.parentId ? AW.getCategory(cur.parentId) : null; }
    return out;
  };
  AW.docPath = function (doc) {
    const sp = AW.getSpace(doc.spaceId);
    return [sp ? sp.name : '', AW.categoryPath(doc.categoryId).join(' / ')].filter(Boolean).join(' / ');
  };
  AW.getDoc = function (id) { return AW.store.docs.find(d => d.id === id); };

  AW.grantActive = function (g, user) {
    if (g.expireAt && g.expireAt < AW.TODAY) return false;
    if (g.type === 'all_internal') return user.domain === 'internal';
    if (g.type === 'all_dealer') return user.domain === 'dealer';
    if (g.type === 'user') return g.id === user.id;
    if (g.type === 'role') return user.roles.includes(g.id);
    if (g.type === 'org') return g.id === user.orgId;
    return false;
  };
  AW.grantMatches = function (doc, user) {
    return (doc.grants || []).some(g => AW.grantActive(g, user));
  };
  AW.grantSubjectLabel = function (g) {
    if (g.type === 'all_internal') return '全体内部员工';
    if (g.type === 'all_dealer') return '全体经销商';
    if (g.type === 'org') return '组织：' + AW.orgName(g.id);
    if (g.type === 'role') return '角色：' + (ROLE_SHORT[g.id] || g.id);
    if (g.type === 'user') { const u = AW.getUser(g.id); return '用户：' + (u ? u.name : g.id); }
    return g.type;
  };
  AW.visibleDoc = function (doc, user) {
    if (!doc || !user) return false;
    if (user.domain === 'dealer') {
      return doc.visibility === 'dealer' && doc.external === true && ['published', 'expired'].includes(doc.status);
    }
    const superAdmin = user.roles.some(r => ['system_admin', 'security_admin'].includes(r));
    if (superAdmin) return true;
    if (doc.visibility === 'confidential') {
      if (!AW.grantMatches(doc, user)) return false;
    } else if (doc.visibility === 'restricted') {
      if (!(AW.grantMatches(doc, user) || user.roles.includes('knowledge_admin'))) return false;
    }
    const admin = AW.isAdminRole(user);
    if (!admin) return ['published', 'expired'].includes(doc.status) || doc.ownerId === user.id;
    return true;
  };
  AW.visibleDocs = function (user) {
    const u = user || AW.currentUser();
    if (!u) return [];
    return AW.store.docs.filter(d => AW.visibleDoc(d, u));
  };
  AW.visibleSpaces = function (user) {
    const u = user || AW.currentUser();
    if (!u) return [];
    if (u.domain === 'dealer') {
      const ids = {};
      AW.visibleDocs(u).forEach(d => { ids[d.spaceId] = true; });
      return AW.store.spaces.filter(s => ids[s.id]);
    }
    return AW.store.spaces.slice();
  };
  AW.explainAccess = function (user, doc) {
    const reasons = [];
    let visible = true;
    if (user.domain === 'dealer') {
      if (doc.visibility !== 'dealer') { visible = false; reasons.push('身份域隔离（R1）：经销商域不可访问「' + (VIS_LABEL[doc.visibility] || doc.visibility) + '」文档'); }
      else if (!doc.external) { visible = false; reasons.push('未发布对外版本（externalPublished=false），经销商不可见'); }
      else if (!['published', 'expired'].includes(doc.status)) { visible = false; reasons.push('文档状态为「' + (STATUS_LABEL[doc.status] || doc.status) + '」，未对经销商发布'); }
      else reasons.push('命中：对外可见 + 已发布对外版（经销商可查看）');
      if (visible && doc.status === 'expired') reasons.push('提示：文档已过期，仍可见但展示过期提示');
      return { visible, reasons };
    }
    const superAdmin = user.roles.some(r => ['system_admin', 'security_admin'].includes(r));
    if (superAdmin) {
      reasons.push('角色权限：系统管理员 / 安全管理员可查看全部文档（机密下载/外发需审批）');
    } else if (doc.visibility === 'dealer') {
      reasons.push('密级「对外可见」：内部员工可访问');
    } else if (doc.visibility === 'internal') {
      reasons.push('密级「仅内部」：内部员工可访问');
    } else if (doc.visibility === 'restricted') {
      const g = (doc.grants || []).find(x => AW.grantActive(x, user));
      if (g) reasons.push('命中受限授权（R3）：' + AW.grantSubjectLabel(g) + ' → ' + g.level);
      else if (user.roles.includes('knowledge_admin')) reasons.push('角色权限：知识管理员可查看受限文档（治理需要）');
      else { visible = false; reasons.push('密级「指定范围」：未命中该用户的组织 / 角色 / 用户授权'); }
    } else if (doc.visibility === 'confidential') {
      const g = (doc.grants || []).find(x => AW.grantActive(x, user));
      if (g) reasons.push('命中机密授权：' + AW.grantSubjectLabel(g) + ' → ' + g.level);
      else { visible = false; reasons.push('密级「机密」：未被点名授权（仅指定人员与安全管理员可见）'); }
    }
    if (visible) {
      const admin = AW.isAdminRole(user);
      if (!admin && !['published', 'expired'].includes(doc.status) && doc.ownerId !== user.id) {
        visible = false;
        reasons.push('文档状态为「' + (STATUS_LABEL[doc.status] || doc.status) + '」，仅本人与管理员可见');
      } else if (!['published', 'expired'].includes(doc.status)) {
        reasons.push('文档状态为「' + (STATUS_LABEL[doc.status] || doc.status) + '」（管理员或本人可见）');
      }
    }
    return { visible, reasons };
  };

  /* ---------- 徽标 / 小组件 ---------- */
  AW.statusBadge = function (doc) {
    const map = { published: 'green', expired: 'red', pending: 'amber', draft: 'gray', rejected: 'red', archived: 'gray' };
    return '<span class="badge badge-' + (map[doc.status] || 'gray') + '" data-status="' + doc.status + '">' + AW.esc(STATUS_LABEL[doc.status] || doc.status) + '</span>';
  };
  AW.visBadge = function (doc) {
    const map = { dealer: 'blue', internal: 'gray', restricted: 'purple', confidential: 'red' };
    let label = VIS_LABEL[doc.visibility] || doc.visibility;
    if (doc.visibility === 'dealer') label += doc.external ? ' · 对外版' : ' · 未发布对外版';
    return '<span class="badge badge-' + (map[doc.visibility] || 'gray') + '" data-visibility="' + doc.visibility + '">' + AW.esc(label) + '</span>';
  };
  AW.typeBadge = function (type) {
    return '<span class="tag">' + AW.esc(type) + '</span>';
  };
  AW.expiryBadge = function (doc) {
    if (doc.status === 'expired') return '<span class="badge badge-red">已过期 ' + AW.esc(doc.expireAt || '') + '</span>';
    const d = AW.daysUntil(doc.expireAt);
    if (d != null && d >= 0 && d <= 30 && doc.status === 'published') return '<span class="badge badge-amber">' + AW.esc(doc.expireAt) + ' 到期（剩 ' + d + ' 天）</span>';
    return '';
  };
  AW.empty = function (icon, title, desc, actionsHtml) {
    return '<div class="empty" data-testid="empty"><div class="empty-icon">' + (icon || '🗂️') + '</div><div class="empty-title">' + AW.esc(title) + '</div><div class="empty-desc">' + (desc || '') + '</div>' + (actionsHtml || '') + '</div>';
  };
  AW.pageHead = function (title, desc, actionsHtml) {
    return '<div class="page-head"><div><h1 class="page-title">' + AW.esc(title) + '</h1><p class="page-desc">' + (desc || '') + '</p></div>' + (actionsHtml ? '<div class="page-actions">' + actionsHtml + '</div>' : '') + '</div>';
  };
  AW.avatar = function (user, cls) {
    if (!user) return '<span class="avatar ' + (cls || '') + '" style="background:#94a3b8">?</span>';
    return '<span class="avatar ' + (cls || '') + '" style="background:' + (user.color || '#64748b') + '">' + AW.esc(user.name.slice(0, 1)) + '</span>';
  };
  AW.tabBar = function (pageId, tabs) {
    const cur = AW.ui.tabs[pageId];
    return '<div class="tabs" role="tablist">' + tabs.map(t => '<button class="tab' + (cur === t.id ? ' active' : '') + '" data-action="set-tab" data-page="' + pageId + '" data-tab="' + t.id + '" data-testid="tab-' + pageId + '-' + t.id + '" role="tab">' + AW.esc(t.label) + (t.count != null ? ' <span class="tab-count">' + t.count + '</span>' : '') + '</button>').join('') + '</div>';
  };
  AW.options = function (items, selected) {
    return items.map(it => '<option value="' + AW.esc(it.value) + '"' + (String(it.value) === String(selected) ? ' selected' : '') + '>' + AW.esc(it.label) + '</option>').join('');
  };

  /* ---------- Toast / Modal / Confirm ---------- */
  AW.toast = function (msg, type, ms) {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.setAttribute('data-testid', 'toast');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, ms || 3400);
  };
  AW.openModal = function (opts) {
    const root = document.getElementById('modalRoot');
    const size = opts.size ? ' modal-' + opts.size : '';
    root.innerHTML = '<div class="modal-backdrop" data-modal-backdrop="1">' +
      '<div class="modal' + size + '" role="dialog" aria-modal="true" data-testid="' + (opts.testid || 'modal') + '">' +
      '<div class="modal-head"><div><h3 class="modal-title">' + AW.esc(opts.title || '') + '</h3>' + (opts.sub ? '<div class="modal-sub">' + AW.esc(opts.sub) + '</div>' : '') + '</div><button class="modal-close" data-action="modal-close" aria-label="关闭" data-testid="modal-close">×</button></div>' +
      '<div class="modal-body">' + (opts.body || '') + '</div>' +
      (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') +
      '</div></div>';
    const body = root.querySelector('.modal-body');
    if (body) body.querySelectorAll('[data-bind]').forEach(el => {
      el.addEventListener('input', () => AW.bindValue(el.dataset.bind, el.value));
      el.addEventListener('change', () => AW.bindValue(el.dataset.bind, el.value));
    });
  };
  AW.closeModal = function () { const root = document.getElementById('modalRoot'); if (root) root.innerHTML = ''; };
  AW.confirm = function (opts) {
    AW._confirmCb = opts.onOk;
    AW.openModal({
      title: opts.title || '请确认',
      body: '<p style="margin:0;font-size:13px;line-height:1.7;color:#334155">' + AW.esc(opts.message || '') + '</p>',
      footer: '<button class="btn" data-action="modal-close" data-testid="confirm-cancel">取消</button><button class="btn ' + (opts.okClass || 'btn-primary') + '" data-action="confirm-ok" data-testid="confirm-ok">' + AW.esc(opts.okText || '确认') + '</button>',
      size: 'sm', testid: 'confirm-modal'
    });
  };
  AW.actions['modal-close'] = function () { AW.closeModal(); };
  AW.actions['confirm-ok'] = function () { const cb = AW._confirmCb; AW._confirmCb = null; AW.closeModal(); if (cb) cb(); };

  /* ---------- 审计 ---------- */
  AW.audit = function (module, action, object, result, detail) {
    const u = AW.currentUser();
    AW.store.auditLogs.unshift({
      id: 'au-' + (AW.store.nextAuditId++),
      time: AW.nowStamp(),
      actor: u ? u.name : '系统',
      role: u ? AW.roleNames(u.roles) : '系统',
      module: module, action: action, object: object, result: result || '成功', detail: detail || '',
      ip: u ? '10.8.1.' + (20 + u.name.length) : '127.0.0.1'
    });
  };
  AW.logDenied = function (page) {
    const key = (AW.state.personaKey || 'anon') + ':' + page;
    if (AW._deniedLogged[key]) return;
    AW._deniedLogged[key] = true;
    const u = AW.currentUser();
    if (!u) return;
    AW.audit('权限', '越权访问拦截', '页面：' + page, '拦截', (u.domain === 'dealer' ? '经销商域' : '内部域') + '访问受限页面 #/' + page + ' 被拒绝');
    AW.store.securityEvents.unshift({
      id: 'se-' + AW.uid('x'), time: AW.nowStamp(), type: '越权访问拦截',
      actor: u.name + '（' + u.orgName + '）', target: '页面 #/' + page,
      detail: '当前视角无权访问该页面，已拦截并返回 403 无权限态', result: '已拦截'
    });
  };

  /* ---------- 路由与渲染 ---------- */
  AW.parseHash = function () {
    let h = (location.hash || '').replace(/^#\/?/, '');
    if (!h) return { page: 'login', params: {} };
    const [pagePart, queryPart] = h.split('?');
    const page = pagePart || 'login';
    const params = {};
    (queryPart || '').split('&').filter(Boolean).forEach(kv => {
      const [k, v] = kv.split('=');
      params[decodeURIComponent(k || '')] = decodeURIComponent(v || '');
    });
    return { page: page, params: params };
  };
  AW.go = function (page, params) {
    let hash = '#/' + page;
    if (params && Object.keys(params).length) {
      hash += '?' + Object.keys(params).filter(k => params[k] != null && params[k] !== '').map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&');
    }
    if (location.hash === hash) { AW.handleRoute(); } else { location.hash = hash; }
  };
  AW.handleRoute = function () {
    const parsed = AW.parseHash();
    if (!AW.state.personaKey && parsed.page !== 'login') {
      AW.state.personaKey = 'zhou';
      AW.toast('已以演示身份「周敏 · 知识管理员/审批人」进入（可在右上角切换视角）', 'info');
    }
    AW.state.page = parsed.page;
    AW.state.params = parsed.params;
    AW.render();
  };

  AW.renderTopbar = function () {
    const el = document.getElementById('topbar');
    if (!el) return;
    const user = AW.currentUser();
    const persona = AW.currentPersona();
    const notifCount = AW.store.notifications.length;
    const personaOptions = '<option value="">选择演示身份…</option>' + PERSONAS.map(p => {
      const u = AW.store.users.find(x => x.id === p.userId);
      return '<option value="' + p.key + '"' + (AW.state.personaKey === p.key ? ' selected' : '') + '>' + AW.esc(p.label) + '</option>';
    }).join('');
    el.innerHTML =
      '<div class="brand" data-action="go-login" title="回到登录页"><div class="brand-mark">知</div><div><div class="brand-name">知源 · 企业知识库</div><div class="brand-sub">KnowledgeHub · 演示原型</div></div></div>' +
      '<div class="global-search"><input id="globalSearchInput" type="text" placeholder="搜索知识库文档（回车检索）" value="' + AW.esc(AW.ui.search.query || '') + '" aria-label="全局检索" data-testid="global-search-input"><button data-action="global-search-btn" data-testid="global-search-btn">搜索</button></div>' +
      '<div class="topbar-right">' +
      '<div class="persona-select-wrap">' + (user ? AW.avatar(user) : '<span class="avatar" style="background:#94a3b8">?</span>') + '<select class="persona-select" id="personaSelect" data-change-action="persona-switch" aria-label="切换角色视角" data-testid="persona-switch">' + personaOptions + '</select></div>' +
      '<button class="icon-btn" data-action="open-notifs" title="通知" data-testid="notif-btn">🔔' + (notifCount ? '<span class="dot-badge">' + notifCount + '</span>' : '') + '</button>' +
      (user ? '<div class="topbar-user">' + AW.avatar(user) + '<div><div class="tu-name">' + AW.esc(user.name) + ' <span class="badge badge-' + (user.domain === 'dealer' ? 'green' : 'blue') + '">' + AW.esc(user.domain === 'dealer' ? '经销商' : '内部') + '</span></div><div class="tu-org">' + AW.esc(user.orgName) + ' · ' + AW.esc(AW.roleNames(user.roles)) + '</div></div></div>' : '') +
      '</div>';
  };

  AW.renderSidebar = function () {
    const el = document.getElementById('sidebar');
    if (!el) return;
    const user = AW.currentUser();
    const pendingCount = AW.store.approvals.filter(a => a.status === 'pending').length;
    let navHtml = '';
    NAV_GROUPS.forEach(g => {
      const items = g.items.filter(it => !user || AW.canSeePage(it.id));
      if (!items.length) return;
      navHtml += '<div class="nav-group"><div class="nav-group-title">' + AW.esc(g.title) + '</div>' + items.map(it => {
        const active = AW.state.page === it.id ? ' active' : '';
        const badge = it.id === 'approval' && user && AW.can('approval:view') && pendingCount ? '<span class="nav-badge">' + pendingCount + '</span>' : '';
        return '<a class="nav-item' + active + '" href="#/' + it.id + '" data-nav="' + it.id + '" data-testid="nav-' + it.id + '"><span class="nav-ico">' + it.icon + '</span><span class="nav-label">' + AW.esc(it.label) + '</span>' + badge + '</a>';
      }).join('') + '</div>';
    });
    const foot = user
      ? '<div class="sidebar-foot"><div class="sf-user">' + AW.avatar(user) + '<div><div class="sf-name">' + AW.esc(user.name) + '</div><div class="sf-role">' + AW.esc(personaScopeText(user)) + '</div></div></div><div class="sf-actions"><button class="sf-btn" data-action="go-workbench" data-testid="side-workbench">工作台</button><button class="sf-btn" data-action="reset-demo" data-testid="reset-demo">重置演示数据</button></div></div>'
      : '<div class="sidebar-foot"><div class="side-note">演示原型：选择身份后左侧导航按角色展示；直接点击任意页面将以默认演示身份「周敏」进入。</div><div class="sf-actions"><button class="sf-btn" data-action="reset-demo" data-testid="reset-demo">重置演示数据</button></div></div>';
    el.innerHTML = navHtml + foot;
  };
  function personaScopeText(user) {
    if (user.domain === 'dealer') return '经销商视角 · 仅对外资料';
    if (user.roles.includes('system_admin')) return '系统/安全管理员 · 全部权限';
    if (user.roles.includes('knowledge_admin')) return '知识管理员 · 内容与治理';
    return '内部员工 · 内部 + 对外资料';
  }

  AW.renderPageDoc = function (page) {
    const panel = document.getElementById('pageDocPanel');
    if (!panel) return;
    const doc = window.PAGE_DOCS[page];
    const user = AW.currentUser();
    const collapsed = AW.ui.docPanelCollapsed;
    panel.classList.toggle('collapsed', !!collapsed);
    panel.dataset.docFor = page;
    document.body.dataset.activePage = page;
    if (!doc) {
      panel.innerHTML = '<div class="dp-head"><div class="dp-title">页面文档</div></div><div class="dp-body"><p class="dp-text">未找到该页面的页面文档。</p></div>';
      return;
    }
    const access = PAGE_ACCESS[page] || [];
    const accessChips = ROLE_ORDER.map(r => {
      const allowed = access.includes(r);
      const isCurrent = user && (r === 'ai_agent' ? false : user.roles.includes(r));
      return '<span class="role-chip ' + (allowed ? 'on' : '') + (isCurrent && allowed ? ' current' : '') + '" title="' + AW.esc(ROLE_SHORT[r]) + (allowed ? '：可访问' : '：不可访问') + '">' + AW.esc(ROLE_SHORT[r]) + (allowed ? ' ✓' : ' —') + '</span>';
    }).join('');
    const ctxHtml = AW.docContext && AW.docContext[page] ? AW.docContext[page]() : '';
    let permHtml = '<div class="dp-scope"><b>数据范围：</b>' + AW.esc(doc.permissions.dataScope) + '</div>' +
      '<div class="dp-scope"><b>页面可见角色：</b><div class="role-chips" style="margin-top:4px">' + accessChips + '</div></div>';
    (doc.permissions.points || []).forEach(p => {
      const chips = (p.roles || []).map(r => '<span class="role-chip ' + (access.includes(r) ? 'on' : '') + '">' + AW.esc(ROLE_SHORT[r] || r) + '</span>').join('');
      permHtml += '<div class="dp-perm"><div class="dp-perm-row"><div class="dp-perm-top"><span class="dp-perm-code">' + AW.esc(p.code) + '</span><span class="dp-perm-name">' + AW.esc(p.name) + '</span></div><div class="dp-perm-desc">' + AW.esc(p.desc) + '</div><div class="role-chips">' + chips + '</div></div></div>';
    });
    const bodyHtml =
      '<div class="dp-section"><h4><span class="dp-n">01</span> 页面定位</h4><p class="dp-text" data-pd="positioning">' + AW.esc(doc.positioning) + '</p></div>' +
      '<div class="dp-section"><h4><span class="dp-n">02</span> 功能说明</h4><ul class="dp-list" data-pd="features">' + (doc.features || []).map(f => '<li>' + AW.esc(f) + '</li>').join('') + '</ul></div>' +
      '<div class="dp-section"><h4><span class="dp-n">03</span> 字段与交互规则</h4><table class="dp-table" data-pd="fields"><thead><tr><th style="width:30%">字段 / 元素</th><th>规则说明</th></tr></thead><tbody>' +
      (doc.fields || []).map(f => '<tr><td><span class="dp-field-name">' + AW.esc(f.name) + '</span><span class="dp-ctl">' + AW.esc(f.control) + '</span></td><td>' + AW.esc(f.rule) + '</td></tr>').join('') +
      '</tbody></table>' + ((doc.interactions || []).length ? '<ul class="dp-int-list" data-pd="interactions">' + doc.interactions.map(i => '<li>' + AW.esc(i) + '</li>').join('') + '</ul>' : '') + '</div>' +
      '<div class="dp-section"><h4><span class="dp-n">04</span> 权限点</h4>' + permHtml + '</div>' +
      '<div class="dp-section"><h4><span class="dp-n">05</span> 异常与空态</h4><div data-pd="exceptions">' + (doc.exceptions || []).map(e => '<div class="dp-ex"><b>' + AW.esc(e.title) + '</b><span>' + AW.esc(e.desc) + '</span></div>').join('') + '</div></div>' +
      '<div class="dp-footer">◈ 本页面文档与当前页面一一对应（路由 #/' + AW.esc(page) + '），切换页面时自动联动更新。</div>';

    panel.innerHTML =
      '<div class="dp-collapsed-bar" data-action="toggle-doc-panel" title="展开页面文档">页面文档 · ' + AW.esc(doc.name) + '</div>' +
      '<div class="dp-head">' +
      '<div class="dp-head-top"><span class="dp-kicker">📘 页面文档 · 当前页自动定位</span><button class="dp-collapse" data-action="toggle-doc-panel" data-testid="doc-panel-toggle" title="折叠 / 展开页面文档">' + (collapsed ? '‹' : '›') + '</button></div>' +
      '<div class="dp-title" data-testid="doc-panel-title">' + AW.esc(doc.name) + '</div>' +
      '<div class="dp-meta"><span class="dp-chip route">' + AW.esc(doc.route) + '</span><span class="dp-chip">分组：' + AW.esc(doc.group) + '</span><span class="dp-chip">文档 ' + AW.esc(doc.version) + '</span></div>' +
      (ctxHtml ? '<div class="dp-ctx" data-testid="doc-panel-context">' + AW.esc(ctxHtml) + '</div>' : '') +
      '</div>' +
      '<div class="dp-body" data-testid="doc-panel-body">' + bodyHtml + '</div>';

    panel.scrollTop = 0;
    if (AW._lastDocPage !== page) {
      panel.classList.remove('is-refreshing');
      void panel.offsetWidth;
      panel.classList.add('is-refreshing');
      AW._lastDocPage = page;
    }
  };

  AW.requestedAsk = null;
  AW.docContext = {
    'doc-detail': function () {
      const id = AW.state.params.id;
      const doc = id ? AW.getDoc(id) : null;
      const user = AW.currentUser();
      if (!doc) return '';
      if (user && !AW.visibleDoc(doc, user)) return '当前请求文档：无权限或不存在（不展示标题）';
      return '当前文档：' + doc.title + '（' + doc.version + ' · ' + (STATUS_LABEL[doc.status] || doc.status) + '）';
    },
    qa: function () {
      const user = AW.currentUser();
      if (!user) return '';
      const sid = AW.ui.qa.activeByUser[user.id];
      const s = AW.store.qaSessions.find(x => x.id === sid && x.userId === user.id);
      if (!s) return '当前会话：未开始（显示推荐问题与欢迎页）';
      return '当前会话：' + (s.title || '新对话') + '（' + s.messages.length + ' 条消息）';
    },
    search: function () {
      if (!AW.ui.search.query) return '';
      if (!AW.ui.search.submitted) return '';
      const n = AW.ui.search.results ? AW.ui.search.results.length : 0;
      return '当前检索词：「' + AW.ui.search.query + '」 · 命中 ' + n + ' 条（按当前视角权限过滤）';
    },
    permission: function () {
      if (!AW.canSeePage('permission')) return '';
      const id = AW.ui.permission.selectedDocId;
      const doc = AW.getDoc(id);
      return doc ? '当前配置资源：' + doc.title + '（' + (VIS_LABEL[doc.visibility] || '') + '）' : '';
    },
    dashboard: function () {
      if (!AW.canSeePage('dashboard')) return '';
      const r = AW.ui.dashboard.range;
      const sc = AW.ui.dashboard.roleScope === 'all' ? '全部' : AW.ui.dashboard.roleScope === 'internal' ? '内部员工' : '经销商';
      return '当前筛选：近 ' + r + ' 天 · 角色域：' + sc;
    },
    reports: function () {
      if (!AW.canSeePage('reports')) return '';
      const rep = (M.REPORTS || []).find(x => x.id === AW.ui.reports.reportId);
      return rep ? '当前报表：' + rep.name + ' · 近 ' + AW.ui.reports.range + ' 天' : '';
    },
    approval: function () {
      if (!AW.canSeePage('approval')) return '';
      const tab = AW.ui.tabs.approval;
      const map = { pending: '待我审批', processed: '我已处理', mine: '我发起的', config: '审批流程配置' };
      return '当前 Tab：' + (map[tab] || tab);
    },
    system: function () {
      if (!AW.canSeePage('system')) return '';
      const tab = AW.ui.tabs.system;
      const map = { feishu: '飞书与中台对接', sso: 'SSO 配置', api: '开放 API', audit: '操作日志' };
      return '当前 Tab：' + (map[tab] || tab);
    },
    catalog: function () {
      if (!AW.canSeePage('catalog')) return '';
      const tab = AW.ui.tabs.catalog;
      const map = { tree: '目录分类', tags: '标签管理', templates: '文档模板' };
      return '当前 Tab：' + (map[tab] || tab);
    },
    security: function () {
      if (!AW.canSeePage('security')) return '';
      const tab = AW.ui.tabs.security;
      const map = { sensitive: '敏感内容管控', share: '分享管控', events: '安全事件' };
      return '当前 Tab：' + (map[tab] || tab);
    },
    'doc-upload': function () {
      const d = AW.ui.upload.draft;
      return d && d.title ? '当前编辑：「' + d.title + '」' : '';
    }
  };

  AW.forbiddenHTML = function (page) {
    const user = AW.currentUser();
    const doc = window.PAGE_DOCS[page];
    const name = doc ? doc.name : page;
    return '<div class="forbidden" data-testid="forbidden" data-forbidden-page="' + AW.esc(page) + '">' +
      '<div class="lock">🔒</div><h2>无权限访问该页面</h2>' +
      '<p>当前视角「' + AW.esc(user ? user.name + ' · ' + AW.roleNames(user.roles) : '未登录') + '」无权访问「' + AW.esc(name) + '」。该页面仅对特定内部管理角色开放；如需访问请联系系统管理员，或切换角色视角。</p>' +
      '<div class="inline-actions" style="justify-content:center"><button class="btn btn-primary" data-action="go-workbench" data-testid="forbidden-back">返回工作台</button><button class="btn" data-action="switch-persona-wang" data-testid="forbidden-switch">切换为管理员视角</button></div>' +
      '<p class="small" style="margin-top:14px">已记录越权访问拦截事件（操作日志 · 模块：权限）</p></div>';
  };
  AW.notFoundHTML = function (page) {
    return '<div class="forbidden"><div class="lock">🧭</div><h2>页面不存在</h2><p>未找到路由 #/' + AW.esc(page) + '，请从左侧导航重新选择页面。</p><div class="inline-actions" style="justify-content:center"><button class="btn btn-primary" data-action="go-workbench">返回工作台</button></div></div>';
  };

  AW.render = function () {
    const page = AW.state.page;
    const user = AW.currentUser();
    if (AW.beforeRender[page]) { try { AW.beforeRender[page](AW.state.params); } catch (e) { console.error('[beforeRender]', page, e); } }
    AW.renderTopbar();
    AW.renderSidebar();
    const container = document.getElementById('pageContent');
    if (!container) return;
    if (user && !AW.canSeePage(page)) {
      container.innerHTML = AW.forbiddenHTML(page);
      AW.logDenied(page);
    } else if (!user && page !== 'login') {
      container.innerHTML = AW.forbiddenHTML(page);
    } else {
      const fn = AW.pageRenderers[page];
      if (fn) {
        try { container.innerHTML = fn(AW.state.params); }
        catch (e) { console.error('[render]', page, e); container.innerHTML = '<div class="card"><div class="card-body"><h3>页面渲染出错</h3><pre class="mono">' + AW.esc(e && e.message ? e.message : String(e)) + '</pre><button class="btn btn-primary" data-action="go-workbench">返回工作台</button></div></div>'; }
      } else {
        container.innerHTML = AW.notFoundHTML(page);
      }
      container.querySelectorAll('[data-bind]').forEach(el => {
        const handler = () => AW.bindValue(el.dataset.bind, el.value);
        el.addEventListener('input', handler);
        el.addEventListener('change', handler);
      });
      if (AW.afterRender[page]) { try { AW.afterRender[page](AW.state.params); } catch (e) { console.error('[afterRender]', page, e); } }
    }
    AW.renderPageDoc(page);
    document.body.dataset.activePage = page;
    if (AW._lastPage !== page) {
      container.scrollTop = 0;
      AW._lastPage = page;
    }
  };

  /* ---------- Actions 基础 ---------- */
  AW.actions['go-login'] = function () { AW.go('login'); };
  AW.actions['go-workbench'] = function () { AW.go('workbench'); };
  AW.actions['toggle-doc-panel'] = function () { AW.ui.docPanelCollapsed = !AW.ui.docPanelCollapsed; AW.render(); };
  AW.actions['set-tab'] = function (el) {
    const page = el.dataset.page, tab = el.dataset.tab;
    AW.ui.tabs[page] = tab;
    AW.render();
  };
  AW.actions['reset-demo'] = function () {
    AW.confirm({ title: '重置演示数据', message: '将恢复全部模拟数据（文档、审批、授权、分享、日志等）并回到登录页，本次演示中的操作将丢失。', okText: '确认重置', okClass: 'btn-danger', onOk: function () { AW.resetAll(); AW.toast('演示数据已重置', 'success'); } });
  };
  AW.actions['switch-persona-wang'] = function () { AW.setPersona('wang'); };
  AW.actions['stat-route'] = function (el) { AW.go(el.dataset.page || 'workbench', el.dataset.id ? { id: el.dataset.id } : null); };
  AW.changeActions['persona-switch'] = function (el) { AW.setPersona(el.value); };
  AW.setPersona = function (key) {
    if (!key) return;
    const p = PERSONAS.find(x => x.key === key);
    if (!p) return;
    AW.state.personaKey = key;
    // 重置与视角相关的临时状态，保留已产生的业务数据
    AW.ui.search.submitted = false; AW.ui.search.results = []; AW.ui.search.meta = null;
    AW.ui.spaces.categoryId = 'all'; AW.ui.spaces.q = ''; AW.ui.spaces.status = 'all'; AW.ui.spaces.tag = 'all';
    AW.ui.upload.draft = null; AW.ui.upload.scan = null; AW.ui.upload.errors = {};
    AW.ui.permission.userId = null; AW.ui.permission.grantModal = false; AW.ui.permission.checkResult = null;
    AW.ui.docDetail.compare = null;
    AW.ui.dashboard.range = '7'; AW.ui.dashboard.roleScope = 'all';
    AW.ui.reports.reportId = 'rep-access';
    AW._deniedLogged = {};
    const u = AW.currentUser();
    AW.toast('已切换视角：' + p.label + '（' + personaScopeText(u) + '）', 'info');
    if (AW.state.page === 'login') AW.go('workbench'); else AW.render();
  };

  /* ---------- 全局搜索 ---------- */
  AW.submitGlobalSearch = function (raw) {
    const q = (raw || '').trim();
    if (!q) { AW.toast('请输入检索关键词', 'warn'); return; }
    AW.ui.search.query = q;
    AW.ui.search.submitted = false;
    AW.ui.search.spaceId = 'all'; AW.ui.search.type = 'all'; AW.ui.search.tag = 'all'; AW.ui.search.time = 'all'; AW.ui.search.sort = 'relevance';
    AW.go('search');
  };
  AW.actions['global-search-btn'] = function () { AW.submitGlobalSearch(AW.val('globalSearchInput')); };

  /* ---------- 全文检索 ---------- */
  AW.visibleSearchableDocs = function (user) {
    return AW.visibleDocs(user).filter(d => ['published', 'expired'].includes(d.status));
  };
  AW.highlight = function (text, tokens) {
    let html = AW.esc(text || '');
    tokens.forEach(tk => {
      if (!tk) return;
      const re = new RegExp('(' + AW.escapeRegExp(AW.esc(tk)) + ')', 'gi');
      html = html.replace(re, '<mark>$1</mark>');
    });
    return html;
  };
  AW.makeSnippet = function (doc, tokens) {
    const parts = [{ text: doc.summary || '', src: '摘要' }].concat(doc.body.map(b => ({ text: b.p, src: b.h })));
    let chosen = parts[0];
    for (const tk of tokens) {
      const found = parts.find(p => (p.text || '').toLowerCase().includes(tk));
      if (found) { chosen = found; break; }
    }
    let text = chosen.text || doc.summary || '';
    const firstTk = tokens.find(tk => text.toLowerCase().includes(tk));
    if (firstTk && text.length > 150) {
      const idx = text.toLowerCase().indexOf(firstTk);
      const start = Math.max(0, idx - 48);
      const end = Math.min(text.length, start + 150);
      text = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    } else if (text.length > 150) {
      text = text.slice(0, 150) + '…';
    }
    return { text: text, source: chosen.src };
  };
  AW.runSearch = function (opts) {
    const f = AW.ui.search;
    const user = AW.currentUser();
    const q = (f.query || '').trim();
    f.hint = '';
    if (!q) { f.submitted = false; f.results = []; f.meta = null; f.facets = []; return; }
    f.submitted = true;
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    const all = AW.visibleSearchableDocs(user);
    const baseFiltered = all.filter(doc => {
      if (f.type !== 'all' && doc.type !== f.type) return false;
      if (f.tag !== 'all' && !(doc.tags || []).includes(f.tag)) return false;
      if (f.time !== 'all') { const days = f.time === '7' ? 7 : f.time === '30' ? 30 : 90; if (AW.daysAgo(doc.updatedAt) > days) return false; }
      const title = doc.title.toLowerCase(), summary = (doc.summary || '').toLowerCase();
      const tags = (doc.tags || []).join(' ').toLowerCase();
      const bodyText = doc.body.map(b => (b.h + ' ' + b.p)).join(' ').toLowerCase();
      const spaceName = (AW.getSpace(doc.spaceId) || {}).name || '';
      return tokens.every(tk => title.includes(tk) || summary.includes(tk) || tags.includes(tk) || bodyText.includes(tk) || spaceName.toLowerCase().includes(tk));
    });
    // facets by space
    const facetMap = {};
    baseFiltered.forEach(d => { facetMap[d.spaceId] = (facetMap[d.spaceId] || 0) + 1; });
    f.facets = Object.keys(facetMap).map(spaceId => ({ spaceId: spaceId, name: (AW.getSpace(spaceId) || {}).name || spaceId, count: facetMap[spaceId] }));
    const filtered = baseFiltered.filter(d => f.spaceId === 'all' || d.spaceId === f.spaceId);
    const scored = filtered.map(doc => {
      const title = doc.title.toLowerCase(), summary = (doc.summary || '').toLowerCase();
      const tags = (doc.tags || []).join(' ').toLowerCase();
      const bodyText = doc.body.map(b => (b.h + ' ' + b.p)).join(' ').toLowerCase();
      let score = 0;
      tokens.forEach(tk => {
        if (title.includes(tk)) score += 6;
        if (tags.includes(tk)) score += 4;
        if (summary.includes(tk)) score += 3;
        if (bodyText.includes(tk)) score += 1;
      });
      if (doc.status === 'expired') score -= 1;
      return { doc: doc, score: score, snippet: AW.makeSnippet(doc, tokens) };
    });
    if (f.sort === 'latest') scored.sort((a, b) => b.doc.updatedAt.localeCompare(a.doc.updatedAt));
    else if (f.sort === 'hot') scored.sort((a, b) => b.doc.views - a.doc.views);
    else scored.sort((a, b) => (b.score - a.score) || (b.doc.views - a.doc.views) || (b.doc.updatedAt.localeCompare(a.doc.updatedAt)));
    f.results = scored;
    const cost = Math.max(18, Math.round(24 + q.length * 4 + scored.length * 1.5 + (f.type !== 'all' ? 6 : 0) + (f.tag !== 'all' ? 5 : 0)));
    f.meta = { count: scored.length, totalMatched: baseFiltered.length, costMs: cost, tokens: tokens };
    if (scored.length === 0) {
      if (user && user.domain === 'dealer' && /提成|薪酬|工资|底价|折扣|路线图|内部|差旅|报销|客诉|投诉|线索|SOP|sop/.test(q)) {
        f.hint = '当前为经销商视角，仅检索对外版资料；内部资料不在检索范围内。如需相关内容请联系渠道运营经理。';
      } else if (AW.ui.search.spaceId !== 'all' || AW.ui.search.type !== 'all' || AW.ui.search.tag !== 'all' || AW.ui.search.time !== 'all') {
        f.hint = '当前筛选条件下无结果，可尝试清除筛选。';
      } else if (AW.ui.search.spaceId === 'all' && !opts) {
        f.hint = '';
      }
    }
    if (!opts || !opts.skipHistory) {
      if (user) {
        const arr = AW.store.searchHistory[user.id] || [];
        AW.store.searchHistory[user.id] = [q].concat(arr.filter(x => x !== q)).slice(0, 6);
      }
    }
    AW.audit('检索', '提交检索', '关键词：' + q, '成功', '结果 ' + scored.length + ' 条，耗时 ' + cost + 'ms（演示）');
  };
  AW.actions['search-run'] = function () {
    AW.ui.search.query = AW.val('searchInput') || AW.ui.search.query;
    AW.runSearch();
    AW.render();
  };
  AW.actions['search-hot'] = function (el) {
    AW.ui.search.query = el.dataset.q || '';
    AW.ui.search.spaceId = 'all'; AW.ui.search.type = 'all'; AW.ui.search.tag = 'all'; AW.ui.search.time = 'all'; AW.ui.search.sort = 'relevance';
    AW.runSearch();
    AW.render();
  };
  AW.actions['search-clear-filters'] = function () {
    AW.ui.search.spaceId = 'all'; AW.ui.search.type = 'all'; AW.ui.search.tag = 'all'; AW.ui.search.time = 'all'; AW.ui.search.sort = 'relevance';
    AW.runSearch();
    AW.render();
  };
  AW.actions['search-ask-ai'] = function () {
    const q = AW.ui.search.query || '';
    if (q) AW.requestedAsk = q;
    AW.go('qa');
  };
  AW.changeActions['search-filter'] = function (el) {
    AW.ui.search[el.dataset.filter] = el.value;
    AW.runSearch();
    AW.render();
  };
  AW.actions['search-space-facet'] = function (el) {
    AW.ui.search.spaceId = el.dataset.space || 'all';
    AW.runSearch();
    AW.render();
  };
  AW.actions['doc-favorite'] = function (el) {
    const doc = AW.getDoc(el.dataset.id);
    const user = AW.currentUser();
    if (!doc || !user) return;
    const arr = AW.store.favorites[user.id] || (AW.store.favorites[user.id] = []);
    const idx = arr.indexOf(doc.id);
    if (idx >= 0) { arr.splice(idx, 1); doc.favorites = Math.max(0, (doc.favorites || 1) - 1); AW.toast('已取消收藏', 'info'); }
    else { arr.push(doc.id); doc.favorites = (doc.favorites || 0) + 1; AW.toast('已收藏「' + doc.title + '」', 'success'); }
    AW.render();
  };

  /* ---------- 文档状态辅助 ---------- */
  AW.isFavorite = function (docId) {
    const u = AW.currentUser();
    return !!(u && (AW.store.favorites[u.id] || []).includes(docId));
  };

  /* ---------- 敏感内容扫描 ---------- */
  AW.scanContent = function (title, summary, body) {
    const text = [title || '', summary || '', body || ''].join('\n');
    const hits = [];
    AW.store.sensitiveRules.forEach(rule => {
      if (!rule.enabled) return;
      if (rule.type === '正则' && rule.pattern) {
        let re;
        try { re = new RegExp(rule.pattern, 'g'); } catch (e) { return; }
        const m = text.match(re);
        if (m && m.length) hits.push({ ruleId: rule.id, ruleName: rule.name, action: rule.action, word: m[0], count: m.length, snippet: '匹配到 ' + m.length + ' 处符合规则的内容' });
      } else if (rule.type === '词库') {
        (rule.words || []).forEach(w => {
          if (w && text.includes(w)) hits.push({ ruleId: rule.id, ruleName: rule.name, action: rule.action, word: w, count: (text.split(w).length - 1), snippet: '命中敏感词「' + w + '」' });
        });
      }
    });
    const hasBlock = hits.some(h => h.action === '阻断');
    const hasReview = hits.some(h => h.action === '转人工');
    const hasMask = hits.some(h => h.action === '脱敏');
    const level = hasBlock ? 'blocked' : hasReview ? 'review' : hasMask ? 'mask' : hits.length ? 'warn' : 'passed';
    return { level: level, hits: hits };
  };

  /* ---------- QA 引擎 ---------- */
  function kbById(id) { return (M.QA_KB || []).find(k => k.id === id); }
  function scoreKb(q) {
    let best = null, bestScore = 0;
    (M.QA_KB || []).forEach(kb => {
      let s = 0;
      (kb.keywords || []).forEach(k => { if (q.includes(k.toLowerCase())) s += Math.max(2, k.length * 1.2); });
      if (s > bestScore) { bestScore = s; best = kb; }
    });
    return { kb: best, score: bestScore };
  }
  AW.resolveKb = function (rawQuery, session) {
    const q = String(rawQuery || '').trim().toLowerCase();
    const last = session ? session.lastKbId : null;
    const rebateChain = ['kb-rebate', 'kb-rebate-settle', 'kb-rebate-east', 'kb-rebate-south', 'kb-expired', 'kb-rebate-penalty'];
    if (/华东/.test(q) && last && rebateChain.includes(last)) return kbById('kb-rebate-east');
    if (/华南/.test(q) && last && rebateChain.includes(last)) return kbById('kb-rebate-south');
    const sc = scoreKb(q);
    if (sc.kb && sc.score >= 2) return sc.kb;
    if (last && q.length <= 14 && /(那|呢|这个|具体|还有|怎么|如何)/.test(q)) return kbById(last);
    return null;
  };
  AW.personaSuggestions = function (user) {
    if (user && user.domain === 'dealer') {
      return ['经销商返利怎么计算？', '华东区域冬季促销政策是什么？', '星云 X3 怎么安装部署？', '产品退换货流程是什么？'];
    }
    return ['经销商返利怎么计算？', '星云 X3 的核心参数有哪些？', '产品退换货流程是什么？', '销售线索跟进 SOP 有哪些关键步骤？'];
  };
  AW.buildAnswer = function (query, user, session) {
    const kb = AW.resolveKb(query, session);
    const suggestions = AW.personaSuggestions(user);
    if (!kb) {
      return {
        id: AW.uid('m'), role: 'assistant', refused: true, refuseType: 'no_basis', kbId: null,
        text: '知识库中未找到可依据的参考资料，暂时无法回答这个问题。为了避免提供不准确的信息，我不会基于猜测作答。\n\n你可以尝试换一种说法或补充关键词（例如「返利」「退换货」「保修」「安装」），或联系知识管理员补充相关资料。',
        citations: [], suggestions: suggestions.slice(0, 2), feedback: null, time: AW.nowStamp(), topic: '无依据拒答'
      };
    }
    const refs = kb.refs || [];
    const visibleRefs = refs.filter(r => { const d = AW.getDoc(r.docId); return d && AW.visibleDoc(d, user); });
    if (visibleRefs.length === 0) {
      const refDocs = refs.map(r => AW.getDoc(r.docId)).filter(Boolean);
      let cause = '内部资料';
      if (refDocs.some(d => d.visibility === 'confidential')) cause = '内部机密资料';
      else if (refDocs.some(d => d.visibility === 'restricted')) cause = '仅向指定组织开放的资料';
      const isDealer = user.domain === 'dealer';
      const text = isDealer
        ? '该问题涉及' + cause + '，当前为经销商视角，仅可访问对外版资料，无法回答。\n\n你可以询问经销商返利、促销政策、产品规格、退换货或保修等对外内容；如需访问更多资料，请联系渠道运营经理申请授权。'
        : '该问题涉及' + cause + '，你当前的角色（' + AW.roleNames(user.roles) + '）暂无查看权限，无法回答。\n\n如需访问，请联系知识管理员或文档负责人申请授权；我不会基于无权查看的资料作答。';
      return {
        id: AW.uid('m'), role: 'assistant', refused: true, refuseType: 'permission', kbId: null, topic: kb.topic,
        text: text, citations: [], suggestions: AW.personaSuggestions(user).slice(0, 3), feedback: null, time: AW.nowStamp()
      };
    }
    const citations = [];
    let idx = 0;
    refs.forEach((ref, i) => {
      const d = AW.getDoc(ref.docId);
      if (!d || !AW.visibleDoc(d, user)) return;
      idx += 1;
      citations.push({
        idx: i + 1, docId: d.id, docTitle: d.title, section: ref.section, quote: ref.quote,
        version: d.version, updatedAt: d.updatedAt, relevance: ref.relevance, expired: d.status === 'expired'
      });
    });
    let text = kb.answer;
    const hasExpired = citations.some(c => c.expired);
    if (hasExpired) text += '\n\n注：部分依据来自已过期文档（有效期已过），请以最新发布版本为准。';
    return {
      id: AW.uid('m'), role: 'assistant', refused: false, refuseType: null, kbId: kb.id, topic: kb.topic,
      text: text, citations: citations, suggestions: kb.followups || suggestions.slice(0, 2), feedback: null, time: AW.nowStamp()
    };
  };
  function ensureSession(user) {
    let sid = AW.ui.qa.activeByUser[user.id];
    let session = AW.store.qaSessions.find(s => s.id === sid && s.userId === user.id);
    if (!session) {
      session = { id: AW.uid('s'), userId: user.id, title: '', createdAt: AW.nowStamp(), messages: [], lastKbId: null };
      AW.store.qaSessions.unshift(session);
      AW.ui.qa.activeByUser[user.id] = session.id;
    }
    return session;
  }
  AW.ensureQaSession = ensureSession;
  AW.activeQaSession = function (user) {
    const u = user || AW.currentUser();
    if (!u) return null;
    const sid = AW.ui.qa.activeByUser[u.id];
    return AW.store.qaSessions.find(s => s.id === sid && s.userId === u.id) || null;
  };
  AW.sendQuestion = function (rawText) {
    const user = AW.currentUser();
    if (!user) return;
    const text = String(rawText || '').trim();
    if (!text) { AW.toast('请输入问题', 'warn'); return; }
    if (AW.ui.qa.pending) return;
    const session = ensureSession(user);
    session.messages.push({ id: AW.uid('m'), role: 'user', text: text, time: AW.nowStamp() });
    if (!session.title) session.title = text.length > 28 ? text.slice(0, 28) + '…' : text;
    AW.ui.qa.input = '';
    AW.ui.qa.pending = true;
    AW.ui.qa.pendingText = text;
    if (AW.state.page === 'qa') AW.render();
    clearTimeout(AW._qaTimer);
    AW._qaTimer = setTimeout(function () {
      const answer = AW.buildAnswer(text, user, session);
      session.messages.push(answer);
      if (answer.kbId) session.lastKbId = answer.kbId;
      AW.ui.qa.pending = false;
      AW.ui.qa.pendingText = '';
      if (AW.state.page === 'qa' && AW.state.personaKey) AW.render();
    }, 420);
  };
  AW.actions['qa-send'] = function () {
    const ta = document.getElementById('qaInput');
    AW.sendQuestion(ta ? ta.value : AW.ui.qa.input);
  };
  AW.actions['qa-new-session'] = function () {
    const user = AW.currentUser();
    if (!user) return;
    const session = { id: AW.uid('s'), userId: user.id, title: '', createdAt: AW.nowStamp(), messages: [], lastKbId: null };
    AW.store.qaSessions.unshift(session);
    AW.ui.qa.activeByUser[user.id] = session.id;
    AW.ui.qa.input = '';
    AW.render();
  };
  AW.actions['qa-select-session'] = function (el) {
    const user = AW.currentUser();
    if (!user) return;
    AW.ui.qa.activeByUser[user.id] = el.dataset.id;
    AW.render();
  };
  AW.actions['qa-suggest'] = function (el) { AW.sendQuestion(el.dataset.q || ''); };
  AW.actions['qa-cite'] = function (el) {
    const idx = el.dataset.idx;
    const card = document.querySelector('.citation-card[data-idx="' + idx + '"]');
    if (card) {
      card.classList.add('open');
      card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };
  AW.actions['qa-cite-toggle'] = function (el) { el.closest('.citation-card').classList.toggle('open'); };
  AW.actions['qa-cite-open-doc'] = function (el) { AW.go('doc-detail', { id: el.dataset.id }); };
  AW.actions['qa-feedback'] = function (el) {
    const user = AW.currentUser();
    const session = AW.activeQaSession(user);
    if (!session) return;
    const msg = session.messages.find(m => m.id === el.dataset.msg);
    if (!msg) return;
    msg.feedback = el.dataset.rating;
    AW.toast(el.dataset.rating === 'up' ? '感谢反馈：已标记为「有用」' : '感谢反馈：已标记为「没用」，我们会持续优化知识内容', el.dataset.rating === 'up' ? 'success' : 'info');
    AW.render();
  };
  AW.actions['qa-copy'] = function () { AW.toast('回答已复制到剪贴板（演示）', 'info'); };

  /* ---------- 图表 ---------- */
  AW.chartLine = function (opts) {
    const labels = opts.labels || [];
    const series = opts.series || [];
    const W = 640, H = opts.height || 190;
    const padL = 44, padR = 14, padT = 14, padB = 26;
    const n = labels.length;
    const allVals = series.reduce((a, s) => a.concat(s.data), []);
    const rawMax = Math.max.apply(null, allVals.concat([1]));
    const stepBase = Math.pow(10, Math.floor(Math.log10(rawMax)));
    const niceMax = Math.ceil(rawMax * 1.08 / stepBase) * stepBase;
    const x = i => padL + (n <= 1 ? 0 : (W - padL - padR) * i / (n - 1));
    const y = v => padT + (H - padT - padB) * (1 - v / niceMax);
    let svg = '<svg class="chart-line" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + AW.esc(opts.aria || '趋势图') + '" data-testid="' + (opts.testid || 'chart-line') + '">';
    // grid
    for (let g = 0; g <= 4; g++) {
      const val = niceMax * g / 4;
      const yy = y(val);
      svg += '<line x1="' + padL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yy.toFixed(1) + '" stroke="#e8edf5" stroke-width="1"/>';
      svg += '<text x="' + (padL - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#8b99ae">' + Math.round(val) + '</text>';
    }
    // x labels
    const every = Math.max(1, Math.ceil(n / 7));
    labels.forEach((lb, i) => {
      if (i % every !== 0 && i !== n - 1) return;
      svg += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="9.5" fill="#8b99ae">' + AW.esc(lb) + '</text>';
    });
    series.forEach(s => {
      const pts = s.data.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
      if (opts.area !== false) {
        const areaPts = padL + ',' + y(0).toFixed(1) + ' ' + pts + ' ' + x(n - 1).toFixed(1) + ',' + y(0).toFixed(1);
        svg += '<polygon points="' + areaPts + '" fill="' + s.color + '" opacity="0.08"/>';
      }
      svg += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      s.data.forEach((v, i) => {
        if (n > 10 && i % Math.ceil(n / 10) !== 0 && i !== n - 1) return;
        svg += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="2.6" fill="#fff" stroke="' + s.color + '" stroke-width="1.8"><title>' + AW.esc((s.name || '') + ' · ' + labels[i] + '：' + v) + '</title></circle>';
      });
    });
    svg += '</svg>';
    return svg;
  };
  AW.chartBars = function (items, opts) {
    const max = Math.max.apply(null, items.map(i => i.value).concat([1]));
    const cls = opts && opts.cls ? ' ' + opts.cls : '';
    return '<div class="bar-list" data-testid="' + ((opts && opts.testid) || 'bar-list') + '">' + items.map(it => {
      const pct = Math.max(3, Math.round(it.value / max * 100));
      return '<div class="bar-row"><div class="bar-label" title="' + AW.esc(it.label) + '">' + AW.esc(it.label) + '</div><div class="bar-track"><div class="bar-fill' + cls + '" style="width:' + pct + '%"></div></div><div class="bar-val">' + AW.esc(it.display != null ? it.display : it.value) + '</div></div>';
    }).join('') + '</div>';
  };

  /* ---------- CSV 导出 ---------- */
  AW.exportCSV = function (filename, headers, rows) {
    const cell = v => { const s = (v == null ? '' : String(v)); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const csv = '\uFEFF' + [headers.map(cell).join(',')].concat(rows.map(r => r.map(cell).join(','))).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    a.setAttribute('data-testid', 'csv-download');
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) {} }, 1200);
    const meta = { filename: filename, headers: headers.slice(), rowCount: rows.length, bytes: blob.size, at: AW.nowStamp(), b64Head: csv.slice(0, 3) };
    AW.lastExport = meta;
    const user = AW.currentUser();
    AW.store.exports.unshift({ filename: filename, operator: user ? user.name : '系统', time: AW.nowStamp(), rows: rows.length });
    return meta;
  };

  /* ---------- 通用辅助：复制 ---------- */
  AW.actions['copy-link'] = function (el) { AW.toast('已复制链接（演示）', 'info'); };
})();
