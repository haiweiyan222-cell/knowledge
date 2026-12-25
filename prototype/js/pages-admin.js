/* 知源 · 企业知识库平台 演示原型 —— 页面：权限管理 / 安全与分享管控 / 系统管理 */
(function () {
  const AW = window.AW;
  const esc = AW.esc;

  const PERM_NAMES = {
    'doc:view': '查看文档', 'doc:download': '下载文档', 'doc:share': '分享文档', 'doc:favorite': '收藏/订阅', 'doc:create': '上传/创建文档', 'doc:edit': '编辑文档', 'doc:submit': '提交审批', 'doc:version': '版本管理', 'doc:delete': '归档/下线',
    'approval:view': '查看审批中心', 'approval:approve': '同意审批', 'approval:reject': '驳回审批', 'approval:config': '审批流程配置',
    'space:manage': '空间管理', 'catalog:manage': '目录分类管理', 'tag:manage': '标签库维护', 'template:manage': '模板维护',
    'org:manage': '组织与用户管理', 'role:assign': '角色分配', 'permission:grant': '新增授权', 'permission:revoke': '移除授权', 'permission:check': '可见性校验',
    'security:rule': '敏感规则/分享策略', 'share:revoke': '撤销分享链接', 'security:audit': '安全事件处置',
    'analytics:view': '查看看板', 'analytics:export': '导出看板报表', 'report:view': '查看报表', 'report:export': '导出报表', 'report:subscribe': '订阅报表',
    'system:integration': '连接器管理', 'sso:config': 'SSO 配置', 'openapi:manage': '开放 API 管理', 'audit:view': '查看操作日志', 'audit:export': '导出操作日志',
    'search:use': '全文检索', 'qa:ask': 'AI 问答', 'qa:citation': '引用溯源', 'qa:feedback': '回答反馈'
  };
  function roleColor(r) { return AW.roleColor(r); }

  /* ============================================================
   * P08 权限管理
   * ============================================================ */
  function orgDescendantIds(orgId) {
    if (orgId === 'all') return null;
    const ids = [orgId];
    (function collect(id) { AW.store.orgs.filter(o => o.parentId === id).forEach(o => { ids.push(o.id); collect(o.id); }); })(orgId);
    return ids;
  }
  function orgUserCount(orgId) {
    const set = orgDescendantIds(orgId);
    return AW.store.users.filter(u => !set || set.includes(u.orgId)).length;
  }
  function orgTreeHtml(parentId, depth) {
    const orgs = AW.store.orgs.filter(o => (o.parentId || null) === (parentId || null));
    return orgs.map(o => {
      const active = AW.ui.permission.orgId === o.id ? ' active' : '';
      const cls = o.type === 'external' ? 'badge-green' : 'badge-blue';
      const children = AW.store.orgs.filter(x => x.parentId === o.id);
      return '<button class="tree-node' + active + '" data-action="perm-org-select" data-id="' + o.id + '" data-testid="org-node-' + o.id + '" style="' + (depth ? 'margin-left:6px' : '') + '"><span>' + (o.type === 'external' ? '🏢 ' : '🏛️ ') + esc(o.name) + (depth === 0 ? ' <span class="badge badge-' + (o.type === 'external' ? 'green' : 'blue') + '" style="font-size:9.5px;padding:0 5px">' + (o.type === 'external' ? '经销商域' : '内部域') + '</span>' : '') + '</span><span class="cnt">' + orgUserCount(o.id) + '</span></button>' + (children.length ? '<div class="tree-children">' + orgTreeHtml(o.id, depth + 1) + '</div>' : '');
    }).join('');
  }
  function userRoleChips(u) {
    return u.roles.map(r => '<span class="badge badge-' + roleColor(r) + '">' + esc(AW.ROLE_SHORT[r]) + '</span>').join(' ');
  }
  function openUserRoleModal(userId) {
    const u = AW.getUser(userId);
    if (!u) return;
    const isDealer = u.domain === 'dealer';
    const roles = ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin', 'dealer'];
    const defs = window.MOCK_DATA.ROLE_DEFS;
    const rows = roles.map(r => {
      const disabled = isDealer ? r !== 'dealer' : r === 'dealer';
      const checked = u.roles.includes(r);
      const def = defs.find(x => x.code === r) || {};
      return '<label class="switch-row" style="cursor:' + (disabled ? 'not-allowed' : 'pointer') + ';opacity:' + (disabled ? '0.55' : '1') + '">' +
        '<div><div class="sr-title"><input type="checkbox" class="role-chk" value="' + r + '" ' + (checked ? 'checked' : '') + ' ' + (disabled ? 'disabled' : '') + ' data-testid="role-chk-' + r + '"> ' + esc(AW.ROLE_SHORT[r]) + ' <span class="mono small muted">' + r + '</span></div>' +
        '<div class="sr-desc">' + esc(def.desc || '') + (disabled ? ' <b>（' + (isDealer ? '经销商域不可授予内部角色' : '内部账号不可授予经销商角色') + '）</b>' : '') + '</div></div>' +
        '<span class="badge badge-' + roleColor(r) + '">' + esc(r === 'dealer' ? '经销商域' : '内部域') + '</span></label>';
    }).join('');
    AW.openModal({
      title: '配置角色：' + u.name + '（' + u.orgName + '）', sub: '一人多角色：功能权限取并集；数据范围仍受身份域与密级约束（R1/R2）。', size: 'lg', testid: 'user-role-modal',
      body: '<div class="meta-grid" style="margin-bottom:12px"><div class="meta-item"><div class="k">账号</div><div class="v">' + esc(u.email) + '</div></div><div class="meta-item"><div class="k">所属组织 / 身份域</div><div class="v">' + esc(u.orgName) + ' · ' + (isDealer ? '经销商域' : '内部域') + '</div></div><div class="meta-item"><div class="k">当前角色</div><div class="v" id="roleCurrentChips">' + userRoleChips(u) + '</div></div><div class="meta-item"><div class="k">状态</div><div class="v"><span class="badge badge-green">启用</span></div></div></div>' +
        '<div class="field"><label>角色分配（可多选）</label><div style="border:1px solid var(--border);border-radius:9px;padding:0 11px" id="roleChkList">' + rows + '</div><div class="error-text" id="roleErr" style="display:none"></div></div>' +
        '<div class="dp-scope" id="rolePreview" data-testid="role-preview" style="margin-top:4px"></div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="role-save" data-id="' + userId + '" data-testid="role-save-btn">保存角色</button>'
    });
    document.querySelectorAll('.role-chk').forEach(c => c.addEventListener('change', function () { updateRolePreview(userId); }));
    updateRolePreview(userId);
  }
  function collectedRoleChecks() {
    return Array.from(document.querySelectorAll('.role-chk:checked')).map(c => c.value);
  }
  function updateRolePreview(userId) {
    const u = AW.getUser(userId);
    if (!u) return;
    const roles = collectedRoleChecks();
    const previewUser = Object.assign({}, u, { roles: roles });
    const pages = AW.NAV_ITEMS.filter(it => AW.canSeePage(it.id, previewUser)).map(it => it.label);
    const docs = AW.store.docs.filter(d => AW.visibleDoc(d, previewUser)).length;
    const el = document.getElementById('rolePreview');
    if (el) el.innerHTML = '<b>有效权限预览（未保存）：</b>可见页面 ' + pages.length + ' 个（' + esc(pages.join('、') || '无') + '）；可见文档 ' + docs + ' 篇。' + (roles.length === 0 ? ' <span style="color:#b91c1c">至少需要保留 1 个角色。</span>' : '');
  }
  function openGrantModal() {
    const doc = AW.getDoc(AW.ui.permission.selectedDocId);
    if (!doc) return;
    const internalOrgs = AW.store.orgs.filter(o => o.type === 'internal' && o.parentId);
    const dealerOrgs = AW.store.orgs.filter(o => o.type === 'external' && o.parentId);
    const roles = ['employee', 'knowledge_admin', 'approver', 'system_admin', 'security_admin'];
    const users = AW.store.users;
    const dealerAllowed = doc.visibility === 'dealer';
    let opts = '<option value="">请选择授权主体</option>';
    opts += '<optgroup label="组织（内部）">' + internalOrgs.map(o => '<option value="org:' + o.id + '">组织：' + esc(o.name) + '</option>').join('') + '</optgroup>';
    opts += '<optgroup label="角色">' + roles.map(r => '<option value="role:' + r + '">角色：' + esc(AW.ROLE_SHORT[r]) + '</option>').join('') + '</optgroup>';
    opts += '<optgroup label="用户">' + users.map(u => {
      const blocked = u.domain === 'dealer' && !dealerAllowed;
      return '<option value="user:' + u.id + '"' + (blocked ? ' disabled' : '') + '>用户：' + esc(u.name) + '（' + esc(u.orgName) + ' · ' + (u.domain === 'dealer' ? '经销商域' : '内部域') + '）' + (blocked ? ' — 内部文档不可授予' : '') + '</option>';
    }).join('') + '</optgroup>';
    opts += '<optgroup label="经销商组织">' + dealerOrgs.map(o => '<option value="org:' + o.id + '"' + (dealerAllowed ? '' : ' disabled') + '>组织：' + esc(o.name) + '（经销商域）' + (dealerAllowed ? '' : ' — 内部文档不可授予') + '</option>').join('') + '</optgroup>';
    AW.openModal({
      title: '添加文档级授权', sub: '资源：《' + doc.title + '》 · 密级：' + (AW.VIS_LABEL[doc.visibility] || '') + (doc.external ? ' · 对外版' : ''), size: 'md', testid: 'grant-modal',
      body: '<div class="field"><label>授权主体<span class="req">*</span></label><select class="select" id="grantSubject" data-testid="grant-subject">' + opts + '</select><div class="hint">' + (dealerAllowed ? '对外可见文档可选择经销商组织 / 经销商用户；内部文档的主体选项为禁用状态。' : '内部 / 受限 / 机密文档不可选择经销商组织与经销商用户（身份域隔离 R1）。') + '</div></div>' +
        '<div class="form-row"><div class="field"><label>权限级别<span class="req">*</span></label><select class="select" id="grantLevel" data-testid="grant-level">' + AW.options([{ value: '查看', label: '查看' }, { value: '下载', label: '下载（含查看）' }, { value: '编辑', label: '编辑' }, { value: '管理', label: '管理（含授权）' }], '查看') + '</select></div>' +
        '<div class="field"><label>有效期<span class="req">*</span></label><select class="select" id="grantExpire" data-change-action="grant-expire-change" data-testid="grant-expire">' + AW.options([{ value: 'forever', label: '永久（需季度复核）' }, { value: '30', label: '30 天（临时）' }, { value: '90', label: '90 天' }, { value: 'custom', label: '自定义到期日' }], '30') + '</select></div></div>' +
        '<div class="field" id="grantDateWrap" style="display:none"><label>自定义到期日</label><input class="input" type="date" id="grantExpireDate" value="2027-03-31" data-testid="grant-expire-date"></div>' +
        '<div class="field"><label>用途说明</label><input class="input" id="grantNote" placeholder="如：新品渠道培训筹备（选填）" data-testid="grant-note"></div>' +
        '<div class="error-text" id="grantErr" data-testid="grant-error" style="display:none"></div>' +
        '<div class="hint">说明：文档级授权为追加授权，不覆盖空间继承权限；到期自动失效并写入操作日志；跨组织 / 机密授权实际应走「权限变更审批」后生效（演示环境直接生效）。</div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="grant-save" data-testid="grant-save-btn">确认授权</button>'
    });
  }
  function permTabs() {
    return AW.tabBar('permission', [{ id: 'users', label: '组织与用户' }, { id: 'roles', label: '角色管理' }, { id: 'resources', label: '权限配置' }, { id: 'rules', label: '隔离规则' }]);
  }
  AW.beforeRender['permission'] = function () {
    const p = AW.ui.permission;
    if (!AW.ui.tabs.permission) AW.ui.tabs.permission = 'users';
    if (!p.selectedDocId || !AW.getDoc(p.selectedDocId)) p.selectedDocId = 'd07';
    if (!AW.getUser(p.checkUserId)) p.checkUserId = 'u-chen';
    if (!AW.getDoc(p.checkDocId)) p.checkDocId = 'd04';
  };
  AW.pageRenderers['permission'] = function () {
    const tab = AW.ui.tabs.permission || 'users';
    const p = AW.ui.permission;
    let body = '';
    if (tab === 'users') {
      const set = orgDescendantIds(p.orgId);
      const users = AW.store.users.filter(u => !set || set.includes(u.orgId));
      const selOrg = p.orgId === 'all' ? '全部用户' : AW.orgName(p.orgId);
      const rows = users.map(u => '<tr data-testid="user-row-' + u.id + '"><td title="' + esc(u.email) + '"><div class="row" style="gap:8px;flex-wrap:nowrap"><span style="flex-shrink:0">' + AW.avatar(u, 'sm') + '</span><div style="white-space:nowrap"><div style="font-weight:650;color:var(--text)">' + esc(u.name) + ' <span class="badge badge-green" style="font-size:9.5px;padding:0 5px">启用</span></div><div class="small muted">' + esc(u.title) + '</div></div></div></td><td style="white-space:nowrap">' + esc(u.orgName) + '</td><td style="white-space:nowrap"><span class="badge badge-' + (u.domain === 'dealer' ? 'green' : 'blue') + '">' + (u.domain === 'dealer' ? '经销商域' : '内部域') + '</span></td><td><div class="persona-roles" style="margin:0;min-width:118px">' + userRoleChips(u) + '</div></td><td class="t-actions"><button class="btn btn-xs btn-soft" data-action="perm-open-user" data-id="' + u.id + '" data-testid="perm-user-edit-' + u.id + '">配置角色</button></td></tr>').join('');
      body = '<div class="space-explorer" style="grid-template-columns:196px minmax(0,1fr)"><div class="explorer-pane"><div class="pane-head"><span>组织架构</span><span class="small muted">' + AW.store.users.length + ' 人</span></div><div class="pane-body"><div class="tree tree-sm">' +
        '<button class="tree-node' + (p.orgId === 'all' ? ' active' : '') + '" data-action="perm-org-select" data-id="all" data-testid="org-node-all"><span>全部用户</span><span class="cnt">' + AW.store.users.length + '</span></button>' +
        orgTreeHtml(null, 0) + '</div><div class="hint" style="margin-top:8px">内部域：总部 5 个部门；经销商域：3 家经销商组织（来源业务中台主数据）。</div></div></div>' +
        '<div class="explorer-pane"><div class="pane-head"><span>' + esc(selOrg) + ' · 用户与角色</span><span class="small muted">共 ' + users.length + ' 人</span></div><div class="pane-body"><div class="table-wrap"><table class="table" data-testid="user-table"><thead><tr><th>用户</th><th>组织</th><th>身份域</th><th>角色（一人多角色）</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div></div>' +
        '<div class="banner banner-info" style="margin-top:12px"><span>💡</span><div><b>一人多角色 · 跨组织：</b>周敏 = 内部员工 + 知识管理员 + 审批人；王强 = 内部员工 + 系统管理员 + 安全管理员。点击「配置角色」可勾选多个角色并实时预览有效权限；经销商域账号的内部角色为禁用状态（R1）。</div></div>';
    } else if (tab === 'roles') {
      const cards = window.MOCK_DATA.ROLE_DEFS.map(def => {
        const userCount = AW.store.users.filter(u => u.roles.includes(def.code)).length;
        const permCount = def.code === 'ai_agent' ? 4 : Object.keys(AW.PERM_ROLES).filter(k => AW.PERM_ROLES[k].includes(def.code)).length;
        return '<div class="card" data-testid="role-card-' + def.code + '"><div class="card-body"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="row" style="gap:6px"><span style="font-size:14.5px;font-weight:750">' + esc(def.name) + '</span><span class="badge badge-' + roleColor(def.code) + '">' + (def.domain === 'dealer' ? '经销商域' : def.domain === 'service' ? '服务域' : '内部域') + '</span></div><div class="mono small muted" style="margin-top:3px">' + esc(def.code) + '</div></div><button class="btn btn-xs" data-action="role-view-perms" data-code="' + def.code + '">查看权限点</button></div>' +
          '<p class="small muted" style="line-height:1.55;margin:8px 0">' + esc(def.desc) + '</p>' +
          '<div class="small" style="color:var(--text-2)"><b>默认页面：</b>' + esc(def.pages) + '</div>' +
          '<div class="row" style="margin-top:9px;gap:6px"><span class="tag">用户 ' + userCount + ' 人</span><span class="tag">权限点 ' + permCount + ' 项</span></div>' +
          '</div></div>';
      }).join('');
      body = '<div class="banner banner-info"><span>🧩</span><div>共 7 类角色（含 AI 数字员工/服务账号）。角色定义功能权限集合；数据范围仍由身份域、密级与文档级授权共同决定（见「隔离规则」与权限矩阵文档）。</div></div><div class="grid grid-2">' + cards + '</div>';
    } else if (tab === 'resources') {
      const doc = AW.getDoc(p.selectedDocId);
      const space = doc ? AW.getSpace(doc.spaceId) : null;
      const docOptions = AW.store.docs.map(d => ({ value: d.id, label: '【' + ((AW.getSpace(d.spaceId) || {}).name || '') + '】' + d.title + '（' + (AW.VIS_LABEL[d.visibility] || '') + '）' })).sort((a, b) => a.label.localeCompare(b.label));
      let grantsHtml = '';
      if (doc) {
        const grants = (doc.grants || []).map((g, i) => {
          const expired = g.expireAt && g.expireAt < AW.TODAY;
          return '<tr data-testid="grant-row-' + i + '"><td><span style="font-weight:650;color:var(--text)">' + esc(AW.grantSubjectLabel(g)) + '</span></td><td>' + esc(g.type === 'org' ? (AW.store.orgs.find(o => o.id === g.id) && AW.store.orgs.find(o => o.id === g.id).type === 'external' ? '经销商组织' : '组织') : g.type === 'role' ? '角色' : g.type === 'user' ? '用户' : g.type === 'all_dealer' ? '用户组（全体经销商）' : g.type === 'all_internal' ? '用户组（全体内部）' : g.type) + '</td><td><span class="badge badge-blue">' + esc(g.level) + '</span></td><td>' + esc(g.source || '文档级') + (g.approvalNo ? ' <span class="small muted">(' + esc(g.approvalNo) + ')</span>' : '') + '</td><td>' + (g.expireAt ? esc(g.expireAt) : '永久') + '</td><td>' + (expired ? '<span class="badge badge-gray">已过期</span>' : '<span class="badge badge-green">生效中</span>') + '</td><td class="t-actions"><button class="btn btn-xs btn-ghost" data-action="perm-grant-remove" data-idx="' + i + '" data-testid="grant-remove-' + i + '">移除</button></td></tr>';
        }).join('');
        grantsHtml = '<div class="table-wrap"><table class="table" data-testid="grant-table"><thead><tr><th>授权主体</th><th>主体类型</th><th>权限级别</th><th>来源</th><th>有效期至</th><th>状态</th><th>操作</th></tr></thead><tbody>' + (grants || '<tr><td colspan="7">' + AW.empty('🔑', '当前仅继承空间权限，未配置文档级授权', '点击「添加授权」为组织 / 角色 / 用户追加文档级授权；内部文档不可授予经销商域。') + '</td></tr>') + '</tbody></table></div>';
      }
      const check = p.checkResult;
      let checkHtml = '';
      if (check) {
        const cu = AW.getUser(check.userId), cd = AW.getDoc(check.docId);
        checkHtml = '<div class="banner ' + (check.visible ? 'banner-success' : 'banner-danger') + '" data-testid="check-result" data-visible="' + check.visible + '" style="margin-top:10px;margin-bottom:0"><span>' + (check.visible ? '✅' : '⛔') + '</span><div><b>' + (check.visible ? '校验结果：可见' : '校验结果：不可见') + '</b> — 用户「' + esc(cu.name) + '（' + esc(cu.orgName) + ' · ' + esc(AW.roleNames(cu.roles)) + '）」 访问文档《' + esc(cd.title) + '》（' + esc(AW.VIS_LABEL[cd.visibility]) + '）<ul style="margin:5px 0 0;padding-left:16px">' + check.reasons.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul></div></div>';
      }
      body = '<div class="card" style="margin-bottom:12px"><div class="card-body">' +
        '<div class="toolbar" style="margin-bottom:10px"><span class="small muted" style="font-weight:650">选择资源（文档）：</span><select class="select" id="permDocSelect" style="max-width:520px" data-change-action="perm-doc-select" data-testid="perm-doc-select">' + AW.options(docOptions, p.selectedDocId) + '</select><span class="spacer"></span><button class="btn btn-primary" data-action="grant-open" data-testid="grant-open-btn">＋ 添加授权</button></div>' +
        (doc ? '<div class="meta-grid" style="margin-bottom:10px"><div class="meta-item"><div class="k">文档</div><div class="v">' + esc(doc.title) + '（' + esc(doc.version) + '）</div></div><div class="meta-item"><div class="k">路径</div><div class="v">' + esc(AW.docPath(doc)) + '</div></div><div class="meta-item"><div class="k">密级 / 对外版本</div><div class="v">' + AW.visBadge(doc) + ' ' + (doc.external ? '<span class="badge badge-blue">对外版已开启</span>' : '<span class="badge badge-gray">无对外版</span>') + '</div></div><div class="meta-item"><div class="k">继承空间权限</div><div class="v">' + esc(space.name) + '（' + esc(space.visibilityLabel) + '）</div></div></div>' + grantsHtml : '<p class="small muted">请选择文档</p>') +
        '</div></div>' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">可见性校验工具</h3><p class="card-sub">选择「用户 + 文档」，即时输出是否可见及判定原因，用于验证内部 / 经销商隔离与授权是否生效。</p></div></div><div class="card-body"><div class="row">' +
        '<select class="select" id="checkUser" style="max-width:280px" data-testid="check-user"><option value="">选择用户</option>' + AW.store.users.map(u => '<option value="' + u.id + '"' + (u.id === p.checkUserId ? ' selected' : '') + '>' + esc(u.name) + '（' + esc(u.orgName) + ' · ' + esc(AW.roleNames(u.roles)) + '）</option>').join('') + '</select>' +
        '<select class="select" id="checkDoc" style="max-width:380px" data-testid="check-doc"><option value="">选择文档</option>' + AW.store.docs.map(d => '<option value="' + d.id + '"' + (d.id === p.checkDocId ? ' selected' : '') + '>' + esc(d.title) + '（' + esc(AW.VIS_LABEL[d.visibility]) + '）</option>').join('') + '</select>' +
        '<button class="btn btn-primary" data-action="perm-check" data-testid="perm-check-btn">开始校验</button></div>' +
        '<div class="hint">判定公式：身份域匹配 ∧ 功能权限满足 ∧ 数据范围满足（默认拒绝）。可用例：陈晓 + 星云 X3 内部技术白皮书 → 不可见（身份域隔离）；林晓 + 星云 X3 内部技术白皮书 → 可见（仅内部）；林晓 + 2026 年销售提成与激励方案 → 不可见（机密未点名）；陈晓 + 2026 年经销商合作与返利政策 → 可见。</div>' + checkHtml + '</div></div>';
    } else {
      const rules = [
        { id: 'R1', name: '身份域隔离', desc: '经销商域账号不得访问内部域任何页面/接口/文档；内部文档不可授予经销商域；经销商仅见「对外可见 + 已发布对外版」文档。' },
        { id: 'R2', name: '角色取并集', desc: '一人多角色时功能权限取并集；数据范围仍受身份域、密级与授权条件约束。' },
        { id: 'R3', name: '跨组织授权', desc: '跨部门/跨组织访问必须显式授权（restricted + 指定主体），可设有效期、走审批、可审计。' },
        { id: 'R4', name: '继承与收紧', desc: '文档默认继承空间/目录权限；文档级授权可追加或收紧，但不能突破空间对外属性与身份域。' },
        { id: 'R5', name: '先鉴权后检索/生成', desc: '检索、问答、开放 API 在召回前按有效权限过滤；引用仅来自可读文档并二次校验；无可读依据拒答。' },
        { id: 'R6', name: '分享管控', desc: '内部/机密文档禁止对外分享；经销商文档仅经销商域内分享；链接需登录、限期、可撤销；机密下载/外发需审批；下载带水印。' },
        { id: 'R7', name: '功能与数据分离', desc: '具备看板/审计功能权限不等于可读取无权限文档正文；看板按角色域聚合，敏感命中记录打码。' },
        { id: 'R8', name: '最小权限与复核', desc: '新用户默认基础角色；高敏权限需审批；授权定期复核，长期未用与到期授权自动回收。' }
      ];
      body = '<div class="banner banner-warn"><span>🔒</span><div><b>内部域与经销商域是硬边界。</b>任何角色或授权都不能让经销商域账号读取内部 / 受限 / 机密文档；检索、AI 问答与引用遵循「先鉴权后检索/生成」。</div></div>' +
        '<div class="grid grid-2">' + rules.map(r => '<div class="card" data-testid="rule-' + r.id + '"><div class="card-body"><div class="row" style="gap:8px"><span class="badge badge-blue" style="font-size:12px">' + r.id + '</span><span style="font-size:14px;font-weight:750">' + esc(r.name) + '</span></div><p class="small" style="color:var(--text-2);line-height:1.65;margin:7px 0 0">' + esc(r.desc) + '</p></div></div>').join('') + '</div>' +
        '<div class="card" style="margin-top:12px"><div class="card-head"><h3 class="card-title">内部 / 经销商访问隔离对照</h3></div><div class="card-body"><div class="table-wrap"><table class="table"><thead><tr><th>维度</th><th>内部域（员工 / 知识管理员 / 审批人 / 管理员）</th><th>经销商域（dealer）</th></tr></thead><tbody>' +
        '<tr><td><b>可见页面</b></td><td>按角色：P01–P14（管理员全部）</td><td>仅 6 个：登录、工作台、知识空间、文档详情、全文检索、AI 问答；其余直链 403</td></tr>' +
        '<tr><td><b>可见文档</b></td><td>对外 + 内部 + 授权受限 + 被点名机密</td><td>仅 <code>dealer ∧ externalPublished ∧ 已发布/已过期</code></td></tr>' +
        '<tr><td><b>检索 / 问答</b></td><td>先鉴权后检索，引用限可读文档</td><td>仅对外版；涉内部问题返回「无权限拒答」</td></tr>' +
        '<tr><td><b>上传 / 编辑 / 审批</b></td><td>按角色与权限点</td><td>一律不可（页面不可见、无权限点）</td></tr>' +
        '<tr><td><b>分享</b></td><td>域内分享；内部/机密不可对外</td><td>仅经销商域内分享（需登录、限期、可撤销）</td></tr>' +
        '<tr><td><b>越权处理</b></td><td colspan="2">直链/接口越权 → 统一「无权限 / 文档不存在或无权访问」＋记录越权拦截事件（操作日志 · 权限模块）</td></tr>' +
        '</tbody></table></div></div></div>';
    }
    return AW.pageHead('权限管理', '组织与用户、角色分配（一人多角色）、文档级授权与有效期、可见性校验与隔离规则。仅系统管理员 / 安全管理员可用。', '') + permTabs() + body;
  };
  AW.actions['perm-org-select'] = function (el) { AW.ui.permission.orgId = el.dataset.id; AW.render(); };
  AW.actions['perm-open-user'] = function (el) { openUserRoleModal(el.dataset.id); };
  AW.actions['role-save'] = function (el) {
    const u = AW.getUser(el.dataset.id);
    if (!u) return;
    let roles = collectedRoleChecks();
    const errEl = document.getElementById('roleErr');
    if (!roles.length) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '至少需要保留 1 个角色'; } return; }
    if (u.domain === 'dealer') roles = ['dealer'];
    else roles = roles.filter(r => r !== 'dealer');
    const before = u.roles.slice();
    u.roles = roles;
    AW.audit('权限', '分配角色', '用户：' + u.name + '（' + u.orgName + '）', '成功', '角色：' + AW.roleNames(before) + ' → ' + AW.roleNames(roles));
    AW.closeModal();
    AW.toast('已更新「' + u.name + '」的角色：' + AW.roleNames(roles), 'success');
    AW.render();
  };
  AW.actions['role-view-perms'] = function (el) {
    const code = el.dataset.code;
    const def = window.MOCK_DATA.ROLE_DEFS.find(d => d.code === code) || {};
    const perms = Object.keys(AW.PERM_ROLES).filter(k => AW.PERM_ROLES[k].includes(code));
    const list = code === 'ai_agent'
      ? [{ code: 'openapi:call', name: '开放 API 调用（服务账号模式）' }, { code: 'search:use', name: '检索（服务知识范围内）' }, { code: 'qa:ask', name: 'RAG 问答（服务知识范围内）' }, { code: 'push:write', name: '资料订阅推送' }]
      : perms.map(k => ({ code: k, name: PERM_NAMES[k] || k }));
    AW.openModal({
      title: '角色权限点：' + def.name, sub: '编码 ' + code + ' · 身份域：' + (def.domain === 'dealer' ? '经销商域' : def.domain === 'service' ? '服务域' : '内部域') + ' · 默认页面：' + (def.pages || ''), size: 'md', testid: 'role-perms-modal',
      body: '<div class="cap-list" style="margin-bottom:10px">' + list.map(p => '<span class="tag"><span class="mono">' + esc(p.code) + '</span> ' + esc(p.name) + '</span>').join('') + '</div><p class="small muted" style="margin:0;line-height:1.6">说明：以上为该角色的功能权限点；数据范围另由身份域、文档密级 / 可见范围与文档级授权（含有效期）共同判定。角色不可编辑权限点集合（由产品定义），可在此查看。</p>',
      footer: '<button class="btn btn-primary" data-action="modal-close">关闭</button>'
    });
  };
  AW.changeActions['perm-doc-select'] = function (el) { AW.ui.permission.selectedDocId = el.value; AW.ui.permission.checkResult = null; AW.render(); };
  AW.changeActions['grant-expire-change'] = function (el) {
    const wrap = document.getElementById('grantDateWrap');
    if (wrap) wrap.style.display = el.value === 'custom' ? 'block' : 'none';
  };
  AW.actions['grant-open'] = function () { openGrantModal(); };
  AW.actions['grant-save'] = function () {
    const doc = AW.getDoc(AW.ui.permission.selectedDocId);
    const user = AW.currentUser();
    if (!doc || !user) return;
    const raw = AW.val('grantSubject') || '';
    const level = AW.val('grantLevel') || '查看';
    const exp = AW.val('grantExpire') || '30';
    const customDate = AW.val('grantExpireDate') || '';
    const note = (AW.val('grantNote') || '').trim();
    const errEl = document.getElementById('grantErr');
    if (!raw) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请选择授权主体'; } return; }
    const parts = raw.split(':');
    const g = { type: parts[0], id: parts[1] };
    const subjectOrg = g.type === 'org' ? AW.store.orgs.find(o => o.id === g.id) : null;
    const subjectUser = g.type === 'user' ? AW.getUser(g.id) : null;
    const isDealerSubject = (subjectOrg && subjectOrg.type === 'external') || (subjectUser && subjectUser.domain === 'dealer');
    if (isDealerSubject && doc.visibility !== 'dealer') {
      if (errEl) { errEl.style.display = 'block'; errEl.textContent = '内部文档不可授予经销商域（身份域隔离 R1）'; }
      return;
    }
    if ((doc.grants || []).some(x => x.type === g.type && x.id === g.id)) {
      if (errEl) { errEl.style.display = 'block'; errEl.textContent = '该主体已有文档级授权，请直接调整或移除后重试'; }
      return;
    }
    let expireAt = null;
    if (exp === '30' || exp === '90') {
      const d = new Date(AW.TODAY + 'T00:00:00'); d.setDate(d.getDate() + parseInt(exp, 10)); expireAt = AW.fmtDate(d);
    } else if (exp === 'custom') {
      if (!customDate) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请选择自定义到期日'; } return; }
      if (customDate <= AW.TODAY) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '到期日必须晚于今天（' + AW.TODAY + '）'; } return; }
      expireAt = customDate;
    }
    const grant = { type: g.type, id: g.id, level: level, expireAt: expireAt, source: '文档级', grantedBy: user.name, grantedAt: AW.TODAY, approvalNo: null, note: note };
    doc.grants = doc.grants || [];
    doc.grants.push(grant);
    AW.audit('权限', '新增文档级授权', '文档：' + doc.title + ' / ' + AW.grantSubjectLabel(grant), '成功', '级别：' + level + '；有效期：' + (expireAt || '永久') + (note ? '；说明：' + note : ''));
    AW.closeModal();
    AW.toast('已添加授权：' + AW.grantSubjectLabel(grant) + ' → ' + level + '（' + (expireAt ? '有效期至 ' + expireAt : '永久') + '）', 'success');
    AW.render();
  };
  AW.actions['perm-grant-remove'] = function (el) {
    const doc = AW.getDoc(AW.ui.permission.selectedDocId);
    if (!doc) return;
    const idx = parseInt(el.dataset.idx, 10);
    const g = (doc.grants || [])[idx];
    if (!g) return;
    AW.confirm({ title: '移除文档级授权', message: '确认移除「' + AW.grantSubjectLabel(g) + '」的「' + g.level + '」授权？移除后立即生效。', okText: '移除授权', okClass: 'btn-danger', onOk: function () {
      doc.grants.splice(idx, 1);
      AW.audit('权限', '移除文档级授权', '文档：' + doc.title + ' / ' + AW.grantSubjectLabel(g), '成功', '原级别：' + g.level);
      AW.toast('授权已移除，立即生效', 'success');
      AW.render();
    } });
  };
  AW.actions['perm-check'] = function () {
    const userId = AW.val('checkUser') || AW.ui.permission.checkUserId;
    const docId = AW.val('checkDoc') || AW.ui.permission.checkDocId;
    AW.ui.permission.checkUserId = userId; AW.ui.permission.checkDocId = docId;
    const u = AW.getUser(userId), d = AW.getDoc(docId);
    if (!u || !d) { AW.toast('请选择用户与文档', 'warn'); return; }
    const res = AW.explainAccess(u, d);
    AW.ui.permission.checkResult = { userId: userId, docId: docId, visible: res.visible, reasons: res.reasons };
    AW.render();
  };

  /* ============================================================
   * P09 安全与分享管控
   * ============================================================ */
  function shareStatusBadge(s) {
    if (s.status === 'active') return '<span class="badge badge-green">有效</span>';
    if (s.status === 'expired') return '<span class="badge badge-gray">已过期</span>';
    if (s.status === 'revoked') return '<span class="badge badge-red">已撤销</span>';
    return '<span class="badge badge-gray">' + esc(s.status) + '</span>';
  }
  function secTabs() {
    return AW.tabBar('security', [{ id: 'sensitive', label: '敏感内容管控' }, { id: 'share', label: '分享管控' }, { id: 'events', label: '安全事件' }]);
  }
  AW.beforeRender['security'] = function () { if (!AW.ui.tabs.security) AW.ui.tabs.security = 'sensitive'; };
  AW.pageRenderers['security'] = function () {
    const tab = AW.ui.tabs.security || 'sensitive';
    let body = '';
    if (tab === 'sensitive') {
      const ruleRows = AW.store.sensitiveRules.map(r => {
        const match = r.type === '正则' ? r.pattern : (r.words || []).join('、');
        const badgeCls = r.action === '阻断' ? 'red' : r.action === '转人工' ? 'amber' : r.action === '脱敏' ? 'purple' : 'blue';
        return '<tr data-testid="rule-row-' + r.id + '"><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.type) + '</td><td class="mono small">' + esc(match) + '</td><td><span class="badge badge-' + badgeCls + '">' + esc(r.action) + '</span></td><td>' + (r.hits || 0) + '</td><td><button class="switch' + (r.enabled ? ' on' : '') + '" data-action="sec-rule-toggle" data-id="' + r.id + '" data-testid="rule-toggle-' + r.id + '" aria-label="启停规则"></button></td></tr>';
      }).join('');
      const wordRows = AW.store.sensitiveWords.map(w => '<tr data-testid="word-row-' + w.word + '"><td><span class="tag">' + esc(w.word) + '</span></td><td>' + esc(w.category) + '</td><td><span class="badge badge-' + (w.action === '阻断' ? 'red' : w.action === '转人工' ? 'amber' : w.action === '脱敏' ? 'purple' : 'blue') + '">' + esc(w.action) + '</span></td><td>' + (w.enabled ? '<span class="badge badge-green">启用</span>' : '<span class="badge badge-gray">停用</span>') + '</td><td><button class="btn btn-xs btn-ghost" data-action="sec-word-remove" data-id="' + w.id + '" data-testid="word-remove-' + w.word + '">删除</button></td></tr>').join('');
      const scanRows = AW.store.scanRecords.map(s => '<tr><td class="small">' + esc(s.time) + '</td><td>' + esc(s.docTitle) + '</td><td>' + esc(s.rule) + '</td><td>' + esc(s.action) + '</td><td>' + esc(s.result) + '</td><td>' + esc(s.operator) + '</td></tr>').join('');
      body = '<div class="card" style="margin-bottom:12px"><div class="card-head"><div><h3 class="card-title">扫描规则</h3><p class="card-sub">上传 / 编辑提交前强制扫描；命中「阻断」拒绝提交，命中「转人工」由安全管理员复核。原型中敏感词与规则实时生效于上传页。</p></div><span class="badge badge-blue">共 ' + AW.store.sensitiveRules.length + ' 条</span></div><div class="card-body" style="padding:0"><div class="table-wrap"><table class="table" data-testid="rule-table"><thead><tr><th>规则</th><th>类型</th><th>匹配内容</th><th>动作</th><th>命中数</th><th>启用</th></tr></thead><tbody>' + ruleRows + '</tbody></table></div></div></div>' +
        '<div class="grid grid-2">' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">敏感词库</h3><p class="card-sub">新增后立即用于上传扫描（如「星火计划」→ 阻断）</p></div></div><div class="card-body"><div class="table-wrap"><table class="table compact" data-testid="word-table"><thead><tr><th>敏感词</th><th>分类</th><th>动作</th><th>状态</th><th>操作</th></tr></thead><tbody>' + wordRows + '</tbody></table></div>' +
        '<div class="divider"></div><div class="small muted" style="font-weight:650;margin-bottom:6px">新增敏感词</div><div class="row"><input class="input sm" id="newWord" placeholder="输入敏感词" style="flex:1;min-width:110px" data-testid="new-word-input"><select class="select sm" id="newWordCat" style="width:120px">' + AW.options([{ value: '内部机密代号', label: '内部机密代号' }, { value: '价格与底价', label: '价格与底价' }, { value: '薪酬', label: '薪酬' }, { value: '客户隐私', label: '客户隐私' }, { value: '其他', label: '其他' }], '其他') + '</select><select class="select sm" id="newWordAction" style="width:96px" data-testid="new-word-action">' + AW.options([{ value: '阻断', label: '阻断' }, { value: '转人工', label: '转人工' }, { value: '脱敏', label: '脱敏' }, { value: '提醒', label: '提醒' }], '阻断') + '</select><button class="btn btn-primary btn-sm" data-action="sec-word-add" data-testid="word-add-btn">添加</button></div><div class="error-text" id="secWordErr" data-testid="word-error" style="display:none"></div></div></div>' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">最近扫描记录</h3><p class="card-sub">上传 / 编辑 / 敏感词命中与处置结果</p></div></div><div class="card-body" style="padding:0"><div class="table-wrap"><table class="table compact"><thead><tr><th>时间</th><th>文档</th><th>命中规则</th><th>动作</th><th>结果</th><th>操作人</th></tr></thead><tbody>' + scanRows + '</tbody></table></div></div></div>' +
        '</div>';
    } else if (tab === 'share') {
      const policyRows = AW.store.sharePolicies.map(p => '<div class="switch-row"><div><div class="sr-title">' + esc(p.name) + '</div><div class="sr-desc">' + esc(p.desc) + '</div></div><button class="switch' + (p.enabled ? ' on' : '') + '" data-action="sec-policy-toggle" data-id="' + p.id + '" data-testid="policy-toggle-' + p.id + '" aria-label="分享策略开关"></button></div>').join('');
      const linkRows = AW.store.shareLinks.map(s => '<tr data-testid="share-row-' + s.id + '"><td class="mono small">' + esc(s.id) + '</td><td>' + esc(s.docTitle) + '</td><td>' + esc(s.creator) + '</td><td><span class="badge badge-' + (s.scope === '经销商域' ? 'green' : 'blue') + '">' + esc(s.scope) + '</span></td><td class="small">' + esc(s.createdAt) + '</td><td class="small">' + esc(s.expireAt) + '</td><td>' + s.views + '</td><td>' + esc(s.password) + '</td><td>' + shareStatusBadge(s) + '</td><td class="t-actions">' + (s.status === 'active' ? '<button class="btn btn-xs btn-danger" data-action="sec-share-revoke" data-id="' + s.id + '" data-testid="share-revoke-' + s.id + '">撤销</button>' : '<span class="small muted">—</span>') + '</td></tr>').join('');
      body = '<div class="grid grid-2" style="margin-bottom:12px">' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">分享策略</h3><p class="card-sub">策略影响文档详情分享入口与链接生成行为；修改即时生效并写操作日志。</p></div></div><div class="card-body" style="padding-top:4px;padding-bottom:4px">' + policyRows + '</div></div>' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">分享管控要点</h3><p class="card-sub">内部 / 机密不可对外分享，经销商仅域内分享</p></div></div><div class="card-body"><div class="kv-row"><span class="k">对外分享</span><span class="v">内部（internal）、机密（confidential）文档禁止生成对外分享链接；仅管理员可按审批流程处理</span></div><div class="kv-row"><span class="k">经销商域</span><span class="v">对外版文档仅可在经销商域内分享；链接强制登录后访问，禁止匿名公开链接</span></div><div class="kv-row"><span class="k">有效期</span><span class="v">默认 7 天，可选 1 / 7 / 30 天；到期自动失效</span></div><div class="kv-row"><span class="k">水印与防复制</span><span class="v">下载带「查看人 + 组织 + 时间」动态水印；对外版正文限制复制</span></div><div class="kv-row"><span class="k">撤销与审计</span><span class="v">创建人与管理员可撤销，撤销后立即失效并记录安全事件与操作日志</span></div></div></div></div>' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">分享链接（' + AW.store.shareLinks.length + '）</h3><p class="card-sub">撤销后链接立即失效；历史记录保留用于审计。</p></div><span class="badge badge-red">违规示例：sl-04 公开链接分享内部白皮书已被撤销</span></div><div class="card-body" style="padding:0"><div class="table-wrap"><table class="table" data-testid="share-table"><thead><tr><th>链接ID</th><th>文档</th><th>创建人</th><th>分享范围</th><th>创建时间</th><th>到期时间</th><th>访问</th><th>提取码</th><th>状态</th><th>操作</th></tr></thead><tbody>' + linkRows + '</tbody></table></div></div></div>';
    } else {
      const rows = AW.store.securityEvents.map(e => '<tr data-testid="sec-event-row"><td class="small">' + esc(e.time) + '</td><td><span class="badge badge-' + (e.type === '越权访问拦截' ? 'red' : e.type === '敏感内容命中' ? 'amber' : 'blue') + '">' + esc(e.type) + '</span></td><td>' + esc(e.actor) + '</td><td>' + esc(e.target) + '</td><td class="small">' + esc(e.detail) + '</td><td>' + esc(e.result) + '</td></tr>').join('');
      body = '<div class="card"><div class="card-head"><div><h3 class="card-title">安全事件</h3><p class="card-sub">越权访问拦截、敏感内容命中、外发审批、分享链接撤销等事件（含演示过程中实时产生的拦截记录）</p></div><span class="badge badge-blue">共 ' + AW.store.securityEvents.length + ' 条</span></div><div class="card-body" style="padding:0"><div class="table-wrap"><table class="table" data-testid="sec-event-table"><thead><tr><th>时间</th><th>类型</th><th>触发人</th><th>对象</th><th>详情</th><th>结果</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
    }
    return AW.pageHead('安全与分享管控', '维护敏感内容扫描规则与词库、分享策略与链接、安全事件处置。仅系统管理员 / 安全管理员可用。', '') + secTabs() + body;
  };
  AW.actions['sec-rule-toggle'] = function (el) {
    const r = AW.store.sensitiveRules.find(x => x.id === el.dataset.id);
    if (!r) return;
    r.enabled = !r.enabled;
    AW.audit('安全', r.enabled ? '启用敏感规则' : '停用敏感规则', '规则：' + r.name, '成功', '动作：' + r.action);
    AW.toast('规则「' + r.name + '」已' + (r.enabled ? '启用' : '停用'), 'success');
    AW.render();
  };
  AW.actions['sec-word-add'] = function () {
    const word = (AW.val('newWord') || '').trim();
    const cat = AW.val('newWordCat') || '其他';
    const action = AW.val('newWordAction') || '阻断';
    const errEl = document.getElementById('secWordErr');
    if (!word) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请输入敏感词'; } return; }
    if (AW.store.sensitiveWords.some(w => w.word === word)) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '该敏感词已存在，请勿重复添加'; } return; }
    const ruleId = action === '阻断' ? 'sr-04' : action === '转人工' ? 'sr-07' : action === '提醒' ? 'sr-06' : 'sr-05';
    AW.store.sensitiveWords.push({ id: AW.uid('sw'), word: word, ruleId: ruleId, category: cat, action: action, enabled: true });
    AW.audit('安全', '新增敏感词', '敏感词：' + word, '成功', '分类：' + cat + '；动作：' + action);
    AW.toast('敏感词「' + word + '」已添加（' + action + '），上传扫描将立即生效', 'success');
    AW.render();
  };
  AW.actions['sec-word-remove'] = function (el) {
    const w = AW.store.sensitiveWords.find(x => x.id === el.dataset.id);
    if (!w) return;
    AW.store.sensitiveWords = AW.store.sensitiveWords.filter(x => x.id !== w.id);
    AW.audit('安全', '删除敏感词', '敏感词：' + w.word, '成功', '原动作：' + w.action);
    AW.toast('敏感词「' + w.word + '」已删除', 'success');
    AW.render();
  };
  AW.actions['sec-policy-toggle'] = function (el) {
    const p = AW.store.sharePolicies.find(x => x.id === el.dataset.id);
    if (!p) return;
    p.enabled = !p.enabled;
    AW.audit('安全', p.enabled ? '开启分享策略' : '关闭分享策略', '策略：' + p.name, '成功', '');
    AW.toast('分享策略「' + p.name + '」已' + (p.enabled ? '开启' : '关闭'), 'success');
    AW.render();
  };
  AW.actions['sec-share-revoke'] = function (el) {
    const s = AW.store.shareLinks.find(x => x.id === el.dataset.id);
    if (!s) return;
    AW.confirm({ title: '撤销分享链接', message: '确认撤销「' + s.docTitle + '」的分享链接（' + s.id + '，' + s.scope + '）？撤销后链接立即失效，访问将被拒绝。', okText: '确认撤销', okClass: 'btn-danger', onOk: function () {
      s.status = 'revoked'; s.revokedAt = AW.nowStamp();
      AW.audit('安全', '撤销分享链接', '分享链接 ' + s.id + ' / ' + s.docTitle, '成功', '范围：' + s.scope + '；撤销人：' + (AW.currentUser() || {}).name);
      AW.store.securityEvents.unshift({ id: 'se-' + AW.uid('x'), time: AW.nowStamp(), type: '分享链接撤销', actor: (AW.currentUser() || {}).name + '（管理员）', target: s.docTitle + ' 分享链接 ' + s.id, detail: '管理员手动撤销分享链接，链接立即失效', result: '已撤销' });
      AW.toast('分享链接 ' + s.id + ' 已撤销，立即失效', 'success');
      AW.render();
    } });
  };

  /* ============================================================
   * P14 系统管理
   * ============================================================ */
  function sysTabs() {
    return AW.tabBar('system', [{ id: 'feishu', label: '飞书与中台对接' }, { id: 'sso', label: 'SSO 配置' }, { id: 'api', label: '开放 API' }, { id: 'audit', label: '操作日志' }]);
  }
  AW.beforeRender['system'] = function () { if (!AW.ui.tabs.system) AW.ui.tabs.system = 'feishu'; };
  AW.pageRenderers['system'] = function () {
    const tab = AW.ui.tabs.system || 'feishu';
    const sys = AW.ui.system;
    let body = '';
    if (tab === 'feishu') {
      const cards = AW.store.integrations.map(it => '<div class="card" data-testid="connector-' + it.id + '"><div class="card-body connector-card"><div class="connector-ico" style="background:' + (it.status === 'connected' ? '#e6f7ef;color:#047857' : '#fef3c7;color:#92400e') + '">' + esc(it.name.slice(0, 1)) + '</div><div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between"><div class="row" style="gap:6px"><span style="font-size:14px;font-weight:750">' + esc(it.name) + '</span><span class="badge badge-' + (it.status === 'connected' ? 'green' : 'amber') + '">' + esc(it.statusLabel) + '</span><span class="badge badge-gray">' + esc(it.type) + '</span></div></div>' +
        '<p class="small muted" style="margin:5px 0 0;line-height:1.55">' + esc(it.desc) + '</p>' +
        '<div class="cap-list">' + it.capabilities.map(c => '<span class="tag">' + esc(c) + '</span>').join('') + '</div>' +
        '<div class="row" style="margin-top:8px;justify-content:space-between"><span class="small muted">' + esc(it.account) + ' · 最近同步：' + esc(it.lastSync) + ' · 同步对象 ' + it.syncCount + '</span><div class="inline-actions"><button class="btn btn-xs" data-action="sys-test-conn" data-id="' + it.id + '" data-testid="test-conn-' + it.id + '">测试连接</button><button class="btn btn-xs" data-action="sys-config-conn" data-id="' + it.id + '">配置</button></div></div>' +
        '</div></div></div>').join('');
      const logRows = AW.store.syncLogs.map(l => '<tr><td class="small">' + esc(l.time) + '</td><td>' + esc(l.source) + '</td><td>' + esc(l.task) + '</td><td>' + l.count + '</td><td>' + (l.status === '成功' ? '<span class="badge badge-green">成功</span>' : '<span class="badge badge-red">失败</span>') + '</td><td>' + esc(l.cost) + '</td><td class="small">' + esc(l.detail) + '</td></tr>').join('');
      body = '<div class="banner banner-info"><span>🔌</span><div><b>对接方案设计（不做实际联调）：</b>飞书企业自建应用 + OAuth2 / 事件订阅 / 消息卡片 / 云文档导入；业务中台提供 OIDC 与组织、员工、经销商、产品主数据 API；同步采用全量 + 增量（15 分钟）+ 每日对账，失败重试 3 次并告警。</div></div>' +
        '<div class="grid grid-2" style="margin-bottom:12px">' + cards + '</div>' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">同步日志</h3><p class="card-sub">连接器同步任务记录（演示数据）</p></div><span class="badge badge-blue">' + AW.store.syncLogs.length + ' 条</span></div><div class="card-body" style="padding:0"><div class="table-wrap"><table class="table" data-testid="sync-log-table"><thead><tr><th>时间</th><th>来源</th><th>任务</th><th>数量</th><th>状态</th><th>耗时</th><th>详情</th></tr></thead><tbody>' + logRows + '</tbody></table></div></div></div>';
    } else if (tab === 'sso') {
      const provs = AW.store.sso.providers.map(p => '<div class="card" data-testid="sso-provider-' + p.id + '"><div class="card-body"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="row" style="gap:6px"><span style="font-size:14px;font-weight:750">' + esc(p.name) + '</span><span class="badge badge-' + (p.status === 'enabled' ? 'green' : 'gray') + '">' + (p.status === 'enabled' ? '已启用' : '已停用') + '</span></div><p class="small muted" style="margin:4px 0 0">' + esc(p.desc) + '</p></div><button class="switch' + (p.status === 'enabled' ? ' on' : '') + '" data-action="sso-provider-toggle" data-id="' + p.id + '" data-testid="sso-toggle-' + p.id + '" aria-label="启停登录方式"></button></div>' +
        '<div class="kv-row" style="margin-top:8px"><span class="k">Client ID</span><span class="v mono">' + esc(p.clientId) + '</span></div><div class="kv-row"><span class="k">回调地址</span><span class="v mono">' + esc(p.callback) + '</span></div><div class="kv-row"><span class="k">授权范围</span><span class="v mono">' + esc(p.scope) + '</span></div></div></div>').join('');
      const mappingRows = AW.store.sso.mapping.map(m => '<tr><td><b>' + esc(m.key) + '</b></td><td>' + esc(m.value) + '</td></tr>').join('');
      const polRows = AW.store.sso.policies.map(p => '<div class="switch-row"><div><div class="sr-title">' + esc(p.name) + '</div><div class="sr-desc">' + esc(p.desc) + '</div></div><button class="switch' + (p.enabled ? ' on' : '') + '" data-action="sso-policy-toggle" data-id="' + p.id + '" data-testid="sso-policy-' + p.id + '" aria-label="登录策略开关"></button></div>').join('');
      body = '<div class="banner banner-warn"><span>🔐</span><div><b>登录策略：</b>内部员工采用飞书 OAuth2（优先）或业务中台 OIDC；经销商采用中台账号（经销商主数据同步创建）；默认禁止匿名访问，本地应急账号默认停用；所有登录成功 / 失败均写操作日志。</div></div>' +
        '<div class="grid grid-2" style="margin-bottom:12px"><div class="stack">' + provs + '</div><div class="stack"><div class="card"><div class="card-head"><h3 class="card-title">账号映射规则</h3></div><div class="card-body" style="padding:4px 14px"><table class="table compact"><thead><tr><th>映射项</th><th>规则</th></tr></thead><tbody>' + mappingRows + '</tbody></table></div></div>' +
        '<div class="card"><div class="card-head"><h3 class="card-title">登录策略</h3></div><div class="card-body" style="padding:4px 14px">' + polRows + '<div class="row" style="padding:10px 0 4px"><button class="btn btn-sm" data-action="sso-test" data-testid="sso-test-btn">测试登录</button><button class="btn btn-primary btn-sm" data-action="sso-save" data-testid="sso-save-btn">保存配置</button></div></div></div></div></div>';
    } else if (tab === 'api') {
      const keyRows = AW.store.apiKeys.map(k => '<tr data-testid="key-row-' + k.id + '"><td><b>' + esc(k.name) + '</b><div class="small muted">' + esc(k.purpose) + '</div></td><td class="small">' + esc(k.scope) + '</td><td class="small">' + esc(k.mode) + '</td><td>' + esc(k.rateLimit) + '</td><td class="small">' + esc(k.lastUsed) + '<div>调用 ' + k.calls + ' 次</div></td><td>' + (k.status === 'enabled' ? '<span class="badge badge-green">启用</span>' : '<span class="badge badge-gray">已停用</span>') + '</td><td class="t-actions"><button class="btn btn-xs" data-action="api-key-toggle" data-id="' + k.id + '" data-testid="key-toggle-' + k.id + '">' + (k.status === 'enabled' ? '停用' : '启用') + '</button></td></tr>').join('');
      const epRows = window.MOCK_DATA.OPEN_ENDPOINTS.map(e => '<tr><td><span class="badge badge-' + (e.method === 'GET' ? 'green' : 'blue') + '">' + esc(e.method) + '</span></td><td class="mono">' + esc(e.path) + '</td><td>' + esc(e.desc) + '</td><td class="mono small">' + esc(e.scope) + '</td></tr>').join('');
      body = (sys.newKeyCreated ? '<div class="banner banner-success" data-testid="new-key-banner"><span>🔑</span><div><b>新密钥已创建（仅展示一次）：</b><span class="mono">' + esc(sys.newKeyCreated) + '</span> — 请妥善保存，关闭页面后不再展示。</div></div>' : '') +
        '<div class="banner banner-info"><span>🧩</span><div><b>开放能力：</b>供 AI 数字员工、业务系统调用知识库。调用方按「代表用户（OAuth 委托）」或「服务账号 + 知识范围」鉴权，检索与问答遵循先鉴权后检索；默认不开放内部 / 受限 / 机密文档，需显式授权并审计；按密钥限流。</div></div>' +
        '<div class="card" style="margin-bottom:12px"><div class="card-head"><div><h3 class="card-title">API 密钥</h3><p class="card-sub">AI 数字员工与业务系统调用凭证；可停用 / 启用（演示）</p></div><button class="btn btn-primary btn-sm" data-action="api-key-new" data-testid="api-new-btn">＋ 新建密钥</button></div><div class="card-body" style="padding:0"><div class="table-wrap"><table class="table" data-testid="api-key-table"><thead><tr><th>名称 / 用途</th><th>知识范围</th><th>鉴权模式</th><th>限流</th><th>最近调用 / 次数</th><th>状态</th><th>操作</th></tr></thead><tbody>' + keyRows + '</tbody></table></div></div></div>' +
        '<div class="card"><div class="card-head"><div><h3 class="card-title">开放接口</h3><p class="card-sub">HTTPS REST；返回体含 cite 列表，调用方需原样展示引用来源</p></div></div><div class="card-body" style="padding:0"><div class="table-wrap"><table class="table" data-testid="api-endpoint-table"><thead><tr><th>方法</th><th>路径</th><th>说明</th><th>所需 scope</th></tr></thead><tbody>' + epRows + '</tbody></table></div></div></div>';
    } else {
      const logs = AW.store.auditLogs;
      const modules = ['all'].concat(Array.from(new Set(logs.map(l => l.module))));
      const actions = ['all'].concat(Array.from(new Set(logs.map(l => l.action))));
      const results = ['all'].concat(Array.from(new Set(logs.map(l => l.result))));
      const kw = (sys.logKeyword || '').trim().toLowerCase();
      const filtered = logs.filter(l => {
        if (sys.logModule !== 'all' && l.module !== sys.logModule) return false;
        if (sys.logAction !== 'all' && l.action !== sys.logAction) return false;
        if (sys.logResult !== 'all' && l.result !== sys.logResult) return false;
        if (kw && !(l.actor + ' ' + l.action + ' ' + l.object + ' ' + l.detail + ' ' + l.role).toLowerCase().includes(kw)) return false;
        return true;
      });
      const rows = filtered.map(l => '<tr data-testid="audit-row"><td class="small">' + esc(l.time) + '</td><td>' + esc(l.actor) + '</td><td class="small">' + esc(l.role) + '</td><td><span class="badge badge-gray">' + esc(l.module) + '</span></td><td>' + esc(l.action) + '</td><td class="small" style="max-width:210px">' + esc(l.object) + '</td><td><span class="badge badge-' + (['成功', '通过'].includes(l.result) ? 'green' : ['拦截', '阻断', '失败'].includes(l.result) ? 'red' : 'amber') + '">' + esc(l.result) + '</span></td><td class="t-actions"><button class="btn btn-xs" data-action="audit-detail" data-id="' + l.id + '" data-testid="audit-detail-' + l.id + '">详情</button></td></tr>').join('');
      const detail = sys.logDetailId ? logs.find(l => l.id === sys.logDetailId) : null;
      body = '<div class="card"><div class="card-head"><div><h3 class="card-title">操作日志</h3><p class="card-sub">全量审计：登录、文档、审批、权限、安全、系统与越权拦截；追加写、只读、保留 180 天（可配）。管理员仅可查看与导出。</p></div><span class="badge badge-blue" data-testid="audit-count">共 ' + filtered.length + ' 条</span></div>' +
        '<div class="card-body" style="padding-bottom:4px"><div class="toolbar" style="margin-bottom:8px">' +
        '<select class="select sm" style="width:auto" data-change-action="audit-filter" data-key="logModule" data-testid="audit-module">' + AW.options(modules.map(m => ({ value: m, label: m === 'all' ? '全部模块' : m })), sys.logModule) + '</select>' +
        '<select class="select sm" style="width:auto" data-change-action="audit-filter" data-key="logAction" data-testid="audit-action">' + AW.options(actions.map(a => ({ value: a, label: a === 'all' ? '全部动作' : a })), sys.logAction) + '</select>' +
        '<select class="select sm" style="width:auto" data-change-action="audit-filter" data-key="logResult" data-testid="audit-result">' + AW.options(results.map(r => ({ value: r, label: r === 'all' ? '全部结果' : r })), sys.logResult) + '</select>' +
        '<input class="input sm" id="auditKeyword" style="max-width:190px" placeholder="搜索操作人 / 对象 / 详情" value="' + esc(sys.logKeyword) + '" data-testid="audit-keyword">' +
        '<button class="btn btn-sm" data-action="audit-filter-btn" data-testid="audit-filter-btn">筛选</button>' +
        '<button class="btn btn-sm btn-ghost" data-action="audit-filter-reset">重置</button><span class="spacer"></span>' +
        '<button class="btn btn-primary btn-sm" data-action="audit-export" data-testid="audit-export-btn">导出 CSV</button></div>' +
        '<div class="table-wrap"><table class="table" data-testid="audit-table"><thead><tr><th>时间</th><th>操作人</th><th>角色</th><th>模块</th><th>动作</th><th>对象</th><th>结果</th><th>操作</th></tr></thead><tbody>' + (rows || '<tr><td colspan="8">' + AW.empty('🔍', '未找到符合条件的日志', '请调整筛选条件或关键词。', '<button class="btn btn-sm" data-action="audit-filter-reset">清除筛选</button>') + '</td></tr>') + '</tbody></table></div></div></div>';
      if (detail) {
        AW.ui.system._pendingDetail = detail.id;
      }
    }
    return AW.pageHead('系统管理', '飞书与业务中台连接器、SSO 登录配置、开放 API 密钥与接口、全量操作日志。仅系统管理员 / 安全管理员可用。', '') + sysTabs() + body;
  };
  AW.afterRender['system'] = function () {
    const sys = AW.ui.system;
    if (sys._pendingDetail) {
      const id = sys._pendingDetail; sys._pendingDetail = null;
      const l = AW.store.auditLogs.find(x => x.id === id);
      if (l) openAuditDetail(l);
    }
  };
  function openAuditDetail(l) {
    AW.openModal({
      title: '操作日志详情', sub: '日志 ID：' + l.id, size: 'md', testid: 'audit-detail-modal',
      body: '<div class="audit-detail"><div class="kv-row"><span class="k">时间</span><span class="v">' + esc(l.time) + '</span></div><div class="kv-row"><span class="k">操作人</span><span class="v">' + esc(l.actor) + '（' + esc(l.role) + '）</span></div><div class="kv-row"><span class="k">模块 / 动作</span><span class="v">' + esc(l.module) + ' / ' + esc(l.action) + '</span></div><div class="kv-row"><span class="k">对象</span><span class="v">' + esc(l.object) + '</span></div><div class="kv-row"><span class="k">结果</span><span class="v">' + esc(l.result) + '</span></div><div class="kv-row"><span class="k">IP 地址</span><span class="v mono">' + esc(l.ip || '10.8.1.x') + '</span></div><div class="kv-row"><span class="k">详情</span><span class="v">' + esc(l.detail || '—') + '</span></div></div><p class="small muted" style="margin:10px 0 0">日志为追加写、只读存储，不可修改或删除；保留期默认 180 天（可配置）；导出行为本身也记录操作日志。</p>',
      footer: '<button class="btn btn-primary" data-action="modal-close">关闭</button>'
    });
  }
  AW.actions['sys-test-conn'] = function (el) {
    const it = AW.store.integrations.find(x => x.id === el.dataset.id);
    if (!it) return;
    if (it.status !== 'connected') { AW.toast('「' + it.name + '」为待配置状态，请先完成凭证配置', 'warn'); return; }
    AW.audit('系统', '测试连接', '连接器：' + it.name, '成功', '连通性正常，耗时 ' + (120 + it.name.length * 17) + 'ms（模拟）');
    AW.toast('「' + it.name + '」连接测试成功：凭证有效，接口连通正常（模拟）', 'success');
    if (AW.state.page === 'system' && AW.ui.tabs.system === 'audit') AW.render();
  };
  AW.actions['sys-config-conn'] = function (el) {
    const it = AW.store.integrations.find(x => x.id === el.dataset.id);
    if (!it) return;
    AW.openModal({
      title: '连接器配置：' + it.name, sub: '凭证与能力配置（演示，不发起真实请求）', size: 'md', testid: 'connector-modal',
      body: '<div class="field"><label>应用 / 凭证说明</label><input class="input" value="' + esc(it.account) + '" readonly></div><div class="field"><label>已开启能力</label><div class="cap-list">' + it.capabilities.map(c => '<span class="tag">' + esc(c) + '</span>').join('') + '</div></div><div class="field"><label>最近同步</label><input class="input" value="' + esc(it.lastSync) + '" readonly></div><div class="hint">正式环境凭证保存在密钥管理，不在界面明文展示；修改后需重新测试连接并记录审计日志。</div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="sys-config-save" data-id="' + it.id + '">保存配置</button>'
    });
  };
  AW.actions['sys-config-save'] = function (el) {
    const it = AW.store.integrations.find(x => x.id === el.dataset.id);
    if (it) { AW.audit('系统', '保存连接器配置', '连接器：' + it.name, '成功', '配置已保存（演示）'); AW.toast('「' + it.name + '」配置已保存（演示）', 'success'); }
    AW.closeModal(); AW.render();
  };
  AW.actions['sso-provider-toggle'] = function (el) {
    const p = AW.store.sso.providers.find(x => x.id === el.dataset.id);
    if (!p) return;
    const enabledCount = AW.store.sso.providers.filter(x => x.status === 'enabled').length;
    if (p.status === 'enabled' && enabledCount <= 1) { AW.toast('至少保留一种登录方式启用', 'warn'); return; }
    p.status = p.status === 'enabled' ? 'disabled' : 'enabled';
    AW.audit('系统', p.status === 'enabled' ? '启用 SSO 登录方式' : '停用 SSO 登录方式', '登录方式：' + p.name, '成功', '');
    AW.toast('登录方式「' + p.name + '」已' + (p.status === 'enabled' ? '启用' : '停用'), 'success');
    AW.render();
  };
  AW.actions['sso-policy-toggle'] = function (el) {
    const p = AW.store.sso.policies.find(x => x.id === el.dataset.id);
    if (!p) return;
    p.enabled = !p.enabled;
    AW.audit('系统', p.enabled ? '开启登录策略' : '关闭登录策略', '策略：' + p.name, '成功', '');
    AW.toast('登录策略「' + p.name + '」已' + (p.enabled ? '开启' : '关闭'), 'success');
    AW.render();
  };
  AW.actions['sso-test'] = function () {
    AW.audit('系统', '测试 SSO 登录', '登录方式：飞书 OAuth2 / 中台 OIDC', '成功', '连通性正常，账号映射规则校验通过（模拟）');
    AW.toast('SSO 测试通过：飞书 OAuth2 与中台 OIDC 授权端点可达，账号映射规则校验通过（模拟）', 'success');
  };
  AW.actions['sso-save'] = function () {
    AW.audit('系统', 'SSO 配置保存', 'SSO 登录策略与映射规则', '成功', '强制 SSO：' + (AW.store.sso.policies.find(p => p.id === 'sso-force') || {}).enabled + '；管理员双因子：' + (AW.store.sso.policies.find(p => p.id === 'sso-mfa') || {}).enabled);
    AW.toast('SSO 配置已保存', 'success');
    if (AW.state.page === 'system') AW.render();
  };
  AW.actions['api-key-toggle'] = function (el) {
    const k = AW.store.apiKeys.find(x => x.id === el.dataset.id);
    if (!k) return;
    k.status = k.status === 'enabled' ? 'disabled' : 'enabled';
    AW.audit('系统', k.status === 'enabled' ? '启用 API 密钥' : '停用 API 密钥', '密钥：' + k.name, '成功', '');
    AW.toast('API 密钥「' + k.name + '」已' + (k.status === 'enabled' ? '启用' : '停用'), 'success');
    AW.render();
  };
  AW.actions['api-key-new'] = function () {
    AW.openModal({
      title: '新建 API 密钥', sub: '用于 AI 数字员工或业务系统调用开放能力', size: 'md', testid: 'api-key-modal',
      body: '<div class="field"><label>密钥名称<span class="req">*</span></label><input class="input" id="newKeyName" placeholder="如：AI 数字员工（客服助手）" data-testid="new-key-name"></div>' +
        '<div class="form-row"><div class="field"><label>用途</label><select class="select" id="newKeyPurpose">' + AW.options([{ value: 'AI 数字员工', label: 'AI 数字员工' }, { value: '业务系统', label: '业务系统' }, { value: '测试', label: '测试' }], 'AI 数字员工') + '</select></div><div class="field"><label>鉴权模式</label><select class="select" id="newKeyMode">' + AW.options([{ value: '代表用户（OAuth 委托）', label: '代表用户（OAuth 委托）' }, { value: '服务账号 + 知识范围', label: '服务账号 + 知识范围' }], '代表用户（OAuth 委托）') + '</select></div></div>' +
        '<div class="field"><label>知识范围</label><select class="select" id="newKeyScope">' + AW.options([{ value: '经销商政策库、产品知识库（对外版）', label: '经销商政策库、产品知识库（对外版）' }, { value: '产品知识库、客服知识库（对外 FAQ）', label: '产品知识库、客服知识库（对外 FAQ）' }, { value: '全部内部空间 + 对外版', label: '全部内部空间 + 对外版（需安全审批）' }], '经销商政策库、产品知识库（对外版）') + '</select></div>' +
        '<div class="field"><label>限流</label><select class="select" id="newKeyRate">' + AW.options([{ value: '120 次/分钟', label: '120 次/分钟' }, { value: '300 次/分钟', label: '300 次/分钟' }, { value: '600 次/分钟', label: '600 次/分钟' }], '120 次/分钟') + '</select></div>' +
        '<div class="error-text" id="newKeyErr" style="display:none"></div><div class="hint">默认不开放内部 / 受限 / 机密文档；选择「全部内部空间」需安全管理员审批；密钥仅创建时展示一次。</div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="api-key-create" data-testid="api-create-btn">创建密钥</button>'
    });
  };
  AW.actions['api-key-create'] = function () {
    const name = (AW.val('newKeyName') || '').trim();
    const purpose = AW.val('newKeyPurpose') || 'AI 数字员工';
    const mode = AW.val('newKeyMode') || '代表用户（OAuth 委托）';
    const scope = AW.val('newKeyScope') || '经销商政策库、产品知识库（对外版）';
    const rate = AW.val('newKeyRate') || '120 次/分钟';
    const errEl = document.getElementById('newKeyErr');
    if (name.length < 2) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请输入 2 个字以上的密钥名称'; } return; }
    const key = { id: AW.uid('ak'), name: name, purpose: purpose, scope: scope, rateLimit: rate, status: 'enabled', lastUsed: '—', calls: 0, mode: mode };
    AW.store.apiKeys.unshift(key);
    const secret = 'sk-kb-' + Math.random().toString(36).slice(2, 10) + '••••••••';
    AW.ui.system.newKeyCreated = secret;
    AW.audit('系统', '新建 API 密钥', '密钥：' + name, '成功', '用途：' + purpose + '；范围：' + scope + '；限流：' + rate);
    AW.closeModal();
    AW.toast('API 密钥「' + name + '」已创建', 'success');
    AW.render();
  };
  AW.changeActions['audit-filter'] = function (el) { AW.ui.system[el.dataset.key] = el.value; AW.render(); };
  AW.actions['audit-filter-btn'] = function () { AW.ui.system.logKeyword = AW.val('auditKeyword') || ''; AW.render(); };
  AW.actions['audit-filter-reset'] = function () { AW.ui.system.logModule = 'all'; AW.ui.system.logAction = 'all'; AW.ui.system.logResult = 'all'; AW.ui.system.logKeyword = ''; AW.render(); };
  AW.actions['audit-detail'] = function (el) { AW.ui.system.logDetailId = el.dataset.id; AW.render(); };
  AW.actions['audit-export'] = function () {
    const sys = AW.ui.system;
    const kw = (sys.logKeyword || '').trim().toLowerCase();
    const logs = AW.store.auditLogs.filter(l => {
      if (sys.logModule !== 'all' && l.module !== sys.logModule) return false;
      if (sys.logAction !== 'all' && l.action !== sys.logAction) return false;
      if (sys.logResult !== 'all' && l.result !== sys.logResult) return false;
      if (kw && !(l.actor + ' ' + l.action + ' ' + l.object + ' ' + l.detail + ' ' + l.role).toLowerCase().includes(kw)) return false;
      return true;
    });
    const headers = ['时间', '操作人', '角色', '模块', '动作', '对象', '结果', '详情', 'IP'];
    const rows = logs.map(l => [l.time, l.actor, l.role, l.module, l.action, l.object, l.result, l.detail, l.ip || '']);
    const rd = AW.rangeDates(7);
    const filename = '权限与安全审计报表_' + rd.start + '_' + rd.end + '_全部.csv';
    const meta = AW.exportCSV(filename, headers, rows);
    AW.audit('系统', '导出操作日志', '报表：权限与安全审计报表', '成功', '共 ' + logs.length + ' 条，文件名 ' + filename);
    AW.toast('已导出 ' + filename + '（' + logs.length + ' 条记录）', 'success');
    AW.render();
  };
})();
