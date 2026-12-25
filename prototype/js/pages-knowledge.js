/* 知源 · 企业知识库平台 演示原型 —— 页面：知识空间 / 目录分类与模板 / 文档详情 / 文档上传与编辑 / 文档审批 */
(function () {
  const AW = window.AW;
  const esc = AW.esc;

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayTime() { return AW.nowStamp(); }
  function nextVersion(v) {
    const m = /^v(\d+)\.(\d+)$/.exec(v || 'v1.0');
    if (!m) return 'v1.1';
    return 'v' + m[1] + '.' + (parseInt(m[2], 10) + 1);
  }
  function parseBody(text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    const sections = [];
    let cur = null;
    lines.forEach(line => {
      const t = line.trim();
      if (!t) return;
      if (/^[一二三四五六七八九十]+[、.．]/.test(t) || /^Q\d+[：:]/.test(t) || /^\d+[)）.、]/.test(t) || /^[^。！？]{1,16}[：:]$/.test(t)) {
        if (cur && !cur.p) { cur.h = t.replace(/[：:]$/, ''); return; }
        cur = { h: t.replace(/[：:]$/, ''), p: '' };
        sections.push(cur);
      } else {
        if (!cur) { cur = { h: '正文', p: '' }; sections.push(cur); }
        cur.p = cur.p ? cur.p + ' ' + t : t;
      }
    });
    if (!sections.length) sections.push({ h: '正文', p: String(text || '').trim() });
    return sections.map(s => ({ h: s.h || '正文', p: s.p || s.h }));
  }
  function bodyToText(doc) {
    return (doc.body || []).map(b => b.h + '\n' + b.p).join('\n\n');
  }
  AW.bodyToText = bodyToText;

  /* ============================================================
   * P03 知识空间
   * ============================================================ */
  function docCountInCategory(spaceId, catId, user, includeDesc) {
    const docs = AW.visibleDocs(user).filter(d => d.spaceId === spaceId);
    const set = {};
    (function collect(id) { set[id] = true; AW.store.categories.filter(c => c.parentId === id).forEach(c => collect(c.id)); })(catId);
    return docs.filter(d => {
      if (includeDesc) return !!set[d.categoryId];
      return d.categoryId === catId;
    }).length;
  }
  function spaceTreeHtml(spaceId, parentId, user, selectedCat, countsAll) {
    const cats = AW.childCategories(spaceId, parentId);
    if (!cats.length) return '';
    return '<div class="tree' + (parentId ? ' tree-children' : '') + '">' + cats.map(c => {
      const cnt = countsAll ? countsAll[c.id] || 0 : 0;
      const active = selectedCat === c.id ? ' active' : '';
      return '<button class="tree-node' + active + '" data-action="space-cat-select" data-id="' + c.id + '" data-testid="tree-' + c.id + '"><span>' + esc(c.name) + '</span><span class="cnt">' + cnt + '</span></button>' + spaceTreeHtml(spaceId, c.id, user, selectedCat, countsAll);
    }).join('') + '</div>';
  }
  AW.beforeRender['spaces'] = function () {
    const user = AW.currentUser();
    if (!user) return;
    const spaces = AW.visibleSpaces(user);
    const st = AW.ui.spaces;
    if (!st.selectedSpaceId || !spaces.some(s => s.id === st.selectedSpaceId)) {
      st.selectedSpaceId = spaces.length ? spaces[0].id : null;
      st.categoryId = 'all'; st.q = ''; st.status = 'all'; st.tag = 'all';
    }
  };
  AW.pageRenderers['spaces'] = function () {
    const user = AW.currentUser();
    const spaces = AW.visibleSpaces(user);
    const st = AW.ui.spaces;
    const isDealer = user.domain === 'dealer';
    const allVisible = AW.visibleDocs(user);
    const cards = spaces.map(s => {
      const cnt = allVisible.filter(d => d.spaceId === s.id).length;
      const desc = isDealer ? (s.descDealer || s.desc) : s.desc;
      const active = st.selectedSpaceId === s.id ? ' active' : '';
      return '<div class="space-card' + active + '" data-action="space-select" data-id="' + s.id + '" data-testid="space-card-' + s.id + '">' +
        '<div class="space-head"><div class="space-icon" style="background:' + s.color + '">' + esc(s.name.slice(0, 1)) + '</div><div style="flex:1;min-width:0"><div class="space-name">' + esc(s.name) + '</div><p class="space-desc">' + esc(desc) + '</p></div></div>' +
        '<div class="space-foot"><span class="badge badge-' + (s.visibility === 'internal' ? 'gray' : 'green') + '">' + esc(s.visibilityLabel) + '</span><span>📄 ' + cnt + ' 篇</span><span>负责人：' + esc(s.ownerName) + '</span><span>更新于 ' + esc(s.updatedAt) + '</span></div></div>';
    }).join('');

    const space = spaces.find(s => s.id === st.selectedSpaceId);
    let explorerHtml = '';
    if (!space) {
      explorerHtml = '<div class="card"><div class="card-body">' + AW.empty('🗂️', '暂无可访问的知识空间', '当前视角下没有可访问的空间，或空间内还没有对外可见的文档。') + '</div></div>';
    } else {
      let spaceDocs = allVisible.filter(d => d.spaceId === space.id);
      if (!isDealer) {
        // employees see published/expired + own; admins see all — visibleDocs already handles it
      }
      const counts = {};
      AW.store.categories.filter(c => c.spaceId === space.id).forEach(c => { counts[c.id] = spaceDocs.filter(d => d.categoryId === c.id).length; });
      const cats = AW.childCategories(space.id, null);
      const filteredCats = [];
      (function flat(list) { list.forEach(c => { filteredCats.push(c); flat(AW.childCategories(space.id, c.id)); }); })(cats);
      const q = (st.q || '').trim().toLowerCase();
      let filtered = spaceDocs.slice();
      if (st.categoryId !== 'all') {
        const ids = {}; (function collect(id) { ids[id] = true; AW.childCategories(space.id, id).forEach(c => collect(c.id)); })(st.categoryId);
        filtered = filtered.filter(d => ids[d.categoryId]);
      }
      if (st.status !== 'all') filtered = filtered.filter(d => d.status === st.status);
      if (st.tag !== 'all') filtered = filtered.filter(d => (d.tags || []).includes(st.tag));
      if (q) filtered = filtered.filter(d => (d.title + ' ' + d.summary + ' ' + (d.tags || []).join(' ')).toLowerCase().includes(q));
      filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      const statusOptions = isDealer
        ? [{ value: 'all', label: '全部状态' }, { value: 'published', label: '已发布' }, { value: 'expired', label: '已过期' }]
        : [{ value: 'all', label: '全部状态' }, { value: 'published', label: '已发布' }, { value: 'expired', label: '已过期' }, { value: 'pending', label: '待审批' }, { value: 'draft', label: '草稿' }, { value: 'rejected', label: '已驳回' }];
      const tagOptions = [{ value: 'all', label: '全部标签' }].concat(AW.store.tags.filter(t => spaceDocs.some(d => (d.tags || []).includes(t.name))).map(t => ({ value: t.name, label: t.name })));
      const rows = filtered.map(d => '<tr data-testid="space-doc-row-' + d.id + '"><td><button class="t-title" data-action="open-doc" data-id="' + d.id + '">' + esc(d.title) + '</button><div class="small muted" style="margin-top:2px">' + esc((d.tags || []).join(' · ')) + '</div></td><td>' + AW.typeBadge(d.type) + '</td><td>' + esc(d.version) + '</td><td>' + AW.statusBadge(d) + (AW.expiryBadge(d) ? ' ' + AW.expiryBadge(d) : '') + '</td><td>' + AW.visBadge(d) + '</td><td>' + esc(d.ownerName) + '</td><td>' + esc(d.updatedAt) + '</td><td class="t-actions"><button class="btn btn-xs" data-action="open-doc" data-id="' + d.id + '">查看</button></td></tr>').join('');
      explorerHtml = '<div class="space-explorer">' +
        '<div class="explorer-pane"><div class="pane-head"><span>目录分类</span><span class="small muted">' + spaceDocs.length + ' 篇</span></div><div class="pane-body"><div class="tree tree-sm">' +
        '<button class="tree-node' + (st.categoryId === 'all' ? ' active' : '') + '" data-action="space-cat-select" data-id="all" data-testid="tree-all"><span>全部文档</span><span class="cnt">' + spaceDocs.length + '</span></button>' +
        spaceTreeHtml(space.id, null, user, st.categoryId, counts) +
        '</div></div></div>' +
        '<div class="explorer-pane"><div class="pane-head"><span>' + esc(space.name) + ' · 文档列表</span><div class="inline-actions">' + (AW.can('doc:create') ? '<button class="btn btn-primary btn-sm" data-action="space-upload" data-testid="space-upload-btn">✏️ 上传文档</button>' : '') + '</div></div>' +
        '<div class="pane-body"><div class="toolbar">' +
        '<input class="input sm" id="spaceQ" style="max-width:200px" placeholder="在空间内搜索标题 / 摘要 / 标签" value="' + esc(st.q) + '" data-testid="space-q">' +
        '<button class="btn btn-sm" data-action="space-filter-btn" data-testid="space-filter-btn">筛选</button>' +
        '<select class="select sm" style="width:auto" data-change-action="space-filter" data-key="status" data-testid="space-status">' + AW.options(statusOptions, st.status) + '</select>' +
        '<select class="select sm" style="width:auto" data-change-action="space-filter" data-key="tag" data-testid="space-tag">' + AW.options(tagOptions, st.tag) + '</select>' +
        '<span class="spacer"></span><span class="small muted">共 ' + filtered.length + ' 篇</span></div>' +
        (filtered.length ? '<div class="table-wrap"><table class="table" data-testid="space-doc-table"><thead><tr><th>文档标题</th><th>类型</th><th>版本</th><th>状态</th><th>可见范围</th><th>负责人</th><th>更新时间</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>' :
          AW.empty('🔍', '未找到符合条件的文档', '可尝试调整筛选条件或清除筛选；也可以上传一篇新文档。', '<button class="btn btn-sm" data-action="space-clear-filters">清除筛选</button>' + (AW.can('doc:create') ? ' <button class="btn btn-primary btn-sm" data-action="space-upload">上传第一篇文档</button>' : ''))) +
        '</div></div></div>';
    }

    return AW.pageHead('知识空间', '统一知识底座：按空间与目录组织文档。' + (isDealer ? '当前为经销商视角，仅展示对外版已发布资料。' : '当前视角可见 ' + spaces.length + ' 个空间、' + allVisible.length + ' 篇文档。'),
      AW.can('space:manage') ? '<button class="btn btn-primary" data-action="space-create-open" data-testid="space-create-btn">＋ 新建空间</button>' : '') +
      (cards ? '<div class="space-grid" data-testid="space-grid">' + cards + '</div>' : '') +
      explorerHtml;
  };
  AW.actions['space-select'] = function (el) {
    AW.ui.spaces.selectedSpaceId = el.dataset.id;
    AW.ui.spaces.categoryId = 'all'; AW.ui.spaces.q = ''; AW.ui.spaces.status = 'all'; AW.ui.spaces.tag = 'all';
    AW.render();
  };
  AW.actions['space-cat-select'] = function (el) { AW.ui.spaces.categoryId = el.dataset.id; AW.render(); };
  AW.actions['space-filter-btn'] = function () { AW.ui.spaces.q = AW.val('spaceQ') || ''; AW.render(); };
  AW.actions['space-clear-filters'] = function () { AW.ui.spaces.categoryId = 'all'; AW.ui.spaces.q = ''; AW.ui.spaces.status = 'all'; AW.ui.spaces.tag = 'all'; AW.render(); };
  AW.changeActions['space-filter'] = function (el) { AW.ui.spaces[el.dataset.key] = el.value; AW.render(); };
  AW.actions['space-upload'] = function () {
    AW.ui.upload = { draft: null, errors: {}, scan: null, sourceId: 'new', mode: 'edit', fileName: '' };
    AW.go('doc-upload', { space: AW.ui.spaces.selectedSpaceId || '' });
  };
  AW.actions['space-create-open'] = function () {
    const orgOpts = AW.store.orgs.filter(o => o.type === 'internal' && o.parentId).map(o => o.name);
    AW.openModal({
      title: '新建知识空间', sub: '空间是文档与目录的最高组织单元，承载空间级权限与可见属性。', testid: 'space-create-modal',
      body: '<div class="field"><label>空间名称<span class="req">*</span></label><input class="input" id="newSpaceName" placeholder="如：产品知识库" data-testid="new-space-name"><div class="error-text" id="newSpaceNameErr" style="display:none"></div></div>' +
        '<div class="field"><label>空间描述</label><textarea class="textarea" id="newSpaceDesc" style="min-height:60px" placeholder="空间用途与内容范围说明"></textarea></div>' +
        '<div class="field"><label>可见属性<span class="req">*</span></label><div class="radio-cards"><label class="radio-card active" style="cursor:pointer"><div class="rc-title"><input type="radio" name="newSpaceVis" value="internal_dealer" checked> 内部 + 对外版</div><div class="rc-desc">空间内可发布对外版文档，经销商可见对外版</div></label><label class="radio-card" style="cursor:pointer"><div class="rc-title"><input type="radio" name="newSpaceVis" value="internal"> 仅内部</div><div class="rc-desc">经销商不可见该空间</div></label></div></div>' +
        '<div class="field"><label>空间负责人</label><select class="select" id="newSpaceOwner">' + AW.options(AW.store.users.filter(u => u.domain === 'internal').map(u => ({ value: u.id, label: u.name + '（' + u.orgName + '，' + AW.roleNames(u.roles) + '）' })), 'u-zhou') + '</select></div>' +
        '<div class="hint">说明：新建空间后可在「目录分类与模板」中维护分类，在空间内上传文档；空间管理需系统管理员 / 知识管理员权限。</div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="space-create-submit" data-testid="space-create-submit">创建空间</button>'
    });
  };
  AW.actions['space-create-submit'] = function () {
    const name = (AW.val('newSpaceName') || '').trim();
    const desc = (AW.val('newSpaceDesc') || '').trim();
    const visEl = document.querySelector('input[name="newSpaceVis"]:checked');
    const vis = visEl ? visEl.value : 'internal_dealer';
    const ownerId = AW.val('newSpaceOwner') || 'u-zhou';
    const errEl = document.getElementById('newSpaceNameErr');
    if (name.length < 2 || name.length > 30) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请输入 2–30 个字的空间名称'; } return; }
    if (AW.store.spaces.some(s => s.name === name)) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '已存在同名空间，请修改名称'; } return; }
    const owner = AW.getUser(ownerId);
    const colors = ['#2563eb', '#0e9f6e', '#7c3aed', '#0e7490', '#b45309'];
    const sp = {
      id: AW.uid('sp'), name: name, desc: desc || '暂无描述', descDealer: vis === 'internal' ? '' : (desc || name + ' 对外资料'), icon: 'doc', color: colors[AW.store.spaces.length % colors.length],
      ownerId: ownerId, ownerName: owner ? owner.name : '周敏', orgName: owner ? owner.orgName : '总部·渠道运营部', visibility: vis,
      visibilityLabel: vis === 'internal' ? '仅内部' : '内部 + 对外版', updatedAt: AW.TODAY, status: 'active'
    };
    AW.store.spaces.push(sp);
    AW.ui.spaces.selectedSpaceId = sp.id; AW.ui.spaces.categoryId = 'all'; AW.ui.spaces.q = ''; AW.ui.spaces.status = 'all'; AW.ui.spaces.tag = 'all';
    AW.audit('文档', '新建空间', '空间：' + name, '成功', '可见属性：' + sp.visibilityLabel + '；负责人：' + sp.ownerName);
    AW.closeModal();
    AW.toast('空间「' + name + '」已创建', 'success');
    AW.render();
  };

  /* ============================================================
   * P04 目录分类与模板
   * ============================================================ */
  function catalogTree(spaceId, parentId, selected, counts) {
    const cats = AW.childCategories(spaceId, parentId);
    if (!cats.length) return '';
    return '<div class="tree' + (parentId ? ' tree-children' : '') + '">' + cats.map(c => {
      return '<button class="tree-node' + (selected === c.id ? ' active' : '') + '" data-action="cat-select" data-id="' + c.id + '" data-testid="cat-node-' + c.id + '"><span>' + esc(c.name) + '</span><span class="cnt">' + (counts[c.id] || 0) + '</span></button>' + catalogTree(spaceId, c.id, selected, counts);
    }).join('') + '</div>';
  }
  function catalogDocCount(catId) {
    return AW.store.docs.filter(d => d.categoryId === catId).length;
  }
  AW.beforeRender['catalog'] = function () {
    const c = AW.ui.catalog;
    if (!AW.getSpace(c.spaceId)) c.spaceId = AW.store.spaces.length ? AW.store.spaces[0].id : null;
    if (c.catId && !AW.getCategory(c.catId)) c.catId = null;
  };
  AW.pageRenderers['catalog'] = function () {
    const canCat = AW.can('catalog:manage'), canTag = AW.can('tag:manage'), canTpl = AW.can('template:manage');
    const tab = AW.ui.tabs.catalog;
    const tabs = AW.tabBar('catalog', [{ id: 'tree', label: '目录分类' }, { id: 'tags', label: '标签管理' }, { id: 'templates', label: '文档模板' }]);
    let body = '';
    if (tab === 'tree') {
      const c = AW.ui.catalog;
      const space = AW.getSpace(c.spaceId) || AW.store.spaces[0];
      const cats = AW.store.categories.filter(x => x.spaceId === space.id);
      const counts = {};
      cats.forEach(x => { counts[x.id] = catalogDocCount(x.id); });
      const selected = c.catId ? AW.getCategory(c.catId) : null;
      const spaceChips = AW.store.spaces.map(s => '<button class="chip' + (s.id === space.id ? ' active' : '') + '" data-action="cat-space-select" data-id="' + s.id + '">' + esc(s.name) + '</button>').join('');
      let detail = '';
      if (selected) {
        const children = AW.childCategories(space.id, selected.id);
        const docs = AW.store.docs.filter(d => d.categoryId === selected.id);
        detail = '<div class="card"><div class="card-head"><div><h3 class="card-title">' + esc(selected.name) + '</h3><p class="card-sub">路径：' + esc(space.name + ' / ' + AW.categoryPath(selected.id).join(' / ')) + ' · 层级：第 ' + AW.categoryPath(selected.id).length + ' 级 · 文档 ' + docs.length + ' 篇</p></div>' +
          (canCat ? '<div class="inline-actions"><button class="btn btn-sm btn-primary" data-action="cat-add" data-parent="' + selected.id + '" data-testid="cat-add-child">＋ 新增子分类</button><button class="btn btn-sm" data-action="cat-rename" data-testid="cat-rename">重命名</button><button class="btn btn-sm btn-danger" data-action="cat-delete" data-testid="cat-delete">删除</button></div>' : '<span class="badge badge-gray">只读</span>') + '</div><div class="card-body">' +
          '<div class="small muted" style="font-weight:650;margin-bottom:6px">子分类（' + children.length + '）</div>' +
          (children.length ? '<div class="rank-list">' + children.map(ch => '<div class="gov-item"><div><span style="font-weight:650">' + esc(ch.name) + '</span> <span class="small muted">· ' + catalogDocCount(ch.id) + ' 篇文档</span></div><button class="btn btn-xs" data-action="cat-select" data-id="' + ch.id + '">查看</button></div>').join('') + '</div>' : '<p class="small muted">暂无子分类</p>') +
          '<div class="divider"></div><div class="small muted" style="font-weight:650;margin-bottom:6px">分类下文档（' + docs.length + '）</div>' +
          (docs.length ? '<div class="table-wrap"><table class="table compact"><thead><tr><th>文档</th><th>状态</th><th>可见范围</th><th>负责人</th><th>更新时间</th><th>操作</th></tr></thead><tbody>' + docs.map(d => '<tr><td><button class="t-title" data-action="open-doc" data-id="' + d.id + '">' + esc(d.title) + '</button></td><td>' + AW.statusBadge(d) + '</td><td>' + AW.visBadge(d) + '</td><td>' + esc(d.ownerName) + '</td><td>' + esc(d.updatedAt) + '</td><td><button class="btn btn-xs" data-action="open-doc" data-id="' + d.id + '">查看</button></td></tr>').join('') + '</tbody></table></div>' : '<p class="small muted">该分类下暂无文档</p>') +
          '</div></div>';
      } else {
        detail = '<div class="card"><div class="card-head"><div><h3 class="card-title">' + esc(space.name) + ' · 一级分类</h3><p class="card-sub">选择左侧分类节点查看详情，或新增一级分类</p></div>' +
          (canCat ? '<button class="btn btn-sm btn-primary" data-action="cat-add" data-parent="" data-testid="cat-add-root">＋ 新增一级分类</button>' : '<span class="badge badge-gray">只读</span>') + '</div><div class="card-body">' +
          AW.empty('🗂️', '请选择左侧分类节点', '目录分类用于组织空间内的文档；同一空间同级分类不可重名，最多支持 4 级。<br>点击「新增一级分类」创建根分类。') + '</div></div>';
      }
      body = '<div class="card" style="margin-bottom:12px"><div class="card-body tight"><div class="toolbar" style="margin-bottom:0"><span class="small muted" style="font-weight:650">选择空间：</span>' + spaceChips + '</div></div></div>' +
        '<div class="space-explorer"><div class="explorer-pane"><div class="pane-head"><span>分类树</span><span class="small muted">' + cats.length + ' 个分类</span></div><div class="pane-body"><div class="tree tree-sm">' + (cats.length ? catalogTree(space.id, null, c.catId, counts) : '<p class="small muted">暂无分类，点击右侧新增</p>') + '</div></div></div>' + detail + '</div>';
    } else if (tab === 'tags') {
      const rows = AW.store.tags.map(t => {
        const cnt = AW.store.docs.filter(d => (d.tags || []).includes(t.name)).length;
        return '<tr data-testid="tag-row-' + t.id + '"><td><span class="tag">' + esc(t.name) + '</span></td><td>' + esc(t.group) + '</td><td>' + cnt + '</td><td>' + (t.status === 'enabled' ? '<span class="badge badge-green">启用</span>' : '<span class="badge badge-gray">已停用</span>') + '</td><td class="t-actions">' + (canTag ? '<button class="btn btn-xs" data-action="tag-toggle" data-id="' + t.id + '">' + (t.status === 'enabled' ? '停用' : '启用') + '</button>' : '<span class="small muted">只读</span>') + '</td></tr>';
      }).join('');
      body = '<div class="card"><div class="card-head"><div><h3 class="card-title">标签库</h3><p class="card-sub">标签用于筛选、检索与推荐；单篇文档最多 8 个标签；停用后不可新选但保留历史关联。</p></div>' + (canTag ? '<button class="btn btn-primary btn-sm" data-action="tag-add" data-testid="tag-add-btn">＋ 新增标签</button>' : '<span class="badge badge-gray">只读</span>') + '</div><div class="card-body"><div class="table-wrap"><table class="table" data-testid="tag-table"><thead><tr><th>标签</th><th>分组</th><th>关联文档数</th><th>状态</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
    } else {
      const cards = AW.store.templates.map(t => '<div class="card" data-testid="tpl-card-' + t.id + '"><div class="card-body"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div style="font-size:14.5px;font-weight:750">' + esc(t.name) + '</div><div class="small muted" style="margin-top:3px;line-height:1.55">' + esc(t.desc) + '</div></div><span class="badge badge-blue">使用 ' + t.used + ' 次</span></div>' +
        '<div style="margin-top:9px" class="cap-list">' + t.fields.map(f => '<span class="tag">' + esc(f) + '</span>').join('') + '</div>' +
        '<div class="row" style="margin-top:10px;justify-content:space-between"><span class="small muted">负责人：' + esc(t.owner) + ' · 更新于 ' + esc(t.updatedAt) + '</span><div class="inline-actions"><button class="btn btn-xs" data-action="tpl-preview" data-id="' + t.id + '" data-testid="tpl-preview-' + t.id + '">预览</button><button class="btn btn-xs btn-soft" data-action="tpl-use" data-id="' + t.id + '">使用模板</button></div></div>' +
        '</div></div>').join('');
      body = '<div class="card" style="margin-bottom:12px"><div class="card-body tight"><div class="toolbar" style="margin-bottom:0"><span class="small muted" style="font-weight:650">文档模板</span><span class="small muted">选择模板可快速生成标准正文骨架，保证同类文档结构一致。</span><span class="spacer"></span>' + (canTpl ? '<button class="btn btn-primary btn-sm" data-action="tpl-new" data-testid="tpl-new-btn">＋ 新建模板</button>' : '<span class="badge badge-gray">只读</span>') + '</div></div></div><div class="grid grid-2">' + cards + '</div>';
    }
    return AW.pageHead('目录分类与模板', '维护知识分类树、标签库与文档模板，保证内容组织一致、可检索、可复用。仅知识管理员与管理员可用。') + tabs + body;
  };
  AW.actions['cat-space-select'] = function (el) { AW.ui.catalog.spaceId = el.dataset.id; AW.ui.catalog.catId = null; AW.render(); };
  AW.actions['cat-select'] = function (el) { AW.ui.catalog.catId = el.dataset.id; AW.render(); };
  AW.actions['cat-add'] = function (el) {
    const parentId = el.dataset.parent || '';
    AW.ui.catalog.modal = { mode: 'add', parentId: parentId || null };
    const space = AW.getSpace(AW.ui.catalog.spaceId);
    const parentName = parentId ? (AW.getCategory(parentId) || {}).name : '（一级分类）';
    AW.openModal({
      title: '新增分类', sub: '所属空间：' + space.name + ' · 上级：' + parentName, size: 'sm', testid: 'cat-modal',
      body: '<div class="field"><label>分类名称<span class="req">*</span></label><input class="input" id="catNameInput" placeholder="2–20 字" data-testid="cat-name-input"><div class="error-text" id="catNameErr" style="display:none"></div></div><div class="hint">同一空间同级分类不可重名；最多 4 级。</div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="cat-save" data-testid="cat-save-btn">保存</button>'
    });
  };
  AW.actions['cat-rename'] = function () {
    const c = AW.getCategory(AW.ui.catalog.catId);
    if (!c) return;
    AW.ui.catalog.modal = { mode: 'rename', id: c.id };
    AW.openModal({
      title: '重命名分类', size: 'sm', testid: 'cat-modal',
      body: '<div class="field"><label>分类名称<span class="req">*</span></label><input class="input" id="catNameInput" value="' + esc(c.name) + '" data-testid="cat-name-input"><div class="error-text" id="catNameErr" style="display:none"></div></div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="cat-save" data-testid="cat-save-btn">保存</button>'
    });
  };
  AW.actions['cat-save'] = function () {
    const modal = AW.ui.catalog.modal || {};
    const name = (AW.val('catNameInput') || '').trim();
    const errEl = document.getElementById('catNameErr');
    const spaceId = AW.ui.catalog.spaceId;
    if (name.length < 2 || name.length > 20) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请输入 2–20 个字的分类名称'; } return; }
    if (modal.mode === 'add') {
      const parentId = modal.parentId || null;
      if (parentId) {
        const depth = AW.categoryPath(parentId).length;
        if (depth >= 4) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '最多支持 4 级分类，当前已满'; } return; }
      }
      if (AW.store.categories.some(c => c.spaceId === spaceId && (c.parentId || null) === parentId && c.name === name)) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '同一空间同级已存在同名分类，请修改名称'; } return; }
      const cat = { id: AW.uid('cat'), spaceId: spaceId, name: name, parentId: parentId };
      AW.store.categories.push(cat);
      AW.ui.catalog.catId = cat.id;
      AW.audit('文档', '新增目录分类', '分类：' + name, '成功', '所属空间：' + (AW.getSpace(spaceId) || {}).name);
      AW.closeModal(); AW.toast('分类「' + name + '」已创建', 'success'); AW.render();
    } else {
      const c = AW.getCategory(modal.id);
      if (!c) return;
      const dup = AW.store.categories.some(x => x.id !== c.id && x.spaceId === spaceId && (x.parentId || null) === (c.parentId || null) && x.name === name);
      if (dup) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '同一空间同级已存在同名分类，请修改名称'; } return; }
      const old = c.name; c.name = name;
      AW.audit('文档', '重命名分类', '分类：' + old + ' → ' + name, '成功', '');
      AW.closeModal(); AW.toast('分类已重命名为「' + name + '」', 'success'); AW.render();
    }
  };
  AW.actions['cat-delete'] = function () {
    const c = AW.getCategory(AW.ui.catalog.catId);
    if (!c) return;
    const docCount = catalogDocCount(c.id);
    const childCount = AW.childCategories(c.spaceId, c.id).length;
    if (docCount > 0 || childCount > 0) {
      AW.openModal({ title: '无法删除该分类', size: 'sm', testid: 'cat-blocked-modal', body: '<div class="banner banner-warn"><span>⚠️</span><div>该分类' + (docCount ? '下仍有 <b>' + docCount + '</b> 篇文档' : '') + (docCount && childCount ? '，且' : '') + (childCount ? '包含 <b>' + childCount + '</b> 个子分类' : '') + '，请先迁移文档与子分类后再删除。</div></div><p class="small muted">这是为了避免误删导致文档失去归属；可在文档详情中编辑所属目录，或先删除空子分类。</p>', footer: '<button class="btn btn-primary" data-action="modal-close">知道了</button>' });
      return;
    }
    AW.confirm({ title: '删除分类', message: '确认删除空分类「' + c.name + '」？删除后不可恢复。', okText: '确认删除', okClass: 'btn-danger', onOk: function () {
      AW.store.categories = AW.store.categories.filter(x => x.id !== c.id);
      AW.ui.catalog.catId = null;
      AW.audit('文档', '删除目录分类', '分类：' + c.name, '成功', '空分类删除');
      AW.toast('分类已删除', 'success'); AW.render();
    } });
  };
  AW.actions['tag-add'] = function () {
    AW.openModal({
      title: '新增标签', size: 'sm', testid: 'tag-modal',
      body: '<div class="field"><label>标签名称<span class="req">*</span></label><input class="input" id="newTagName" placeholder="如：区域政策" data-testid="new-tag-name"><div class="error-text" id="newTagErr" style="display:none"></div></div><div class="field"><label>分组</label><select class="select" id="newTagGroup">' + AW.options([{ value: '产品', label: '产品' }, { value: '政策', label: '政策' }, { value: '流程', label: '流程' }, { value: '售后', label: '售后' }, { value: '其他', label: '其他' }], '其他') + '</select></div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="tag-save" data-testid="tag-save-btn">保存</button>'
    });
  };
  AW.actions['tag-save'] = function () {
    const name = (AW.val('newTagName') || '').trim();
    const group = AW.val('newTagGroup') || '其他';
    const errEl = document.getElementById('newTagErr');
    if (!name) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请输入标签名称'; } return; }
    if (AW.store.tags.some(t => t.name === name)) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '该标签已存在，请勿重复添加'; } return; }
    AW.store.tags.push({ id: AW.uid('tag'), name: name, group: group, status: 'enabled' });
    AW.audit('文档', '新增标签', '标签：' + name, '成功', '分组：' + group);
    AW.closeModal(); AW.toast('标签「' + name + '」已添加', 'success'); AW.render();
  };
  AW.actions['tag-toggle'] = function (el) {
    const t = AW.store.tags.find(x => x.id === el.dataset.id);
    if (!t) return;
    t.status = t.status === 'enabled' ? 'disabled' : 'enabled';
    AW.audit('文档', t.status === 'enabled' ? '启用标签' : '停用标签', '标签：' + t.name, '成功', '');
    AW.toast('标签「' + t.name + '」已' + (t.status === 'enabled' ? '启用' : '停用'), 'success');
    AW.render();
  };
  AW.actions['tpl-preview'] = function (el) {
    const t = AW.store.templates.find(x => x.id === el.dataset.id);
    if (!t) return;
    AW.openModal({
      title: '模板预览：' + t.name, sub: t.desc, size: 'lg', testid: 'tpl-preview-modal',
      body: '<div class="small muted" style="font-weight:650;margin-bottom:6px">预置字段</div><div class="cap-list" style="margin-bottom:12px">' + t.fields.map(f => '<span class="tag">' + esc(f) + '</span>').join('') + '</div><div class="small muted" style="font-weight:650;margin-bottom:6px">正文骨架</div><pre class="mono" style="white-space:pre-wrap;background:#f8fafc;border:1px solid var(--border);border-radius:9px;padding:11px;line-height:1.7;margin:0">' + esc(t.body) + '</pre>',
      footer: '<button class="btn" data-action="modal-close">关闭</button><button class="btn btn-primary" data-action="tpl-use" data-id="' + t.id + '">使用该模板</button>'
    });
  };
  AW.actions['tpl-use'] = function (el) {
    AW.closeModal();
    AW.ui.upload = { draft: null, errors: {}, scan: null, sourceId: 'new', mode: 'edit', fileName: '' };
    AW.go('doc-upload', { template: el.dataset.id });
  };
  AW.actions['tpl-new'] = function () {
    AW.openModal({
      title: '新建文档模板', size: 'sm', testid: 'tpl-modal',
      body: '<div class="field"><label>模板名称<span class="req">*</span></label><input class="input" id="newTplName" placeholder="如：区域政策通知" data-testid="new-tpl-name"></div><div class="field"><label>适用说明</label><input class="input" id="newTplDesc" placeholder="适用场景与文档类型"></div><div class="field"><label>预置字段（逗号分隔）</label><input class="input" id="newTplFields" placeholder="政策名称, 适用区域, 生效日期, 政策条款"><div class="error-text" id="newTplErr" style="display:none"></div></div><div class="hint">新建后模板会自动生成包含这些字段的正文骨架。</div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="tpl-save" data-testid="tpl-save-btn">保存</button>'
    });
  };
  AW.actions['tpl-save'] = function () {
    const name = (AW.val('newTplName') || '').trim();
    const desc = (AW.val('newTplDesc') || '').trim();
    const fields = (AW.val('newTplFields') || '').split(/[,，]/).map(s => s.trim()).filter(Boolean);
    const errEl = document.getElementById('newTplErr');
    if (!name) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请填写模板名称'; } return; }
    if (!fields.length) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请至少填写一个预置字段'; } return; }
    const body = fields.map((f, i) => '一、' + f + '\n（请填写' + f + '）').join('\n\n');
    const u = AW.currentUser();
    AW.store.templates.push({ id: AW.uid('tpl'), name: name, desc: desc || '自定义模板', fields: fields, used: 0, owner: u ? u.name : '周敏', updatedAt: AW.TODAY, body: body });
    AW.audit('文档', '新建文档模板', '模板：' + name, '成功', '字段：' + fields.join('、'));
    AW.closeModal(); AW.toast('模板「' + name + '」已创建', 'success'); AW.render();
  };

  /* ============================================================
   * P05 文档详情
   * ============================================================ */
  AW.beforeRender['doc-detail'] = function (params) {
    const user = AW.currentUser();
    if (!user) return;
    if (!params.id) {
      const docs = AW.visibleDocs(user).filter(d => ['published', 'expired'].includes(d.status)).sort((a, b) => b.views - a.views);
      if (docs.length) params.id = docs[0].id;
    }
    const doc = params.id ? AW.getDoc(params.id) : null;
    if (params.id && (!doc || !AW.visibleDoc(doc, user))) AW.logDenied('doc-detail?id=' + params.id);
  };
  function deniedDocHtml() {
    const user = AW.currentUser();
    return '<div class="forbidden" data-testid="doc-denied"><div class="lock">🔒</div><h2>文档不存在或你无权访问</h2>' +
      '<p>该文档不存在，或当前视角「' + esc(user ? user.name + ' · ' + AW.roleNames(user.roles) : '') + '」没有查看权限。为避免信息泄露，系统不区分「不存在」与「无权限」。</p>' +
      '<div class="inline-actions" style="justify-content:center">' +
      '<button class="btn" data-action="go-spaces">返回知识空间</button>' +
      (user && user.domain === 'dealer' ? '<button class="btn btn-primary" data-action="go-workbench">返回经销商工作台</button>' : '<button class="btn btn-primary" data-action="doc-request-access">申请访问权限</button><button class="btn" data-action="go-workbench">返回工作台</button>') +
      '</div><p class="small muted" style="margin-top:14px">已记录越权访问拦截事件；如需访问请联系' + (user && user.domain === 'dealer' ? '渠道运营经理' : '知识管理员或文档负责人') + '。</p></div>';
  }
  AW.pageRenderers['doc-detail'] = function (params) {
    const user = AW.currentUser();
    let doc = params.id ? AW.getDoc(params.id) : null;
    if (!doc) {
      return AW.pageHead('文档详情', '查看文档正文、版本、标签、权限摘要与有效期。') + (params.id ? deniedDocHtml() : AW.empty('📄', '请选择一篇文档', '从知识空间、全文检索或工作台进入文档详情。', '<button class="btn btn-primary" data-action="go-spaces">前往知识空间</button>'));
    }
    if (!AW.visibleDoc(doc, user)) {
      return AW.pageHead('文档详情', '查看文档正文、版本、标签、权限摘要与有效期。') + deniedDocHtml();
    }
    const space = AW.getSpace(doc.spaceId) || {};
    const catPath = AW.categoryPath(doc.categoryId);
    const canManage = AW.can('doc:version');
    const canEdit = AW.can('doc:edit') || (doc.ownerId === user.id && ['draft', 'rejected'].includes(doc.status));
    const fav = AW.isFavorite(doc.id);
    const subbed = (AW.store.subscriptions[user.id] || []).includes(doc.id);
    const daysLeft = AW.daysUntil(doc.expireAt);
    let banner = '';
    if (doc.status === 'expired') banner = '<div class="banner banner-danger" data-testid="expired-banner"><span>⏰</span><div><b>本文件已过期</b>（有效期至 ' + esc(doc.expireAt) + '）。内容可能已不适用，请以最新发布版本为准，或联系负责人（' + esc(doc.ownerName) + '）获取更新。</div></div>';
    else if (doc.status === 'published' && daysLeft != null && daysLeft >= 0 && daysLeft <= 30) banner = '<div class="banner banner-warn" data-testid="expiry-banner"><span>⏳</span><div><b>即将到期</b>：本文件将于 ' + esc(doc.expireAt) + ' 到期（剩 ' + daysLeft + ' 天），请负责人及时复审或更新。</div></div>';
    if (doc.status === 'pending') banner += '<div class="banner banner-info"><span>ℹ️</span><div>该文档正在审批中（审批单 ' + esc(doc.approvalId || '') + '），审批通过后对外/对内可见。</div></div>';
    if (doc.status === 'draft') banner += '<div class="banner banner-info"><span>📝</span><div>草稿状态：仅本人与管理员可见，提交审批并通过后才会进入检索与问答。</div></div>';
    if (doc.status === 'rejected') banner += '<div class="banner banner-danger"><span>↩️</span><div>该文档已被驳回，请修改后重新提交审批。</div></div>';

    const downloadBtn = doc.visibility === 'confidential'
      ? '<button class="btn" disabled title="机密文档下载需外发审批" data-testid="doc-download-btn">⬇ 下载（需审批）</button>'
      : '<button class="btn" data-action="doc-download" data-id="' + doc.id + '" data-testid="doc-download-btn">⬇ 下载</button>';
    const shareBlocked = (doc.visibility === 'confidential') || (doc.visibility === 'internal' && !canManage);
    const shareBtn = shareBlocked
      ? '<button class="btn" disabled title="' + (doc.visibility === 'confidential' ? '机密文档不可对外分享' : '内部文档不可对外分享') + '" data-testid="doc-share-btn">🔗 分享（受限）</button>'
      : '<button class="btn" data-action="doc-share" data-id="' + doc.id + '" data-testid="doc-share-btn">🔗 分享</button>';

    const bodyHtml = (doc.body || []).map(b => '<div class="doc-body-sec"><h3>' + esc(b.h) + '</h3><p>' + esc(b.p) + '</p></div>').join('');
    const grants = doc.grants || [];
    const grantRows = grants.map((g, i) => {
      const expired = g.expireAt && g.expireAt < AW.TODAY;
      return '<div class="permission-row"><div><div class="grant-subject">' + esc(AW.grantSubjectLabel(g)) + '</div><div class="grant-meta">' + esc(g.level) + ' · ' + esc(g.source || '文档级') + ' · ' + (g.expireAt ? '有效期至 ' + esc(g.expireAt) : '永久有效') + (g.approvalNo ? ' · 审批单 ' + esc(g.approvalNo) : '') + '</div></div><div class="inline-actions">' + (expired ? '<span class="badge badge-gray">已过期</span>' : '<span class="badge badge-green">生效中</span>') + (canManage && g.source !== '继承空间' ? '<button class="btn btn-xs btn-ghost" data-action="doc-grant-remove" data-idx="' + i + '">移除</button>' : '') + '</div></div>';
    }).join('');

    const versions = doc.versions && doc.versions.length ? doc.versions : [{ version: doc.version, author: doc.ownerName, date: doc.updatedAt, note: '当前版本', current: true }];
    const verHtml = versions.map((v, i) => '<div class="version-item' + (v.current ? ' current' : '') + '"><div class="v-dot"></div><div class="v-main"><div class="v-head">' + esc(v.version) + (v.current ? ' <span class="badge badge-blue">当前</span>' : '') + '</div><div class="v-note">' + esc(v.note || '') + '</div><div class="v-meta">' + esc(v.author || '') + ' · ' + esc(v.date || '') + '</div>' +
      '<div class="inline-actions" style="margin-top:5px"><button class="btn btn-xs" data-action="version-compare" data-id="' + doc.id + '" data-version="' + esc(v.version) + '" data-testid="version-compare-' + esc(v.version) + '">对比当前版本</button>' + (canManage && !v.current ? '<button class="btn btn-xs" data-action="version-restore" data-id="' + doc.id + '" data-version="' + esc(v.version) + '">回滚到此版本</button>' : '') + '</div></div></div>').join('');

    const tagHtml = (doc.tags || []).map(t => '<span class="tag">' + esc(t) + (canManage ? '<button class="tag-remove" data-action="doc-tag-remove" data-tag="' + esc(t) + '" title="移除标签">×</button>' : '') + '</span>').join('');

    return '<div class="breadcrumb"><button class="link" data-action="go-spaces">知识空间</button><span class="sep">/</span><span>' + esc(space.name || '') + '</span><span class="sep">/</span><span>' + esc(catPath.join(' / ') || '未分类') + '</span></div>' +
      banner +
      '<div class="two-col">' +
      '<div><div class="card"><div class="card-body">' +
      '<div class="row" style="justify-content:space-between;align-items:flex-start"><div style="flex:1;min-width:240px"><h1 style="font-size:20px;font-weight:780;margin:0 0 8px;letter-spacing:-0.01em">' + esc(doc.title) + '</h1>' +
      '<div class="inline-actions">' + AW.typeBadge(doc.type) + '<span class="badge badge-blue">' + esc(doc.version) + '</span>' + AW.statusBadge(doc) + AW.visBadge(doc) + AW.expiryBadge(doc) + '</div></div>' +
      '<div class="inline-actions" style="align-items:center">' +
      '<button class="btn ' + (fav ? 'btn-soft' : '') + '" data-action="doc-favorite" data-id="' + doc.id + '" data-testid="doc-favorite-btn">' + (fav ? '★ 已收藏' : '☆ 收藏') + '</button>' +
      '<button class="btn ' + (subbed ? 'btn-soft' : '') + '" data-action="doc-subscribe" data-id="' + doc.id + '" data-testid="doc-subscribe-btn">' + (subbed ? '🔔 已订阅' : '🔔 订阅') + '</button>' +
      downloadBtn + shareBtn +
      (canEdit ? '<button class="btn" data-action="doc-edit" data-id="' + doc.id + '" data-testid="doc-edit-btn">✏️ 编辑</button>' : '') +
      '</div></div>' +
      '<div class="meta-grid" style="margin-top:12px"><div class="meta-item"><div class="k">负责人 / 组织</div><div class="v">' + esc(doc.ownerName) + ' · ' + esc(doc.ownerOrg || '') + '</div></div><div class="meta-item"><div class="k">更新时间</div><div class="v">' + esc(doc.updatedAt) + '</div></div><div class="meta-item"><div class="k">访问量 / 下载量</div><div class="v">' + doc.views + ' 次浏览 · ' + doc.downloads + ' 次下载</div></div><div class="meta-item"><div class="k">有效期至</div><div class="v">' + esc(doc.expireAt || '长期有效') + (daysLeft != null ? '（' + (daysLeft >= 0 ? '剩 ' + daysLeft + ' 天' : '已过期 ' + Math.abs(daysLeft) + ' 天') + '）' : '') + '</div></div></div>' +
      '<div class="divider"></div>' +
      '<p style="font-size:13px;color:#41506b;line-height:1.7;background:#f8fafc;border-radius:8px;padding:9px 11px;margin:0 0 14px"><b>摘要：</b>' + esc(doc.summary || '暂无摘要') + '</p>' +
      '<div data-testid="doc-body">' + bodyHtml + '</div>' +
      '</div></div></div>' +
      '<div class="stack">' +
      '<div class="card"><div class="card-head"><h3 class="card-title">文档信息</h3></div><div class="card-body">' +
      '<div class="kv-row"><span class="k">目录路径</span><span class="v">' + esc(space.name + ' / ' + catPath.join(' / ')) + '</span></div>' +
      '<div class="kv-row"><span class="k">标签</span><span class="v"><div class="cap-list">' + (tagHtml || '<span class="small muted">暂无标签</span>') + '</div>' + (canManage ? '<div class="inline-actions" style="margin-top:6px"><input class="input sm" id="docTagInput" placeholder="新增标签" style="max-width:140px" data-testid="doc-tag-input"><button class="btn btn-xs" data-action="doc-tag-add">添加</button></div>' : '') + '</span></div>' +
      '<div class="kv-row"><span class="k">有效期</span><span class="v">' + esc(doc.expireAt || '长期有效') + ' · 提前 ' + (doc.remindDays || 30) + ' 天提醒</span></div>' +
      '<div class="kv-row"><span class="k">敏感扫描</span><span class="v"><span class="badge badge-green">通过</span></span></div>' +
      '</div></div>' +
      '<div class="card"><div class="card-head"><h3 class="card-title">权限摘要</h3>' + (AW.can('permission:grant') ? '<button class="btn btn-ghost btn-sm" data-action="doc-open-permission" data-id="' + doc.id + '">权限管理 →</button>' : '') + '</div><div class="card-body">' +
      '<div class="small muted" style="margin-bottom:6px">继承空间权限：<b>' + esc(space.name || '') + '</b>（' + esc(space.visibilityLabel || '') + '）</div>' +
      (grantRows || '<div class="small muted" style="padding:6px 0">未配置文档级授权，仅继承空间权限。</div>') +
      (canManage ? '<div class="hint">文档级授权可追加或收紧，但不能突破密级与身份域（内部文档不可授予经销商域）。</div>' : '') +
      '</div></div>' +
      '<div class="card"><div class="card-head"><h3 class="card-title">版本历史（' + versions.length + '）</h3></div><div class="card-body" data-testid="version-list">' + verHtml + '</div></div>' +
      '</div></div>';
  };
  AW.actions['go-spaces'] = function () { AW.go('spaces'); };
  AW.actions['doc-edit'] = function (el) { AW.go('doc-upload', { id: el.dataset.id }); };
  AW.actions['doc-request-access'] = function () {
    const user = AW.currentUser();
    const docId = AW.state.params.id || '';
    AW.audit('权限', '提交权限申请', '文档：' + docId, '成功', '申请人：' + (user ? user.name : '') + '（演示）');
    AW.toast('权限申请已提交，等待文档负责人与知识管理员审批（演示）', 'success');
  };
  AW.actions['doc-subscribe'] = function (el) {
    const doc = AW.getDoc(el.dataset.id); const user = AW.currentUser();
    if (!doc || !user) return;
    const arr = AW.store.subscriptions[user.id] || (AW.store.subscriptions[user.id] = []);
    const idx = arr.indexOf(doc.id);
    if (idx >= 0) { arr.splice(idx, 1); AW.toast('已取消订阅', 'info'); }
    else { arr.push(doc.id); AW.toast('已订阅「' + doc.title + '」的更新提醒', 'success'); }
    AW.render();
  };
  AW.actions['doc-download'] = function (el) {
    const doc = AW.getDoc(el.dataset.id); const user = AW.currentUser();
    if (!doc || !user) return;
    if (doc.visibility === 'confidential') { AW.toast('机密文档下载需外发审批', 'error'); return; }
    doc.downloads = (doc.downloads || 0) + 1;
    AW.audit('文档', '下载文档', doc.title, '成功', '带水印下载（水印：' + user.name + ' · ' + user.orgName + ' · ' + AW.TODAY + '）');
    AW.toast('已开始下载《' + doc.title + '》（演示：添加水印「' + user.name + ' · ' + user.orgName + ' · ' + AW.TODAY + '」）', 'success');
    AW.render();
  };
  AW.actions['doc-share'] = function (el) {
    const doc = AW.getDoc(el.dataset.id); const user = AW.currentUser();
    if (!doc || !user) return;
    if (doc.visibility === 'confidential') { AW.toast('机密文档不可分享（分享管控）', 'error'); return; }
    if (doc.visibility === 'internal' && !AW.can('doc:version')) { AW.toast('内部文档不可对外分享（分享管控）', 'error'); return; }
    const scopeOptions = doc.visibility === 'dealer'
      ? [{ value: '经销商域', label: '经销商域（仅经销商账号可访问）' }, { value: '内部域', label: '内部域（仅内部员工可访问）' }]
      : [{ value: '内部域', label: '内部域（仅内部员工可访问）' }];
    AW.openModal({
      title: '生成分享链接', sub: '《' + doc.title + '》 · ' + (AW.VIS_LABEL[doc.visibility] || ''), size: 'sm', testid: 'share-modal',
      body: '<div class="field"><label>分享范围<span class="req">*</span></label><select class="select" id="shareScope">' + AW.options(scopeOptions, scopeOptions[0].value) + '</select><div class="hint">策略：内部/机密文档禁止对外分享；对外版文档仅可在经销商域内分享；链接需登录后访问。</div></div>' +
        '<div class="field"><label>链接有效期</label><select class="select" id="shareExpire">' + AW.options([{ value: '7', label: '7 天（默认）' }, { value: '1', label: '1 天' }, { value: '30', label: '30 天' }], '7') + '</select></div>' +
        '<div class="switch-row" style="border-bottom:0;padding-top:4px"><div><div class="sr-title">启用提取码</div><div class="sr-desc">生成 4 位提取码，访问时需输入</div></div><button class="switch" id="sharePwdSwitch" data-action="toggle-switch" data-target="sharePwd" aria-label="启用提取码"></button></div>' +
        '<input type="hidden" id="sharePwd" value="off">',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="doc-share-generate" data-id="' + doc.id + '" data-testid="share-generate-btn">生成链接</button>'
    });
  };
  AW.actions['toggle-switch'] = function (el) {
    const input = document.getElementById(el.dataset.target);
    const on = el.classList.toggle('on');
    if (input) input.value = on ? 'on' : 'off';
  };
  AW.actions['doc-share-generate'] = function (el) {
    const doc = AW.getDoc(el.dataset.id); const user = AW.currentUser();
    if (!doc) return;
    const scope = AW.val('shareScope') || '内部域';
    const expireDays = parseInt(AW.val('shareExpire') || '7', 10);
    const hasPwd = (AW.val('sharePwd') || 'off') === 'on';
    if (doc.visibility === 'dealer' && scope === '公开链接') { AW.toast('不支持公开匿名链接（分享管控）', 'error'); return; }
    const expire = new Date(AW.TODAY + 'T00:00:00'); expire.setDate(expire.getDate() + expireDays);
    const link = { id: AW.uid('sl'), docId: doc.id, docTitle: doc.title, creator: user.name, scope: scope, createdAt: AW.nowStamp(), expireAt: AW.fmtDate(expire) + ' 23:59', views: 0, password: hasPwd ? '是' : '否', status: 'active' };
    AW.store.shareLinks.unshift(link);
    AW.audit('文档', '生成分享链接', '文档：' + doc.title, '成功', '范围：' + scope + '，有效期 ' + expireDays + ' 天，提取码：' + (hasPwd ? '是' : '否'));
    AW.closeModal();
    AW.toast('分享链接已生成（' + scope + '，' + expireDays + ' 天有效' + (hasPwd ? '，含提取码' : '') + '）；可在「安全与分享管控」撤销', 'success');
    AW.render();
  };
  AW.actions['doc-tag-add'] = function () {
    const doc = AW.getDoc(AW.state.params.id); const user = AW.currentUser();
    const val = (AW.val('docTagInput') || '').trim();
    if (!doc || !user) return;
    if (!val) { AW.toast('请输入标签名称', 'warn'); return; }
    doc.tags = doc.tags || [];
    if (doc.tags.includes(val)) { AW.toast('该标签已存在', 'warn'); return; }
    if (doc.tags.length >= 8) { AW.toast('单篇文档最多 8 个标签', 'error'); return; }
    doc.tags.push(val);
    if (!AW.store.tags.some(t => t.name === val)) AW.store.tags.push({ id: AW.uid('tag'), name: val, group: '其他', status: 'enabled' });
    AW.audit('文档', '编辑标签', '文档：' + doc.title, '成功', '新增标签：' + val);
    AW.toast('已添加标签「' + val + '」', 'success');
    AW.render();
  };
  AW.actions['doc-tag-remove'] = function (el) {
    const doc = AW.getDoc(AW.state.params.id);
    if (!doc) return;
    const tag = el.dataset.tag;
    doc.tags = (doc.tags || []).filter(t => t !== tag);
    AW.audit('文档', '编辑标签', '文档：' + doc.title, '成功', '移除标签：' + tag);
    AW.toast('已移除标签「' + tag + '」', 'info');
    AW.render();
  };
  AW.actions['doc-grant-remove'] = function (el) {
    const doc = AW.getDoc(AW.state.params.id);
    if (!doc) return;
    const idx = parseInt(el.dataset.idx, 10);
    const g = (doc.grants || [])[idx];
    if (!g) return;
    AW.confirm({ title: '移除文档级授权', message: '确认移除「' + AW.grantSubjectLabel(g) + '」的「' + g.level + '」授权？移除后立即生效并记录操作日志。', okText: '移除授权', okClass: 'btn-danger', onOk: function () {
      doc.grants.splice(idx, 1);
      AW.audit('权限', '移除文档级授权', '文档：' + doc.title + ' / ' + AW.grantSubjectLabel(g), '成功', '原级别：' + g.level);
      AW.toast('已移除授权', 'success'); AW.render();
    } });
  };
  AW.actions['doc-open-permission'] = function (el) {
    AW.ui.permission.selectedDocId = el.dataset.id;
    AW.ui.tabs.permission = 'resources';
    AW.go('permission');
  };
  AW.actions['version-compare'] = function (el) {
    const doc = AW.getDoc(el.dataset.id);
    if (!doc) return;
    const vName = el.dataset.version;
    const versions = doc.versions && doc.versions.length ? doc.versions : [{ version: doc.version, author: doc.ownerName, date: doc.updatedAt, note: '', current: true }];
    const cur = versions.find(v => v.current) || versions[0];
    const old = versions.find(v => v.version === vName) || cur;
    if (old.version === cur.version) {
      AW.openModal({ title: '版本对比：' + old.version + ' ↔ ' + cur.version, size: 'md', testid: 'compare-modal', body: AW.empty('🟰', '两个版本内容一致，无差异项', '当前选择的版本就是最新版本。'), footer: '<button class="btn btn-primary" data-action="modal-close">关闭</button>' });
      return;
    }
    const fmtDiff = (v, sign, cls) => '<div class="diff-line ' + cls + '">' + sign + ' ' + esc(v.version) + '（' + esc(v.date || '') + '，' + esc(v.author || '') + '）：' + esc(v.note || '无变更说明') + '</div>';
    const body = '<div class="small muted" style="margin-bottom:8px">章节级差异（演示）：对比「' + esc(old.version) + '」与当前版本「' + esc(cur.version) + '」</div>' +
      '<div class="diff-box" data-testid="diff-box">' +
      fmtDiff(old, '−', 'del') + '<div class="diff-line del">− 正文对应章节：旧版本条款 / 参数 / 说明</div>' +
      fmtDiff(cur, '+', 'add') + '<div class="diff-line add">+ 正文对应章节：按版本说明修订后的条款 / 参数 / 说明</div>' +
      '<div class="diff-line same">= 其余章节内容保持一致</div>' +
      '</div>';
    AW.openModal({ title: '版本对比：' + old.version + ' ↔ ' + cur.version, sub: doc.title, size: 'lg', testid: 'compare-modal', body: body, footer: '<button class="btn btn-primary" data-action="modal-close">关闭</button>' });
  };
  AW.actions['version-restore'] = function (el) {
    const doc = AW.getDoc(el.dataset.id);
    if (!doc) return;
    if (doc.visibility === 'dealer' && doc.external && doc.status === 'published') {
      AW.toast('对外版文档回滚需走对外发布审批（方案要求），已阻止直接回滚', 'error');
      return;
    }
    const vName = el.dataset.version;
    AW.confirm({ title: '回滚文档版本', message: '确认将《' + doc.title + '》回滚至 ' + vName + '？系统将生成一个新版本并保留完整历史，操作会记录到操作日志。', okText: '确认回滚', onOk: function () {
      const nv = nextVersion(doc.version);
      doc.versions = doc.versions || [];
      doc.versions.forEach(v => { v.current = false; });
      doc.versions.unshift({ version: nv, author: AW.currentUser().name, date: AW.TODAY, note: '回滚自 ' + vName, current: true });
      doc.version = nv; doc.updatedAt = AW.TODAY;
      AW.audit('文档', '版本回滚', '文档：' + doc.title, '成功', '回滚至 ' + vName + '，生成新版本 ' + nv);
      AW.toast('已回滚至 ' + vName + '，生成新版本 ' + nv, 'success');
      AW.render();
    } });
  };

  /* ============================================================
   * P06 文档上传与编辑
   * ============================================================ */
  function blankDraft(params) {
    const user = AW.currentUser();
    const tpl = params.template ? AW.store.templates.find(t => t.id === params.template) : null;
    const space = params.space ? AW.getSpace(params.space) : null;
    const firstSpace = space || AW.store.spaces[0];
    const cats = firstSpace ? AW.store.categories.filter(c => c.spaceId === firstSpace.id) : [];
    return {
      id: null, title: '', spaceId: firstSpace ? firstSpace.id : '', categoryId: '', templateId: tpl ? tpl.id : '',
      type: '在线文档', summary: '', body: tpl ? tpl.body : '', tags: [], visibility: firstSpace && firstSpace.visibility === 'dealer' ? 'dealer' : 'internal',
      external: !!(firstSpace && firstSpace.visibility === 'dealer'), inherit: true, expireAt: '2027-12-31', remindDays: '30', grants: [], fileName: ''
    };
  }
  function draftFromDoc(doc) {
    return {
      id: doc.id, title: doc.title, spaceId: doc.spaceId, categoryId: doc.categoryId, templateId: '', type: doc.type, summary: doc.summary || '',
      body: bodyToText(doc), tags: (doc.tags || []).slice(), visibility: doc.visibility, external: !!doc.external,
      inherit: !(doc.grants && doc.grants.length), expireAt: doc.expireAt || '2027-12-31', remindDays: String(doc.remindDays || 30), grants: AW.clone(doc.grants || []), fileName: ''
    };
  }
  AW.beforeRender['doc-upload'] = function (params) {
    const user = AW.currentUser();
    if (!user) return;
    const srcId = params.id || 'new';
    if (AW.ui.upload.sourceId !== srcId || !AW.ui.upload.draft) {
      let draft = null;
      if (params.id) {
        const doc = AW.getDoc(params.id);
        const editable = doc && (AW.can('doc:edit') || (doc.ownerId === user.id && ['draft', 'rejected'].includes(doc.status)));
        if (doc && editable) draft = draftFromDoc(doc);
      }
      if (!draft) draft = blankDraft(params);
      AW.ui.upload = { draft: draft, errors: {}, scan: null, sourceId: srcId, mode: 'edit', fileName: '' };
    }
  };
  function validateDraft(d) {
    const errors = {};
    if (!d.title || d.title.trim().length < 2 || d.title.trim().length > 60) errors.title = '请填写文档标题（2–60 字）';
    if (!d.spaceId) errors.spaceId = '请选择所属空间';
    if (!d.categoryId) errors.categoryId = '请选择所属目录';
    const bodyOk = (d.body || '').trim().length >= 10 || (d.type !== '在线文档' && d.fileName);
    if (!bodyOk) errors.body = '请填写正文内容（至少 10 个字），或为非在线文档选择附件文件';
    if (!d.expireAt) errors.expireAt = '请选择有效期';
    if (d.tags && d.tags.length > 8) errors.tags = '最多 8 个标签';
    return errors;
  }
  AW.pageRenderers['doc-upload'] = function () {
    const user = AW.currentUser();
    const up = AW.ui.upload;
    const d = up.draft;
    if (!d) return AW.empty('✏️', '正在加载编辑器…', '');
    const errs = up.errors || {};
    const isEdit = !!d.id;
    const editingDoc = isEdit ? AW.getDoc(d.id) : null;
    const space = AW.getSpace(d.spaceId);
    const catOptions = [{ value: '', label: '请选择目录' }];
    (function flat(spaceId, parentId, prefix) {
      AW.childCategories(spaceId, parentId).forEach(c => {
        catOptions.push({ value: c.id, label: prefix + c.name });
        flat(spaceId, c.id, prefix + c.name + ' / ');
      });
    })(d.spaceId, null, '');
    const spaceOptions = AW.store.spaces.map(s => ({ value: s.id, label: s.name + '（' + s.visibilityLabel + '）' }));
    const tplOptions = [{ value: '', label: '不使用模板' }].concat(AW.store.templates.map(t => ({ value: t.id, label: t.name })));
    const typeOptions = ['在线文档', 'PDF', 'Word', '表格', 'PPT'].map(t => ({ value: t, label: t }));
    const visCards = [
      { val: 'dealer', title: '对外可见', desc: '内部员工 + 经销商可见（需开启对外发布版本，走对外发布审批）' },
      { val: 'internal', title: '仅内部', desc: '仅内部员工可见，经销商不可见' },
      { val: 'restricted', title: '指定范围', desc: '指定组织 / 角色 / 用户可见（文档级授权）' },
      { val: 'confidential', title: '机密', desc: '仅指定人员 + 安全管理员可见，下载/外发需审批' }
    ].map(v => '<div class="radio-card' + (d.visibility === v.val ? ' active' : '') + '" data-action="upload-visibility" data-val="' + v.val + '" data-testid="upload-vis-' + v.val + '"><div class="rc-title">' + v.title + '</div><div class="rc-desc">' + v.desc + '</div></div>').join('');
    const scan = up.scan;
    let scanHtml = '';
    if (scan) {
      if (scan.level === 'passed') scanHtml = '<div class="banner banner-success" data-testid="scan-result" style="margin-bottom:0"><span>✅</span><div><b>敏感扫描通过</b>：未命中任何敏感规则，可提交审批。</div></div>';
      else {
        const cls = scan.level === 'blocked' ? 'banner-danger' : 'banner-warn';
        const title = scan.level === 'blocked' ? '命中阻断规则，已阻止提交' : scan.level === 'review' ? '命中「转人工」规则，提交后将由安全管理员复核' : scan.level === 'mask' ? '命中脱敏规则，将自动脱敏后提交' : '命中提醒规则，请确认内容';
        scanHtml = '<div class="banner ' + cls + '" data-testid="scan-result" style="margin-bottom:8px"><span>' + (scan.level === 'blocked' ? '⛔' : '⚠️') + '</span><div><b>' + title + '</b><ul style="margin:5px 0 0;padding-left:16px">' + scan.hits.map(h => '<li>' + esc(h.ruleName) + '：' + esc(h.snippet) + '（' + esc(h.action) + '）</li>').join('') + '</ul></div></div>';
      }
    }
    const grantRows = (d.grants || []).map((g, i) => '<div class="permission-row"><div><div class="grant-subject">' + esc(AW.grantSubjectLabel(g)) + '</div><div class="grant-meta">' + esc(g.level) + ' · ' + (g.expireAt ? '有效期至 ' + esc(g.expireAt) : '永久') + '</div></div><button class="btn btn-xs btn-ghost" data-action="upload-grant-remove" data-idx="' + i + '">移除</button></div>').join('');
    const internalOrgs = AW.store.orgs.filter(o => o.type === 'internal' && o.parentId);
    const dealerOrgs = AW.store.orgs.filter(o => o.type === 'external' && o.parentId);
    const users = AW.store.users;
    const subjectOptions = '<optgroup label="内部组织">' + internalOrgs.map(o => '<option value="org:' + o.id + '">组织：' + esc(o.name) + '</option>').join('') + '</optgroup>' +
      '<optgroup label="用户">' + users.map(u => '<option value="user:' + u.id + '">用户：' + esc(u.name) + '（' + esc(u.orgName) + '）</option>').join('') + '</optgroup>' +
      '<optgroup label="经销商组织（仅对外可见文档可选）">' + dealerOrgs.map(o => '<option value="org:' + o.id + '"' + (d.visibility === 'dealer' ? '' : ' disabled') + '>组织：' + esc(o.name) + '（经销商域）</option>').join('') + '</optgroup>';

    return AW.pageHead(isEdit ? '编辑文档：' + d.title : '文档上传与编辑', '按模板创建或编辑文档，配置标签、密级、权限与有效期；提交前自动执行敏感内容扫描，提交后进入审批流。',
      '<button class="btn" data-action="upload-cancel" data-testid="upload-cancel">取消</button>') +
      (isEdit && editingDoc ? '<div class="banner banner-info"><span>ℹ️</span><div>当前为编辑已有文档（' + esc(editingDoc.version) + ' · ' + esc(AW.STATUS_LABEL[editingDoc.status]) + '）。提交后将生成「版本更新」审批单，审批通过前线上版本保持不变。</div></div>' : '') +
      '<div class="two-col"><div class="card"><div class="card-body">' +
      '<div class="field"><label>文档标题<span class="req">*</span></label><input class="input" id="upTitle" data-bind="ui.upload.draft.title" value="' + esc(d.title) + '" placeholder="如：2027 年经销商返利政策" data-testid="upload-title">' + (errs.title ? '<div class="error-text" data-testid="err-title">' + esc(errs.title) + '</div>' : '') + '</div>' +
      '<div class="form-row"><div class="field"><label>所属空间<span class="req">*</span></label><select class="select" id="upSpace" data-change-action="upload-space-change" data-testid="upload-space">' + AW.options(spaceOptions, d.spaceId) + '</select>' + (errs.spaceId ? '<div class="error-text" data-testid="err-space">' + esc(errs.spaceId) + '</div>' : '') + '</div>' +
      '<div class="field"><label>所属目录<span class="req">*</span></label><select class="select" id="upCategory" data-bind="ui.upload.draft.categoryId" data-testid="upload-category">' + AW.options(catOptions, d.categoryId) + '</select>' + (errs.categoryId ? '<div class="error-text" data-testid="err-category">' + esc(errs.categoryId) + '</div>' : '') + '</div></div>' +
      '<div class="form-row"><div class="field"><label>文档模板</label><select class="select" id="upTemplate" data-change-action="upload-template-change"' + (isEdit ? ' disabled' : '') + ' data-testid="upload-template">' + AW.options(tplOptions, d.templateId) + '</select><div class="hint">' + (isEdit ? '编辑已有文档时不可切换模板' : '选择模板将填充正文骨架') + '</div></div>' +
      '<div class="field"><label>文档类型</label><select class="select" id="upType" data-bind="ui.upload.draft.type" data-testid="upload-type">' + AW.options(typeOptions, d.type) + '</select></div></div>' +
      '<div class="field"><label>摘要</label><textarea class="textarea" id="upSummary" style="min-height:62px" data-bind="ui.upload.draft.summary" placeholder="用于列表与检索摘要（≤200 字）" data-testid="upload-summary">' + esc(d.summary) + '</textarea></div>' +
      (d.type !== '在线文档' ? '<div class="field"><label>附件文件（演示模拟上传）</label><div class="row"><span class="tag" data-testid="upload-filename">' + esc(d.fileName || '尚未选择文件') + '</span><button class="btn btn-sm" data-action="upload-sample-file" data-testid="upload-sample-file">选择示例文件</button></div><div class="hint">支持 PDF / DOCX / XLSX / PPTX，单文件 ≤100MB；演示环境不上传真实文件。</div></div>' : '') +
      '<div class="field"><label>' + (d.type === '在线文档' ? '正文<span class="req">*</span>' : '正文内容（用于检索、问答与敏感扫描）<span class="req">*</span>') + '</label><textarea class="textarea" id="upBody" style="min-height:230px" data-bind="ui.upload.draft.body" placeholder="请填写正文内容；可使用「一、章节名」分段" data-testid="upload-body">' + esc(d.body) + '</textarea>' + (errs.body ? '<div class="error-text" data-testid="err-body">' + esc(errs.body) + '</div>' : '') + '<div class="hint">正文将用于全文检索与 RAG 问答引用；敏感词（如「星火计划」「底价」）会在提交前被扫描。</div></div>' +
      '<div class="card" style="box-shadow:none;background:#fbfcfe"><div class="card-head" style="padding:9px 12px"><h3 class="card-title" style="font-size:12.5px">🛡️ 敏感内容扫描</h3><button class="btn btn-sm" data-action="upload-scan" data-testid="upload-scan-btn">立即扫描</button></div><div class="card-body" style="padding:10px 12px">' + (scanHtml || '<div class="hint" style="margin:0">提交审批前将自动扫描；也可先点击「立即扫描」预检。规则：身份证号/银行卡号（阻断）、内部机密代号（阻断）、底价/价格（转人工）、手机号（脱敏）、薪酬关键词（提醒）、客户名单（转人工）。</div>') + '</div></div>' +
      '</div></div>' +
      '<div class="stack">' +
      '<div class="card"><div class="card-head"><h3 class="card-title">标签</h3></div><div class="card-body"><div class="cap-list" style="margin-bottom:7px" data-testid="upload-tags">' + ((d.tags || []).length ? d.tags.map(t => '<span class="tag">' + esc(t) + '<button class="tag-remove" data-action="upload-tag-remove" data-tag="' + esc(t) + '">×</button></span>').join('') : '<span class="small muted">暂无标签</span>') + '</div><div class="inline-actions"><input class="input sm" id="upTagInput" placeholder="输入标签后添加（最多 8 个）" style="flex:1;min-width:120px" data-testid="upload-tag-input"><button class="btn btn-sm" data-action="upload-tag-add" data-testid="upload-tag-add">添加</button></div></div></div>' +
      '<div class="card"><div class="card-head"><h3 class="card-title">密级与可见范围<span class="req">*</span></h3></div><div class="card-body"><div class="radio-cards">' + visCards + '</div>' +
      (d.visibility === 'dealer' ? '<div class="switch-row" style="margin-top:8px;border-bottom:0"><div><div class="sr-title">对外发布版本（externalPublished）</div><div class="sr-desc">开启后经销商可见；需通过对外发布 / 密级变更审批（含安全管理员合规审核）</div></div><button class="switch' + (d.external ? ' on' : '') + '" data-action="upload-toggle-external" data-testid="upload-external-switch" aria-label="对外发布版本"></button></div>' : '') +
      (d.visibility === 'dealer' ? '<div class="banner banner-info" style="margin:8px 0 0;padding:7px 9px"><span>💡</span><div>对外可见文档将进入「对外发布 / 密级变更审批」流程（知识管理员初审 → 内容负责人复审 → 安全管理员合规审核）。</div></div>' : '') +
      (d.visibility === 'confidential' ? '<div class="banner banner-warn" style="margin:8px 0 0;padding:7px 9px"><span>🔒</span><div>机密文档仅指定人员与安全管理员可见；下载 / 外发需审批。请在下方「文档级授权」中指定可见人员。</div></div>' : '') +
      (d.visibility === 'restricted' ? '<div class="banner banner-warn" style="margin:8px 0 0;padding:7px 9px"><span>👥</span><div>指定范围：请在下方「文档级授权」中添加可见的组织 / 角色 / 用户。</div></div>' : '') +
      '</div></div>' +
      '<div class="card"><div class="card-head"><h3 class="card-title">权限与授权</h3></div><div class="card-body">' +
      '<div class="radio-cards"><div class="radio-card' + (d.inherit ? ' active' : '') + '" data-action="upload-inherit" data-val="1" data-testid="upload-inherit-space"><div class="rc-title">继承空间权限</div><div class="rc-desc">跟随所属空间的授权规则</div></div><div class="radio-card' + (!d.inherit ? ' active' : '') + '" data-action="upload-inherit" data-val="0" data-testid="upload-inherit-custom"><div class="rc-title">文档级自定义授权</div><div class="rc-desc">在空间权限外追加文档级授权</div></div></div>' +
      '<div class="divider"></div><div class="small muted" style="font-weight:650;margin-bottom:4px">文档级授权（' + (d.grants || []).length + '）</div>' + (grantRows || '<p class="small muted" style="margin:0 0 6px">暂无文档级授权</p>') +
      '<div class="form-row" style="margin-top:8px"><select class="select sm" id="upGrantSubject" data-testid="upload-grant-subject">' + subjectOptions + '</select><select class="select sm" id="upGrantLevel">' + AW.options([{ value: '查看', label: '权限级别：查看' }, { value: '下载', label: '权限级别：下载' }, { value: '编辑', label: '权限级别：编辑' }, { value: '管理', label: '权限级别：管理' }], '查看') + '</select></div>' +
      '<button class="btn btn-sm" style="margin-top:7px" data-action="upload-grant-add" data-testid="upload-grant-add">＋ 添加授权</button>' +
      '<div class="hint">内部 / 受限 / 机密文档不可授予经销商域（选项禁用）；授权可设有效期（在权限管理中维护）。</div>' +
      '</div></div>' +
      '<div class="card"><div class="card-head"><h3 class="card-title">有效期与提醒</h3></div><div class="card-body"><div class="field"><label>有效期至</label><input class="input" type="date" id="upExpire" data-bind="ui.upload.draft.expireAt" value="' + esc(d.expireAt) + '" data-testid="upload-expire">' + (errs.expireAt ? '<div class="error-text">' + esc(errs.expireAt) + '</div>' : '') + '</div><div class="field" style="margin-bottom:0"><label>到期提醒</label><select class="select" data-bind="ui.upload.draft.remindDays" data-testid="upload-remind">' + AW.options([{ value: '30', label: '提前 30 天提醒' }, { value: '7', label: '提前 7 天提醒' }, { value: '1', label: '提前 1 天提醒' }], d.remindDays) + '</select></div></div></div>' +
      '<div class="card"><div class="card-body tight"><div class="inline-actions" style="justify-content:flex-end"><button class="btn" data-action="upload-save-draft" data-testid="upload-save-draft">保存草稿</button><button class="btn btn-primary" data-action="upload-submit" data-testid="upload-submit">提交审批</button></div><div class="hint" style="text-align:right;margin-top:7px">提交后进入审批流：对外可见走对外发布流程；其余走标准发布流程。</div></div></div>' +
      '</div></div>';
  };
  AW.changeActions['upload-space-change'] = function (el) {
    const d = AW.ui.upload.draft;
    d.spaceId = el.value; d.categoryId = '';
    const sp = AW.getSpace(d.spaceId);
    if (sp) { d.visibility = sp.visibility === 'dealer' ? 'dealer' : (d.visibility === 'dealer' ? 'internal' : d.visibility); d.external = d.visibility === 'dealer'; }
    AW.ui.upload.errors = {};
    AW.render();
  };
  AW.changeActions['upload-template-change'] = function (el) {
    const d = AW.ui.upload.draft;
    d.templateId = el.value;
    const tpl = AW.store.templates.find(t => t.id === d.templateId);
    if (tpl) { d.body = tpl.body; if (!d.title) d.title = ''; }
    AW.render();
  };
  AW.actions['upload-visibility'] = function (el) {
    const d = AW.ui.upload.draft;
    d.visibility = el.dataset.val;
    d.external = d.visibility === 'dealer';
    AW.render();
  };
  AW.actions['upload-toggle-external'] = function () {
    AW.ui.upload.draft.external = !AW.ui.upload.draft.external;
    AW.render();
  };
  AW.actions['upload-inherit'] = function (el) { AW.ui.upload.draft.inherit = el.dataset.val === '1'; AW.render(); };
  AW.actions['upload-tag-add'] = function () {
    const d = AW.ui.upload.draft;
    const val = (AW.val('upTagInput') || '').trim();
    if (!val) { AW.toast('请输入标签名称', 'warn'); return; }
    d.tags = d.tags || [];
    if (d.tags.includes(val)) { AW.toast('该标签已添加', 'warn'); return; }
    if (d.tags.length >= 8) { AW.toast('最多 8 个标签', 'error'); return; }
    d.tags.push(val);
    AW.render();
  };
  AW.actions['upload-tag-remove'] = function (el) {
    const d = AW.ui.upload.draft;
    d.tags = (d.tags || []).filter(t => t !== el.dataset.tag);
    AW.render();
  };
  AW.actions['upload-grant-add'] = function () {
    const d = AW.ui.upload.draft;
    const raw = AW.val('upGrantSubject') || '';
    const level = AW.val('upGrantLevel') || '查看';
    if (!raw) return;
    const parts = raw.split(':');
    const g = { type: parts[0], id: parts[1], level: level };
    const isDealerSub = g.type === 'org' && AW.store.orgs.some(o => o.id === g.id && o.type === 'external');
    if (isDealerSub && d.visibility !== 'dealer') { AW.toast('内部文档不可授予经销商域（身份域隔离 R1）', 'error'); return; }
    d.grants = d.grants || [];
    if (d.grants.some(x => x.type === g.type && x.id === g.id)) { AW.toast('该主体已存在授权，请直接调整级别', 'warn'); return; }
    d.grants.push({ type: g.type, id: g.id, level: g.level, expireAt: null, source: '文档级' });
    AW.toast('已添加授权：' + AW.grantSubjectLabel(g) + ' → ' + g.level, 'success');
    AW.render();
  };
  AW.actions['upload-grant-remove'] = function (el) {
    const d = AW.ui.upload.draft;
    d.grants.splice(parseInt(el.dataset.idx, 10), 1);
    AW.render();
  };
  AW.actions['upload-sample-file'] = function () {
    const d = AW.ui.upload.draft;
    d.fileName = (d.title || '星云 X3 产品规格书') + '_v2.2.' + (d.type === 'PDF' ? 'pdf' : d.type === '表格' ? 'xlsx' : d.type === 'PPT' ? 'pptx' : 'docx');
    AW.toast('已选择示例文件：' + d.fileName + '（演示模拟上传）', 'info');
    AW.render();
  };
  AW.actions['upload-scan'] = function () {
    const d = AW.ui.upload.draft;
    const scan = AW.scanContent(d.title, d.summary, d.body);
    AW.ui.upload.scan = scan;
    AW.audit('安全', '敏感扫描', '文档：' + (d.title || '未命名草稿'), scan.level === 'blocked' ? '阻断' : scan.level === 'passed' ? '通过' : '命中', scan.hits.map(h => h.ruleName + '（' + h.action + '）').join('；') || '无命中');
    if (scan.level === 'blocked') AW.toast('敏感扫描命中阻断规则：' + scan.hits.filter(h => h.action === '阻断').map(h => h.ruleName).join('、'), 'error');
    else if (scan.hits.length) AW.toast('扫描完成：命中 ' + scan.hits.length + ' 条规则，请查看结果', 'warn');
    else AW.toast('扫描通过，未命中敏感规则', 'success');
    AW.render();
  };
  AW.actions['upload-cancel'] = function () {
    if (AW.ui.upload.draft && AW.ui.upload.draft.id) AW.go('doc-detail', { id: AW.ui.upload.draft.id });
    else AW.go('spaces');
  };
  function persistDraftToDoc(d, existing) {
    const user = AW.currentUser();
    const scan = AW.scanContent(d.title, d.summary, d.body);
    const now = AW.TODAY;
    if (existing) {
      existing.title = d.title.trim(); existing.spaceId = d.spaceId; existing.categoryId = d.categoryId; existing.type = d.type;
      existing.summary = d.summary; existing.body = parseBody(d.body); existing.tags = (d.tags || []).slice();
      existing.visibility = d.visibility; existing.external = d.external; existing.expireAt = d.expireAt; existing.remindDays = parseInt(d.remindDays || '30', 10);
      existing.grants = d.inherit ? [] : AW.clone(d.grants || []);
      existing.updatedAt = now; existing.scan = { status: scan.level === 'passed' ? 'passed' : 'hit', hits: scan.hits };
      return existing;
    }
    const id = 'd' + (AW.store.nextDocNum++);
    const doc = {
      id: id, title: d.title.trim(), spaceId: d.spaceId, categoryId: d.categoryId, type: d.type, tags: (d.tags || []).slice(),
      ownerId: user.id, ownerName: user.name, ownerOrg: user.orgName, version: 'v0.1', status: 'draft', visibility: d.visibility, external: d.external,
      createdAt: now, updatedAt: now, expireAt: d.expireAt, remindDays: parseInt(d.remindDays || '30', 10), views: 0, downloads: 0, favorites: 0,
      summary: d.summary || (d.body || '').slice(0, 80), body: parseBody(d.body),
      versions: [{ version: 'v0.1', author: user.name, date: now, note: '创建文档', current: true }],
      grants: d.inherit ? [] : AW.clone(d.grants || []), scan: { status: scan.level === 'passed' ? 'passed' : 'hit', hits: scan.hits }
    };
    if (d.visibility === 'dealer' && d.external) doc.grants = doc.grants || [];
    AW.store.docs.push(doc);
    return doc;
  }
  AW.actions['upload-save-draft'] = function () {
    const d = AW.ui.upload.draft;
    const user = AW.currentUser();
    const errors = validateDraft(d);
    AW.ui.upload.errors = errors;
    if (Object.keys(errors).length) { AW.render(); AW.toast('请检查表单必填项：' + Object.keys(errors).length + ' 项未通过', 'error'); return; }
    const existing = d.id ? AW.getDoc(d.id) : null;
    if (existing && ['published', 'expired'].includes(existing.status)) {
      AW.toast('已保存草稿（演示：不改变线上已发布版本；提交审批后将生成版本更新单）', 'info');
      return;
    }
    const doc = persistDraftToDoc(d, existing);
    doc.status = 'draft';
    AW.audit('文档', '保存草稿', doc.title, '成功', '状态：草稿');
    AW.toast('草稿「' + doc.title + '」已保存', 'success');
    AW.ui.upload = { draft: null, errors: {}, scan: null, sourceId: 'new', mode: 'edit', fileName: '' };
    AW.go('doc-detail', { id: doc.id });
  };
  AW.actions['upload-submit'] = function () {
    const d = AW.ui.upload.draft;
    const user = AW.currentUser();
    const errors = validateDraft(d);
    AW.ui.upload.errors = errors;
    if (Object.keys(errors).length) { AW.render(); AW.toast('请检查表单必填项：' + Object.keys(errors).length + ' 项未通过', 'error'); return; }
    const scan = AW.scanContent(d.title, d.summary, d.body);
    AW.ui.upload.scan = scan;
    if (scan.level === 'blocked') {
      AW.render();
      AW.audit('安全', '敏感扫描', '文档：' + d.title, '阻断', scan.hits.filter(h => h.action === '阻断').map(h => h.ruleName + '：' + h.word).join('；'));
      AW.toast('敏感内容扫描命中阻断规则，已阻止提交。请修改内容后重试', 'error');
      return;
    }
    const existing = d.id ? AW.getDoc(d.id) : null;
    const isUpdate = !!existing;
    const doc = persistDraftToDoc(d, existing);
    const externalFlow = d.visibility === 'dealer' && d.external;
    const flowId = externalFlow ? 'ft-external' : 'ft-standard';
    const flow = AW.store.flowTemplates.find(f => f.id === flowId) || AW.store.flowTemplates[0];
    const steps = flow.steps.map((s, i) => ({ name: s.name, role: s.role, approverName: i === 0 ? '待审批' : '待审批', status: i === 0 ? 'pending' : 'waiting', time: '', comment: '' }));
    const approval = {
      id: 'ap-' + (AW.store.nextApprovalId++), docId: doc.id, docTitle: doc.title,
      type: isUpdate ? 'update' : 'new', typeLabel: isUpdate ? '版本更新' : '新文档发布',
      submitterId: user.id, submitterName: user.name, submitterOrg: user.orgName, submitTime: AW.nowStamp(),
      status: 'pending', stepIndex: 0, flowTemplate: flowId,
      changeNote: isUpdate ? '更新文档内容与元信息（版本 ' + doc.version + ' → 待生成新版本）' + (externalFlow ? '；对外版发布需合规审核' : '') : '新增文档《' + doc.title + '》' + (externalFlow ? '，对外可见并发布对外版' : '') + (d.visibility === 'restricted' ? '（指定范围）' : '') + (d.visibility === 'confidential' ? '（机密）' : ''),
      steps: steps, scan: { level: scan.level, hits: scan.hits },
      snapshot: isUpdate ? { title: d.title.trim(), summary: d.summary, bodyText: d.body, tags: (d.tags || []).slice(), visibility: d.visibility, external: d.external, expireAt: d.expireAt, categoryId: d.categoryId, spaceId: d.spaceId } : null,
      approvalType: isUpdate ? 'update' : 'new'
    };
    AW.store.approvals.unshift(approval);
    doc.approvalId = approval.id;
    if (!isUpdate || ['draft', 'rejected'].includes(doc.status)) doc.status = 'pending';
    AW.audit('文档', '提交审批', doc.title, '成功', '审批单 ' + approval.id + ' · 流程：' + flow.name);
    AW.audit('审批', '提交审批', '审批单 ' + approval.id + ' / ' + doc.title, '成功', approval.changeNote);
    AW.ui.upload = { draft: null, errors: {}, scan: null, sourceId: 'new', mode: 'edit', fileName: '' };
    AW.toast('已提交审批（单号 ' + approval.id + '），等待审批人处理', 'success');
    if (AW.can('approval:view')) { AW.ui.tabs.approval = 'pending'; AW.go('approval'); }
    else AW.go('workbench');
  };

  /* ============================================================
   * P07 文档审批
   * ============================================================ */
  AW.getApproval = function (id) { return AW.store.approvals.find(a => a.id === id); };
  function approvalStatusBadge(a) {
    if (a.status === 'pending') return '<span class="badge badge-amber">待审批</span>';
    if (a.status === 'approved') return '<span class="badge badge-green">已通过</span>';
    if (a.status === 'rejected') return '<span class="badge badge-red">已驳回</span>';
    return '<span class="badge badge-gray">' + esc(a.status) + '</span>';
  }
  function flowTimeline(a) {
    return '<div class="step-timeline" data-testid="approval-timeline">' + a.steps.map((s, i) => '<div class="tl-step ' + s.status + '"><div class="tl-dot">' + (s.status === 'approved' ? '✓' : s.status === 'rejected' ? '✕' : (i + 1)) + '</div><div class="tl-body"><div class="tl-name">' + esc(s.name) + ' <span class="badge badge-gray">' + esc(AW.ROLE_SHORT[s.role] || s.role) + '</span>' + (s.status === 'pending' ? ' <span class="badge badge-amber">待处理</span>' : s.status === 'waiting' ? ' <span class="badge badge-gray">待流转</span>' : s.status === 'approved' ? ' <span class="badge badge-green">已通过</span>' : ' <span class="badge badge-red">已驳回</span>') + '</div><div class="tl-meta">审批人：' + esc(s.approverName || '待审批') + (s.time ? ' · ' + esc(s.time) : '') + '</div>' + (s.comment ? '<div class="tl-comment">意见：' + esc(s.comment) + '</div>' : '') + '</div></div>').join('') + '</div>';
  }
  function approvalDiffHtml(a) {
    const doc = AW.getDoc(a.docId);
    if (a.type === 'update' && a.snapshot && doc) {
      const oldBody = doc.body || [];
      const newBody = parseBody(a.snapshot.bodyText || '');
      const oldMap = {}; oldBody.forEach(b => { oldMap[b.h] = b.p; });
      const newMap = {}; newBody.forEach(b => { newMap[b.h] = b.p; });
      let lines = '';
      Object.keys(oldMap).forEach(h => {
        if (!(h in newMap)) lines += '<div class="diff-line del">− ' + esc(h) + '：' + esc(oldMap[h]) + '</div>';
        else if (oldMap[h] !== newMap[h]) { lines += '<div class="diff-line del">− ' + esc(h) + '：' + esc(oldMap[h]) + '</div><div class="diff-line add">+ ' + esc(h) + '：' + esc(newMap[h]) + '</div>'; }
        else lines += '<div class="diff-line same">= ' + esc(h) + '（无变化）</div>';
      });
      Object.keys(newMap).forEach(h => { if (!(h in oldMap)) lines += '<div class="diff-line add">+ ' + esc(h) + '：' + esc(newMap[h]) + '</div>'; });
      return '<div class="diff-box" data-testid="approval-diff">' + lines + '</div>';
    }
    if (a.type === 'update') {
      return '<div class="diff-box" data-testid="approval-diff"><div class="diff-line add">+ 版本更新：' + esc(a.changeNote) + '</div><div class="diff-line same">= 其余章节内容保持一致（演示：章节级 diff）</div></div>';
    }
    const snap = a.snapshot;
    if (snap) {
      return '<div class="diff-box" data-testid="approval-diff"><div class="diff-line add">+ 标题：' + esc(snap.title) + '</div><div class="diff-line add">+ 摘要：' + esc(snap.summary || '（无摘要）') + '</div><div class="diff-line same">正文预览：' + esc((snap.bodyText || '').slice(0, 160).replace(/\n/g, ' ')) + (String(snap.bodyText || '').length > 160 ? '…' : '') + '</div></div>';
    }
    return '';
  }
  function openApprovalModal(id, readOnly) {
    const a = AW.getApproval(id);
    if (!a) return;
    const doc = AW.getDoc(a.docId);
    const pending = a.status === 'pending';
    const canHandle = pending && AW.can('approval:approve') && !readOnly;
    AW.ui.approval.currentId = id;
    const info = '<div class="meta-grid" style="margin-bottom:10px"><div class="meta-item"><div class="k">审批单号</div><div class="v mono">' + esc(a.id) + '</div></div><div class="meta-item"><div class="k">类型</div><div class="v"><span class="badge badge-' + (a.type === 'new' ? 'blue' : a.type === 'update' ? 'purple' : a.type === 'permission' ? 'amber' : 'cyan') + '">' + esc(a.typeLabel) + '</span></div></div><div class="meta-item"><div class="k">提交人 / 组织</div><div class="v">' + esc(a.submitterName) + ' · ' + esc(a.submitterOrg || '') + '</div></div><div class="meta-item"><div class="k">提交时间</div><div class="v">' + esc(a.submitTime) + '</div></div>' + (doc ? '<div class="meta-item"><div class="k">文档</div><div class="v">' + esc(doc.title) + '（' + esc(doc.version) + '）</div></div><div class="meta-item"><div class="k">当前状态 / 密级</div><div class="v">' + esc(AW.STATUS_LABEL[doc.status]) + ' · ' + esc(AW.VIS_LABEL[doc.visibility]) + (doc.external ? ' · 对外版' : '') + '</div></div>' : '') + '</div>';
    const change = '<div class="field"><label>变更说明</label><div style="font-size:12.5px;line-height:1.65;color:#334155;background:#f8fafc;border:1px solid var(--border);border-radius:8px;padding:8px 10px">' + esc(a.changeNote || '—') + '</div></div>';
    const diff = approvalDiffHtml(a);
    const scanHtml = a.scan && a.scan.hits && a.scan.hits.length
      ? '<div class="banner banner-warn" style="margin-bottom:10px"><span>⚠️</span><div><b>风险扫描：命中 ' + a.scan.hits.length + ' 条规则（' + esc(a.scan.level) + '）</b><ul style="margin:4px 0 0;padding-left:16px">' + a.scan.hits.map(h => '<li>' + esc(h.ruleName || '') + ' · ' + esc(h.word || '') + ' · ' + esc(h.action || '') + '</li>').join('') + '</ul></div></div>'
      : '<div class="banner banner-success" style="margin-bottom:10px"><span>✅</span><div><b>风险扫描通过</b>：未命中敏感内容规则，无越权/外泄风险。</div></div>';
    const body = info + change + (diff ? '<div class="field"><label>' + (a.type === 'update' ? '变更对比（章节级）' : '文档内容预览') + '</label>' + diff + '</div>' : '') + scanHtml +
      '<div class="field"><label>审批流程</label>' + flowTimeline(a) + '</div>' +
      (canHandle ? '<div class="field" style="margin-bottom:0"><label>审批意见</label><textarea class="textarea" id="approvalComment" style="min-height:64px" placeholder="同意时选填；驳回时必填原因（至少 2 个字）" data-testid="approval-comment"></textarea><div class="error-text" id="approvalCommentError" data-testid="approval-comment-error" style="display:none"></div></div>' : '');
    const footer = canHandle
      ? '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-danger" data-action="approval-reject" data-id="' + a.id + '" data-testid="approval-reject-btn">✕ 驳回</button><button class="btn btn-success" data-action="approval-approve" data-id="' + a.id + '" data-testid="approval-approve-btn">✓ 同意</button>'
      : '<button class="btn btn-primary" data-action="modal-close">关闭</button>';
    AW.openModal({ title: (pending ? '审批：' : '审批详情：') + a.docTitle, sub: a.typeLabel + ' · 单号 ' + a.id, size: 'lg', testid: 'approval-modal', body: body, footer: footer });
  }
  AW.beforeRender['approval'] = function () {
    const user = AW.currentUser();
    if (!user) return;
    if (!AW.ui.tabs.approval) AW.ui.tabs.approval = 'pending';
  };
  AW.afterRender['approval'] = function () {
    if (AW.ui.approval.activeId) {
      const id = AW.ui.approval.activeId;
      AW.ui.approval.activeId = null;
      const a = AW.getApproval(id);
      if (a) openApprovalModal(id, false);
    }
  };
  AW.pageRenderers['approval'] = function () {
    const user = AW.currentUser();
    const tab = AW.ui.tabs.approval || 'pending';
    const all = AW.store.approvals;
    const pending = all.filter(a => a.status === 'pending');
    const processed = all.filter(a => a.status !== 'pending').slice().sort((a, b) => b.submitTime.localeCompare(a.submitTime));
    const mine = all.filter(a => a.submitterId === user.id).slice().sort((a, b) => b.submitTime.localeCompare(a.submitTime));
    const tabs = AW.tabBar('approval', [{ id: 'pending', label: '待我审批', count: pending.length }, { id: 'processed', label: '我已处理' }, { id: 'mine', label: '我发起的' }, { id: 'config', label: '审批流程配置' }]);
    let body = '';
    if (tab === 'config') {
      const canCfg = AW.can('approval:config');
      body = '<div class="banner banner-info"><span>⚙️</span><div>审批流程模板用于新提交的审批单：对外可见 / 密级变更走「对外发布审批」，内部文档走「标准发布审批」，权限变更走「权限变更审批」。节点可配置，至少保留 1 个节点。</div></div>' +
        '<div class="grid grid-2">' + AW.store.flowTemplates.map(f => '<div class="card" data-testid="flow-card-' + f.id + '"><div class="card-head"><div><h3 class="card-title">' + esc(f.name) + ' ' + (f.enabled ? '<span class="badge badge-green">已启用</span>' : '<span class="badge badge-gray">已停用</span>') + '</h3><p class="card-sub">适用场景：' + esc(f.scene) + '</p></div>' +
          (canCfg ? '<div class="inline-actions"><button class="btn btn-xs" data-action="flow-edit" data-id="' + f.id + '" data-testid="flow-edit-' + f.id + '">编辑节点</button><button class="btn btn-xs" data-action="flow-toggle" data-id="' + f.id + '">' + (f.enabled ? '停用' : '启用') + '</button></div>' : '') + '</div><div class="card-body"><div class="step-timeline">' + f.steps.map((s, i) => '<div class="tl-step pending"><div class="tl-dot">' + (i + 1) + '</div><div class="tl-body"><div class="tl-name">' + esc(s.name) + ' <span class="badge badge-gray">' + esc(AW.ROLE_SHORT[s.role] || s.role) + '</span></div><div class="tl-meta">处理角色：' + esc(AW.ROLE_SHORT[s.role] || s.role) + '</div></div></div>').join('') + '</div></div></div>').join('') + '</div>';
      return AW.pageHead('文档审批', '处理文档发布、版本更新、对外发布与权限变更审批，并配置审批流程模板。') + tabs + body;
    }
    let rows = [];
    if (tab === 'pending') rows = pending;
    else if (tab === 'processed') rows = processed;
    else rows = mine;
    const table = rows.length ? '<div class="table-wrap"><table class="table" data-testid="approval-table"><thead><tr><th>审批单号</th><th>类型</th><th>文档标题</th><th>提交人</th><th>提交时间</th><th>当前节点 / 结果</th><th>状态</th><th>操作</th></tr></thead><tbody>' + rows.map(a => {
      let nodeText = '';
      if (a.status === 'pending') { const s = a.steps[a.stepIndex] || {}; nodeText = (s.name || '') + '（' + (s.approverName || '待审批') + '）'; }
      else if (a.status === 'approved') nodeText = '已通过（' + (a.steps.filter(s => s.status === 'approved').length) + ' 个节点）';
      else { const s = a.steps.find(x => x.status === 'rejected') || {}; nodeText = '已驳回于「' + (s.name || '') + '」'; }
      const btn = a.status === 'pending' ? '<button class="btn btn-primary btn-xs" data-action="approval-open" data-id="' + a.id + '" data-testid="approval-open-' + a.id + '">去审批</button>' : '<button class="btn btn-xs" data-action="approval-open" data-id="' + a.id + '">查看</button>';
      return '<tr data-testid="approval-row-' + a.id + '" data-status="' + a.status + '"><td class="mono" style="white-space:nowrap">' + esc(a.id) + '</td><td><span class="badge badge-' + (a.type === 'new' ? 'blue' : a.type === 'update' ? 'purple' : a.type === 'permission' ? 'amber' : 'cyan') + '">' + esc(a.typeLabel) + '</span></td><td><div style="font-weight:650;color:var(--text)">' + esc(a.docTitle) + '</div></td><td>' + esc(a.submitterName) + '</td><td class="small" style="white-space:nowrap">' + esc(a.submitTime) + '</td><td class="small">' + esc(nodeText) + '</td><td>' + approvalStatusBadge(a) + '</td><td class="t-actions">' + btn + '</td></tr>';
    }).join('') + '</tbody></table></div>' : AW.empty('✅', tab === 'pending' ? '暂无待你审批的单据' : '暂无记录', tab === 'pending' ? '所有审批都已处理完成。新的发布、更新或权限变更申请会出现在这里。' : '当前 Tab 暂无审批记录。');

    return AW.pageHead('文档审批', '处理文档发布、版本更新、对外发布与权限变更审批；同意或驳回均写入流程时间线与操作日志。' + (pending.length ? '当前有 ' + pending.length + ' 条待审批。' : '当前无待审批。'),
      '<button class="btn btn-primary btn-sm" data-action="stat-route" data-page="doc-upload" data-testid="approval-upload">＋ 上传新文档</button>') +
      tabs + '<div class="card"><div class="card-body" style="padding:0">' + table + '</div></div>';
  };
  AW.actions['approval-open'] = function (el) {
    const a = AW.getApproval(el.dataset.id);
    if (!a) return;
    openApprovalModal(a.id, a.status !== 'pending');
  };
  AW.applyGrantFromApproval = function (a, actor) {
    if (a.type !== 'permission' || !a.change || !a.change.grant) return;
    const doc = AW.getDoc(a.docId);
    if (!doc) return;
    const g = a.change.grant;
    doc.grants = doc.grants || [];
    if (!doc.grants.some(x => x.type === g.type && x.id === g.id)) {
      doc.grants.push({ type: g.type, id: g.id, level: g.level, expireAt: g.expireAt || null, source: '跨组织授权', grantedBy: (actor ? actor.name : '系统'), grantedAt: AW.TODAY, approvalNo: a.id });
    }
  };
  AW.completeApproval = function (a, actor) {
    const doc = AW.getDoc(a.docId);
    const actorName = actor ? actor.name : '系统';
    if (a.type === 'permission') {
      AW.applyGrantFromApproval(a, actor);
      AW.audit('权限', '权限变更生效', '审批单 ' + a.id + ' / 文档：' + (doc ? doc.title : a.docTitle), '成功', (a.changeNote || '').slice(0, 120));
    } else if (doc && a.type === 'new') {
      doc.status = 'published'; doc.updatedAt = AW.TODAY;
      if (doc.versions && doc.versions[0]) { doc.versions[0].date = AW.TODAY; doc.versions[0].note = doc.versions[0].note || '首次发布'; }
      AW.audit('文档', '发布文档', doc.title, '成功', '审批单 ' + a.id + ' 通过；状态：待审批 → 已发布' + (doc.visibility === 'dealer' && doc.external ? '；对外版已发布' : ''));
    } else if (doc && a.type === 'publish_external') {
      doc.status = 'published'; doc.external = true; doc.updatedAt = AW.TODAY;
      AW.audit('文档', '对外发布', doc.title, '成功', '审批单 ' + a.id + ' 通过；对外版已发布');
    } else if (doc && a.type === 'update') {
      const snap = a.snapshot;
      if (snap) {
        doc.title = snap.title; doc.summary = snap.summary; doc.body = parseBody(snap.bodyText || ''); doc.tags = snap.tags || doc.tags;
        doc.visibility = snap.visibility; doc.external = snap.external; doc.expireAt = snap.expireAt; doc.categoryId = snap.categoryId || doc.categoryId; doc.spaceId = snap.spaceId || doc.spaceId;
        if (snap.visibility === 'dealer' && snap.external) doc.external = true;
      }
      const oldV = doc.version || 'v1.0';
      const nv = nextVersion(oldV);
      doc.versions = doc.versions || [];
      doc.versions.forEach(v => { v.current = false; });
      doc.versions.unshift({ version: nv, author: a.submitterName, date: AW.TODAY, note: a.changeNote || '版本更新', current: true });
      doc.version = nv; doc.updatedAt = AW.TODAY;
      if (['pending', 'draft', 'rejected'].includes(doc.status)) doc.status = 'published';
      AW.audit('文档', '发布新版本', doc.title, '成功', '版本 ' + oldV + ' → ' + nv + '（审批单 ' + a.id + '）');
    } else if (doc && a.type === 'offline') {
      doc.status = 'archived'; doc.updatedAt = AW.TODAY;
      AW.audit('文档', '下线归档', doc.title, '成功', '审批单 ' + a.id + ' 通过');
    }
    AW.store.notifications.unshift({ id: AW.uid('nt'), title: '审批通过：' + a.docTitle, desc: '审批单 ' + a.id + ' 已由 ' + actorName + ' 完成', time: '刚刚', page: 'workbench' });
  };
  AW.actions['approval-approve'] = function (el) {
    const a = AW.getApproval(el.dataset.id);
    const actor = AW.currentUser();
    if (!a || !actor) return;
    if (a.status !== 'pending') { AW.toast('该审批单已被处理，请刷新列表', 'warn'); AW.closeModal(); AW.render(); return; }
    const commentEl = document.getElementById('approvalComment');
    const comment = commentEl ? (commentEl.value || '').trim() : '';
    const step = a.steps[a.stepIndex];
    if (!step) return;
    step.status = 'approved'; step.time = AW.nowStamp(); step.approverName = actor.name; step.comment = comment || '同意';
    const nextIdx = a.steps.findIndex((s, i) => i > a.stepIndex && s.status === 'waiting');
    let msg;
    if (nextIdx >= 0) {
      a.steps[nextIdx].status = 'pending';
      a.stepIndex = nextIdx;
      msg = '已同意，流转至下一节点：' + a.steps[nextIdx].name;
      AW.audit('审批', '审批同意', '审批单 ' + a.id + ' / 节点：' + step.name, '成功', '意见：' + step.comment + '；流转至：' + a.steps[nextIdx].name);
    } else {
      a.status = 'approved'; a.stepIndex = -1;
      msg = '审批通过：' + a.docTitle;
      AW.audit('审批', '审批同意（末节点）', '审批单 ' + a.id + ' / 节点：' + step.name, '成功', '意见：' + step.comment);
      AW.completeApproval(a, actor);
    }
    AW.closeModal();
    AW.toast(msg, 'success');
    AW.render();
  };
  AW.actions['approval-reject'] = function (el) {
    const a = AW.getApproval(el.dataset.id);
    const actor = AW.currentUser();
    if (!a || !actor) return;
    if (a.status !== 'pending') { AW.toast('该审批单已被处理，请刷新列表', 'warn'); AW.closeModal(); AW.render(); return; }
    const commentEl = document.getElementById('approvalComment');
    const errEl = document.getElementById('approvalCommentError');
    const comment = commentEl ? (commentEl.value || '').trim() : '';
    if (comment.length < 2) {
      if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请填写驳回原因（至少 2 个字）'; }
      return;
    }
    const step = a.steps[a.stepIndex];
    step.status = 'rejected'; step.time = AW.nowStamp(); step.approverName = actor.name; step.comment = comment;
    a.status = 'rejected';
    const doc = AW.getDoc(a.docId);
    if (doc && ['pending', 'draft'].includes(doc.status)) doc.status = 'rejected';
    AW.audit('审批', '审批驳回', '审批单 ' + a.id + ' / 节点：' + step.name, '成功', '原因：' + comment);
    AW.store.notifications.unshift({ id: AW.uid('nt'), title: '审批被驳回：' + a.docTitle, desc: '驳回原因：' + comment, time: '刚刚', page: 'workbench' });
    AW.closeModal();
    AW.toast('已驳回并通知提交人：' + a.submitterName, 'success');
    AW.render();
  };
  /* 流程配置 */
  function flowSyncFromDom() {
    const draft = AW.ui.approval.flowDraft;
    if (!draft) return;
    document.querySelectorAll('.flow-name').forEach(inp => { const i = parseInt(inp.dataset.idx, 10); if (draft.steps[i]) draft.steps[i].name = inp.value; });
    document.querySelectorAll('.flow-role').forEach(sel => { const i = parseInt(sel.dataset.idx, 10); if (draft.steps[i]) draft.steps[i].role = sel.value; });
  }
  function openFlowModal() {
    const draft = AW.ui.approval.flowDraft;
    const rows = draft.steps.map((s, i) => '<div class="row" style="margin-bottom:7px;flex-wrap:nowrap"><span class="rank-no">' + (i + 1) + '</span><input class="input sm flow-name" data-idx="' + i + '" value="' + esc(s.name) + '" placeholder="节点名称" style="flex:1"><select class="select sm flow-role" data-idx="' + i + '" style="width:130px">' + AW.options(AW.ROLE_ORDER.filter(r => r !== 'dealer' && r !== 'ai_agent').map(r => ({ value: r, label: AW.ROLE_SHORT[r] })), s.role) + '</select><button class="btn btn-xs btn-ghost" data-action="flow-remove-step" data-idx="' + i + '">删除</button></div>').join('');
    AW.openModal({
      title: '编辑审批流程：' + draft.name, sub: '适用场景：' + draft.scene + '；至少保留 1 个节点。', size: 'md', testid: 'flow-modal',
      body: '<div data-testid="flow-steps">' + rows + '</div><button class="btn btn-sm" style="margin-top:4px" data-action="flow-add-step" data-testid="flow-add-step">＋ 添加节点</button><div class="error-text" id="flowErr" style="display:none"></div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="flow-save" data-testid="flow-save-btn">保存流程</button>'
    });
  }
  AW.actions['flow-edit'] = function (el) {
    const f = AW.store.flowTemplates.find(x => x.id === el.dataset.id);
    if (!f) return;
    AW.ui.approval.flowDraft = AW.clone(f);
    openFlowModal();
  };
  AW.actions['flow-add-step'] = function () {
    flowSyncFromDom();
    const draft = AW.ui.approval.flowDraft;
    draft.steps.push({ name: '新审批节点', role: 'approver' });
    openFlowModal();
  };
  AW.actions['flow-remove-step'] = function (el) {
    flowSyncFromDom();
    const draft = AW.ui.approval.flowDraft;
    if (draft.steps.length <= 1) { AW.toast('至少保留 1 个审批节点', 'warn'); return; }
    draft.steps.splice(parseInt(el.dataset.idx, 10), 1);
    openFlowModal();
  };
  AW.actions['flow-save'] = function () {
    flowSyncFromDom();
    const draft = AW.ui.approval.flowDraft;
    const errEl = document.getElementById('flowErr');
    if (!draft || draft.steps.length < 1) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '至少保留 1 个审批节点'; } return; }
    const invalid = draft.steps.some(s => !s.name || !s.name.trim());
    if (invalid) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = '请填写每个节点的名称'; } return; }
    const f = AW.store.flowTemplates.find(x => x.id === draft.id);
    if (f) { f.steps = draft.steps.map(s => ({ name: s.name.trim(), role: s.role })); }
    AW.audit('审批', '修改审批流程', '流程：' + draft.name, '成功', '节点数：' + draft.steps.length + '（' + draft.steps.map(s => s.name).join(' → ') + '）');
    AW.closeModal();
    AW.toast('审批流程「' + draft.name + '」已保存', 'success');
    AW.render();
  };
  AW.actions['flow-toggle'] = function (el) {
    const f = AW.store.flowTemplates.find(x => x.id === el.dataset.id);
    if (!f) return;
    f.enabled = !f.enabled;
    AW.audit('审批', f.enabled ? '启用审批流程' : '停用审批流程', '流程：' + f.name, '成功', '');
    AW.toast('流程「' + f.name + '」已' + (f.enabled ? '启用' : '停用'), 'success');
    AW.render();
  };
})();
