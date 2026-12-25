/* 知源 · 企业知识库平台 演示原型 —— 页面：知识数据看板 / 报表中心 */
(function () {
  const AW = window.AW;
  const esc = AW.esc;

  function scopeLabel(scope) { return scope === 'all' ? '全部' : scope === 'internal' ? '内部员工' : '经销商'; }
  function scopeFactor(scope) { return scope === 'all' ? 1 : scope === 'internal' ? 0.82 : 0.18; }
  function fmtNum(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtDuration(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ' 分 ' + (s < 10 ? '0' + s : s) + ' 秒';
  }
  function dynStats() {
    const docs = AW.store.docs;
    return {
      docTotal: docs.filter(d => ['published', 'expired'].includes(d.status)).length,
      expired: docs.filter(d => d.status === 'expired').length,
      near: docs.filter(d => d.status === 'published' && AW.daysUntil(d.expireAt) >= 0 && AW.daysUntil(d.expireAt) <= 30).length,
      pending: AW.store.approvals.filter(a => a.status === 'pending').length
    };
  }
  function buildDashModel(range, scope) {
    const ds = window.MOCK_DATA.DASHBOARD.ranges[range];
    const f = scopeFactor(scope);
    const dyn = dynStats();
    const k = ds.kpis;
    const kpi = {
      pv: Math.round(k.pv * f), uv: Math.round(k.uv * f), searches: Math.round(k.searches * f), qaAsks: Math.round(k.qaAsks * f),
      newDocs: k.newDocs, zeroRate: k.zeroRate, validRate: k.validRate, coverage: scope === 'dealer' ? Math.min(100, k.coverage + 1.2) : k.coverage,
      avgRead: k.avgRead, ctr: scope === 'dealer' ? Math.max(40, k.ctr - 4.2) : k.ctr, citationCoverage: k.citationCoverage,
      goodRate: scope === 'dealer' ? Math.max(70, k.goodRate - 1.6) : k.goodRate
    };
    const trend = {
      labels: ds.trend.labels,
      views: ds.trend.views.map(v => Math.round(v * f)),
      searches: ds.trend.searches.map(v => Math.round(v * f))
    };
    const qaTrend = {
      labels: ds.qaTrend.labels,
      validRate: ds.qaTrend.validRate.map(v => scope === 'dealer' ? Math.max(78, Math.round((v - 1.4) * 10) / 10) : v),
      goodRate: ds.qaTrend.goodRate.map(v => scope === 'dealer' ? Math.max(72, Math.round((v - 1.6) * 10) / 10) : v)
    };
    let spaceDist = ds.spaceDist.map(x => Object.assign({}, x));
    if (scope === 'dealer') spaceDist = [{ name: '产品知识库', value: 40 }, { name: '经销商政策库', value: 42 }, { name: '客服知识库', value: 18 }];
    else if (scope === 'internal') spaceDist = [{ name: '产品知识库', value: 37 }, { name: '经销商政策库', value: 28 }, { name: '内部运营 SOP', value: 23 }, { name: '客服知识库', value: 12 }];
    const topSrc = scope === 'dealer' ? ds.topDocsDealer : ds.topDocs;
    const topDocs = topSrc.map(d => ({ title: d.title, space: d.space, views: Math.round(d.views * (scope === 'dealer' ? 0.18 : scope === 'internal' ? 0.82 : 1)) }));
    const hotSrc = scope === 'dealer' ? ds.hotQueriesDealer : ds.hotQueries;
    const hotQueries = hotSrc.map(q => ({ q: q.q, count: Math.max(1, Math.round(q.count * f)) }));
    return { range: range, scope: scope, label: ds.label, start: ds.start, end: ds.end, kpi: kpi, trend: trend, qaTrend: qaTrend, spaceDist: spaceDist, topDocs: topDocs, hotQueries: hotQueries, governance: { lowEff: ds.governance.lowEff, unanswered: ds.governance.unanswered }, dyn: dyn };
  }
  AW.getDashModel = buildDashModel;

  /* ============================================================
   * P12 知识数据看板
   * ============================================================ */
  AW.beforeRender['dashboard'] = function () {
    const d = AW.ui.dashboard;
    if (!['7', '30', '90'].includes(d.range)) d.range = '7';
    if (!['all', 'internal', 'dealer'].includes(d.roleScope)) d.roleScope = 'all';
  };
  AW.pageRenderers['dashboard'] = function () {
    const d = AW.ui.dashboard;
    const m = buildDashModel(d.range, d.roleScope);
    const k = m.kpi;
    const rangeBtns = [['7', '近 7 天'], ['30', '近 30 天'], ['90', '近 90 天']].map(r => '<button class="chip' + (d.range === r[0] ? ' active' : '') + '" data-action="dash-range" data-val="' + r[0] + '" data-testid="dash-range-' + r[0] + '">' + r[1] + '</button>').join('');
    const kpiCards = [
      { label: '文档总数', value: m.dyn.docTotal, sub: '已发布 + 已过期（实时计算）', testid: 'kpi-doc-total' },
      { label: '新增文档', value: k.newDocs, sub: '周期内首次发布' },
      { label: '文档访问量 PV', value: fmtNum(k.pv), sub: '同用户同文档 30 分钟去重', testid: 'kpi-pv' },
      { label: '访问用户数 UV', value: fmtNum(k.uv), sub: '去重用户' },
      { label: '检索次数', value: fmtNum(k.searches), sub: '关键词非空 · 5 秒防抖去重', testid: 'kpi-searches' },
      { label: '零结果率', value: k.zeroRate.toFixed(1) + '%', sub: '无结果检索 / 检索总次数', testid: 'kpi-zero-rate' },
      { label: '问答提问数', value: fmtNum(k.qaAsks), sub: '用户提问数' },
      { label: '有效回答率', value: k.validRate.toFixed(1) + '%', sub: '带引用有效回答 / 提问总数', testid: 'kpi-valid-rate' }
    ].map(x => '<div class="kpi-card" data-testid="' + (x.testid || 'kpi') + '"><div class="kpi-label">' + esc(x.label) + '</div><div class="kpi-value">' + esc(String(x.value)) + '</div><div class="kpi-sub">' + esc(x.sub) + '</div></div>').join('');
    const miniCards = [
      { label: '文档访问覆盖率', value: k.coverage.toFixed(1) + '%' },
      { label: '平均阅读时长', value: fmtDuration(k.avgRead) },
      { label: '检索点击率', value: k.ctr.toFixed(1) + '%' },
      { label: '引用覆盖率', value: k.citationCoverage + '%' },
      { label: '好评率', value: k.goodRate.toFixed(1) + '%' },
      { label: '过期文档数', value: m.dyn.expired, testid: 'mini-expired' }
    ].map(x => '<div class="mini-card" data-testid="' + (x.testid || 'mini') + '"><div class="mini-label">' + esc(x.label) + '</div><div class="mini-value">' + esc(String(x.value)) + '</div></div>').join('');
    const trendSvg = AW.chartLine({
      labels: m.trend.labels, height: 200, aria: '访问与检索趋势', testid: 'chart-trend',
      series: [{ name: '文档访问量', color: '#1f5eff', data: m.trend.views }, { name: '检索次数', color: '#7c3aed', data: m.trend.searches }]
    });
    const qaTrendSvg = AW.chartLine({
      labels: m.qaTrend.labels, height: 200, aria: '问答效果趋势', testid: 'chart-qa-trend', area: false,
      series: [{ name: '有效回答率', color: '#0e9f6e', data: m.qaTrend.validRate }, { name: '好评率', color: '#f59e0b', data: m.qaTrend.goodRate }]
    });
    const distBars = AW.chartBars(m.spaceDist.map(s => ({ label: s.name, value: s.value, display: s.value + '%' })), { testid: 'chart-space-dist' });
    const hotBars = AW.chartBars(m.hotQueries.map(q => ({ label: q.q, value: q.count, display: q.count + ' 次' })), { cls: 'purple', testid: 'chart-hot-queries' });
    const topHtml = '<div class="rank-list" data-testid="chart-top-docs">' + m.topDocs.map((t, i) => '<div class="rank-item"><span class="rank-no">' + (i + 1) + '</span><div class="rank-main"><div class="rank-title" title="' + esc(t.title) + '">' + esc(t.title) + '</div><div class="rank-sub">' + esc(t.space) + '</div></div><span class="rank-val">' + fmtNum(t.views) + '</span></div>').join('') + '</div>';
    const govHtml = '<div class="gov-list" data-testid="gov-list">' +
      '<div class="gov-item danger"><span class="gl">⚠️ 已过期文档</span><span class="inline-actions"><span class="gv">' + m.dyn.expired + '</span><button class="btn btn-xs" data-action="stat-route" data-page="spaces">查看</button></span></div>' +
      '<div class="gov-item warn"><span class="gl">⏳ 7 天内到期</span><span class="inline-actions"><span class="gv">' + m.dyn.near + '</span><button class="btn btn-xs" data-action="stat-route" data-page="spaces">查看</button></span></div>' +
      '<div class="gov-item warn"><span class="gl">✅ 待审批单据</span><span class="inline-actions"><span class="gv">' + m.dyn.pending + '</span><button class="btn btn-xs" data-action="stat-route" data-page="approval">去审批</button></span></div>' +
      '<div class="gov-item"><span class="gl">📉 低效文档（90 天访问 &lt; 10）</span><span class="gv">' + m.governance.lowEff + '</span></div>' +
      '<div class="gov-item"><span class="gl">❓ 未命中问题（待补充知识）</span><span class="gv">' + m.governance.unanswered.length + '</span></div>' +
      '<div class="small muted" style="padding:6px 2px 0;line-height:1.6">未命中问题 TOP：' + m.governance.unanswered.map(x => '「' + esc(x) + '」').join('、') + '</div></div>';

    return AW.pageHead('知识数据看板', '文档访问、检索与 AI 问答效果全景，支撑知识治理与持续迭代。数据更新至 ' + esc(window.MOCK_DATA.DASHBOARD.updatedAt) + '（T+1）· 口径版本 v1.0 · 演示模拟数据（文档总数 / 过期 / 待审批为实时计算）。',
      '<button class="btn btn-primary" data-action="dashboard-export" data-testid="dashboard-export-btn">⬇ 导出报表（CSV）</button><button class="btn" data-action="stat-route" data-page="reports" data-testid="go-reports">报表中心 →</button>') +
      '<div class="card" style="margin-bottom:12px"><div class="card-body tight"><div class="toolbar" style="margin-bottom:0"><span class="small muted" style="font-weight:650">时间范围：</span>' + rangeBtns +
      '<span class="small muted" style="font-weight:650;margin-left:10px">角色域：</span><select class="select sm" style="width:auto" data-change-action="dash-scope" data-testid="dash-scope">' + AW.options([{ value: 'all', label: '全部' }, { value: 'internal', label: '内部员工' }, { value: 'dealer', label: '经销商' }], d.roleScope) + '</select>' +
      '<span class="spacer"></span><span class="small muted">当前：' + esc(m.label) + ' · ' + esc(scopeLabel(d.roleScope)) + '（' + esc(m.start) + ' ~ ' + esc(m.end) + '）</span></div></div></div>' +
      '<div class="kpi-grid" data-testid="dash-kpis">' + kpiCards + '</div>' +
      '<div class="mini-grid" data-testid="dash-minis">' + miniCards + '</div>' +
      '<div class="grid" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);margin-bottom:12px">' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">访问与检索趋势</h3><p class="card-sub">每日文档访问量（A03）与检索次数（B01）</p></div><div class="chart-legend"><span><span class="legend-dot" style="background:#1f5eff"></span>文档访问量</span><span><span class="legend-dot" style="background:#7c3aed"></span>检索次数</span></div></div><div class="card-body" data-testid="trend-card">' + trendSvg + '</div></div>' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">问答效果趋势</h3><p class="card-sub">有效回答率（C04）与好评率（C09）</p></div><div class="chart-legend"><span><span class="legend-dot" style="background:#0e9f6e"></span>有效回答率</span><span><span class="legend-dot" style="background:#f59e0b"></span>好评率</span></div></div><div class="card-body" data-testid="qa-trend-card">' + qaTrendSvg + '</div></div>' +
      '</div>' +
      '<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-bottom:12px">' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">空间访问分布</h3><p class="card-sub">各知识空间访问量占比（A03 按空间）</p></div></div><div class="card-body">' + distBars + '</div></div>' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">热门文档 TOP5</h3><p class="card-sub">按访问量 PV 降序（A10）' + (d.roleScope === 'dealer' ? ' · 对外版集合' : '') + '</p></div></div><div class="card-body">' + topHtml + '</div></div>' +
      '</div>' +
      '<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">检索热词 TOP6</h3><p class="card-sub">热门检索词（B11），敏感词已按词库过滤</p></div></div><div class="card-body">' + hotBars + '</div></div>' +
      '<div class="card"><div class="card-head"><div><h3 class="card-title">治理待办</h3><p class="card-sub">过期/临期/待审批/低效/未命中（实时 + 模拟）</p></div></div><div class="card-body">' + govHtml + '</div></div>' +
      '</div>';
  };
  AW.actions['dash-range'] = function (el) { AW.ui.dashboard.range = el.dataset.val; AW.render(); };
  AW.changeActions['dash-scope'] = function (el) { AW.ui.dashboard.roleScope = el.value; AW.render(); };
  AW.actions['dashboard-export'] = function () {
    const d = AW.ui.dashboard;
    const m = buildDashModel(d.range, d.roleScope);
    const scope = scopeLabel(d.roleScope);
    const filename = '知识数据看板_' + m.start + '_' + m.end + '_' + scope + '.csv';
    const headers = ['区块', '指标/项目', '数值', '口径/说明'];
    const rows = [];
    rows.push(['KPI', '文档总数', m.dyn.docTotal, '已发布 + 已过期（实时计算）']);
    rows.push(['KPI', '新增文档', m.kpi.newDocs, '周期内首次发布']);
    rows.push(['KPI', '文档访问量 PV', m.kpi.pv, '同一用户同一文档 30 分钟内去重']);
    rows.push(['KPI', '访问用户数 UV', m.kpi.uv, '去重用户']);
    rows.push(['KPI', '检索次数', m.kpi.searches, '关键词非空 · 5 秒防抖去重']);
    rows.push(['KPI', '零结果率', m.kpi.zeroRate.toFixed(1) + '%', '零结果检索 / 检索总次数']);
    rows.push(['KPI', '问答提问数', m.kpi.qaAsks, '用户提问数']);
    rows.push(['KPI', '有效回答率', m.kpi.validRate.toFixed(1) + '%', '带引用有效回答 / 提问总数']);
    rows.push(['二级指标', '文档访问覆盖率', m.kpi.coverage.toFixed(1) + '%', '被访问文档数 / 期末已发布文档总数']);
    rows.push(['二级指标', '平均阅读时长', fmtDuration(m.kpi.avgRead), '有效停留时长均值（剔除 <3 秒）']);
    rows.push(['二级指标', '检索点击率', m.kpi.ctr.toFixed(1) + '%', '有点击的检索 / 检索总次数']);
    rows.push(['二级指标', '引用覆盖率', m.kpi.citationCoverage + '%', '含引用有效回答 / 有效回答']);
    rows.push(['二级指标', '好评率', m.kpi.goodRate.toFixed(1) + '%', '点赞 /（点赞 + 点踩）']);
    rows.push(['二级指标', '过期文档数', m.dyn.expired, '已超过有效期仍发布中的文档数']);
    m.topDocs.forEach((t, i) => rows.push(['热门文档', (i + 1) + '. ' + t.title, t.views, t.space]));
    m.hotQueries.forEach(q => rows.push(['检索热词', q.q, q.count, '检索次数']));
    rows.push(['治理待办', '7 天内到期', m.dyn.near, '未来 30 天内到期（当前展示 7 天口径示例）']);
    rows.push(['治理待办', '待审批单据', m.dyn.pending, '审批中单据数']);
    rows.push(['治理待办', '低效文档', m.governance.lowEff, '90 天内访问量 < 10 的已发布文档']);
    rows.push(['治理待办', '未命中问题', m.governance.unanswered.join('；'), '无依据拒答问题聚类 TOP']);
    const meta = AW.exportCSV(filename, headers, rows);
    AW.audit('数据', '导出报表', '报表：知识数据看板（' + m.label + ' · ' + scope + '）', '成功', '文件名 ' + filename + '，共 ' + rows.length + ' 行');
    AW.toast('已导出 ' + filename + '（' + rows.length + ' 行 · 演示导出）', 'success');
    AW.render();
  };

  /* ============================================================
   * P13 报表中心
   * ============================================================ */
  function governanceRows(spaceId) {
    const docs = AW.store.docs.filter(d => spaceId === 'all' || d.spaceId === spaceId);
    const out = [];
    docs.forEach(d => {
      const sp = AW.getSpace(d.spaceId) || {};
      const daysLeft = AW.daysUntil(d.expireAt);
      const expired = d.status === 'expired' || (daysLeft != null && daysLeft < 0 && d.status === 'published');
      const near = d.status === 'published' && daysLeft != null && daysLeft >= 0 && daysLeft <= 30;
      const lowEff = ['published'].includes(d.status) && (d.views || 0) < 100;
      let suggestion = '';
      if (d.status === 'expired') suggestion = '已过期，请更新或下线，并指向最新替代版本';
      else if (d.status === 'pending') suggestion = '待审批，请审批人及时处理';
      else if (d.status === 'draft') suggestion = '草稿未提交，请完善后提交审批或清理';
      else if (d.status === 'rejected') suggestion = '已驳回，请按驳回意见修改后重新提交';
      else if (near) suggestion = '将于 ' + d.expireAt + ' 到期，请尽快复审或更新';
      else if (lowEff) suggestion = '近 90 天访问量较低，建议评估保留价值或加强推广';
      if (!suggestion) return;
      out.push({ doc: d, space: sp.name || '', status: AW.STATUS_LABEL[d.status] || d.status, daysLeft: daysLeft == null ? '—' : String(daysLeft), suggestion: suggestion });
    });
    const order = { '已过期': 0, '待审批': 1, '已驳回': 2, '草稿': 3, '已发布': 4 };
    out.sort((a, b) => (order[a.status] - order[b.status]) || String(b.doc.updatedAt).localeCompare(String(a.doc.updatedAt)));
    return out;
  }
  function buildReportData(reportId, range, spaceId) {
    const rep = window.MOCK_DATA.REPORTS.find(r => r.id === reportId) || window.MOCK_DATA.REPORTS[0];
    const all = window.MOCK_DATA.REPORTS;
    let rows = [];
    if (reportId === 'rep-access') {
      const docs = AW.store.docs.filter(d => ['published', 'expired'].includes(d.status) && (spaceId === 'all' || d.spaceId === spaceId)).slice().sort((a, b) => b.views - a.views);
      rows = docs.map(d => [d.id, d.title, (AW.getSpace(d.spaceId) || {}).name || '', AW.VIS_LABEL[d.visibility] || '', d.views, Math.round(d.views * 0.31), 110 + (d.views % 9) * 17, d.downloads, d.favorites, d.status === 'expired' ? '已过期' : '正常']);
      return { report: rep, rows: rows, spaceScoped: true };
    }
    if (reportId === 'rep-search') {
      return { report: rep, rows: all.find(r => r.id === 'rep-search').rows.map(r => r.slice()), spaceScoped: false };
    }
    if (reportId === 'rep-qa') {
      return { report: rep, rows: all.find(r => r.id === 'rep-qa').rows.map(r => r.slice()), spaceScoped: false };
    }
    if (reportId === 'rep-governance') {
      const list = governanceRows(spaceId);
      return { report: rep, rows: list.map(x => [x.doc.id, x.doc.title, x.space, x.doc.ownerName, x.status, x.doc.expireAt || '—', x.daysLeft, x.doc.views, x.suggestion]), spaceScoped: true };
    }
    // rep-audit
    return { report: rep, rows: AW.store.auditLogs.slice(0, 60).map(l => [l.time, l.actor, l.role, l.module, l.action, l.object, l.result, l.detail]), spaceScoped: false };
  }
  AW.beforeRender['reports'] = function () {
    const r = AW.ui.reports;
    if (!window.MOCK_DATA.REPORTS.some(x => x.id === r.reportId)) r.reportId = 'rep-access';
    if (!['7', '30', '90'].includes(r.range)) r.range = '7';
    if (!r.spaceId) r.spaceId = 'all';
  };
  AW.pageRenderers['reports'] = function () {
    const r = AW.ui.reports;
    const reports = window.MOCK_DATA.REPORTS;
    const cur = reports.find(x => x.id === r.reportId) || reports[0];
    const data = buildReportData(cur.id, r.range, r.spaceId);
    const rd = AW.rangeDates(parseInt(r.range, 10));
    const spaceOpts = [{ value: 'all', label: '全部空间' }].concat(AW.store.spaces.map(s => ({ value: s.id, label: s.name })));
    const previewRows = data.rows.slice(0, 12);
    const tableHtml = previewRows.length
      ? '<div class="table-wrap"><table class="table compact" data-testid="report-table"><thead><tr>' + cur.columns.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + previewRows.map(row => '<tr>' + row.map(cell => '<td>' + esc(String(cell)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'
      : AW.empty('📭', '所选筛选下暂无数据', '可尝试调整时间范围或空间筛选。');
    const subs = r.subscribed || [];
    const listHtml = reports.map(rep => '<div class="report-item' + (rep.id === cur.id ? ' active' : '') + '" data-action="report-select" data-id="' + rep.id + '" data-testid="report-item-' + rep.id + '"><div class="report-name">' + esc(rep.name) + '</div><div class="report-desc">' + esc(rep.desc) + '</div><div class="report-time">最近生成：' + esc(rep.updatedAt) + '</div></div>').join('');
    const exportRows = storeExportsHtml();
    return AW.pageHead('报表中心', '标准化报表查看、导出与订阅：文档访问、检索分析、问答效果、内容治理、权限与安全审计。导出为真实 CSV（UTF-8 BOM），命名遵循《指标口径与报表导出说明》。', '') +
      '<div class="report-layout">' +
      '<div><div class="card" style="margin-bottom:12px"><div class="card-head"><h3 class="card-title">报表目录</h3><span class="badge badge-blue">' + reports.length + ' 类</span></div><div class="card-body" style="padding:9px">' + listHtml + '</div></div>' +
      '<div class="card"><div class="card-head"><h3 class="card-title">最近导出记录</h3><span class="small muted">导出行为写入操作日志</span></div><div class="card-body" style="padding:0">' + exportRows + '</div></div></div>' +
      '<div><div class="card" style="margin-bottom:12px"><div class="card-head"><div><h3 class="card-title" data-testid="report-title">' + esc(cur.name) + '</h3><p class="card-sub">' + esc(cur.desc) + ' · 最近生成 ' + esc(cur.updatedAt) + '</p></div><div class="inline-actions">' + (subs.length ? '<span class="badge badge-green">已订阅 ' + subs.length + '</span>' : '') + '<button class="btn btn-sm" data-action="report-subscribe-open" data-testid="report-subscribe-btn">🔔 订阅</button><button class="btn btn-primary btn-sm" data-action="report-export" data-testid="report-export-btn">⬇ 导出 CSV</button></div></div>' +
      '<div class="card-body"><div class="toolbar">' +
      '<span class="small muted" style="font-weight:650">时间范围：</span><select class="select sm" style="width:auto" data-change-action="report-filter" data-key="range" data-testid="report-range">' + AW.options([{ value: '7', label: '近 7 天' }, { value: '30', label: '近 30 天' }, { value: '90', label: '近 90 天' }], r.range) + '</select>' +
      '<span class="small muted" style="font-weight:650">空间：</span><select class="select sm" style="width:auto" data-change-action="report-filter" data-key="spaceId" data-testid="report-space">' + AW.options(spaceOpts, r.spaceId) + '</select>' +
      '<span class="spacer"></span><span class="small muted" data-testid="report-summary">共 <b>' + data.rows.length + '</b> 行 · 导出文件：<span class="mono">' + esc(cur.name + '_' + rd.start + '_' + rd.end + '_全部.csv') + '</span></span></div>' +
      (!data.spaceScoped ? '<div class="hint" style="margin-bottom:8px">提示：检索分析 / 问答效果 / 审计报表按全平台维度统计，空间筛选仅作用于「文档访问报表」与「内容治理报表」。</div>' : '') +
      (previewRows.length > 12 ? '<div class="hint" style="margin-bottom:6px">预览展示前 12 行，导出包含全部 ' + data.rows.length + ' 行。</div>' : '') +
      tableHtml +
      '<div class="row" style="margin-top:10px;justify-content:space-between"><span class="small muted">口径版本 v1.0 · 比率分母为 0 时展示「—」· 导出为当前筛选与权限范围</span><span class="small muted">数据更新至 ' + esc(window.MOCK_DATA.DASHBOARD.updatedAt) + '（T+1）</span></div>' +
      '</div></div></div></div>';
  };
  function storeExportsHtml() {
    const arr = AW.store.exports || [];
    if (!arr.length) return '<div class="card-body" style="padding:12px 14px"><p class="small muted" style="margin:0">暂无导出记录。在报表或看板点击「导出 CSV」后会出现在这里。</p></div>';
    return '<div class="table-wrap"><table class="table compact" data-testid="export-records"><thead><tr><th>文件名</th><th>行数</th><th>导出人</th><th>时间</th></tr></thead><tbody>' + arr.slice(0, 8).map(e => '<tr><td class="mono small">' + esc(e.filename) + '</td><td>' + e.rows + '</td><td>' + esc(e.operator) + '</td><td class="small">' + esc(e.time) + '</td></tr>').join('') + '</tbody></table></div>';
  }
  AW.actions['report-select'] = function (el) { AW.ui.reports.reportId = el.dataset.id; AW.render(); };
  AW.changeActions['report-filter'] = function (el) { AW.ui.reports[el.dataset.key] = el.value; AW.render(); };
  AW.actions['report-export'] = function () {
    const r = AW.ui.reports;
    const cur = window.MOCK_DATA.REPORTS.find(x => x.id === r.reportId) || window.MOCK_DATA.REPORTS[0];
    const data = buildReportData(cur.id, r.range, r.spaceId);
    if (!data.rows.length) { AW.toast('当前筛选下没有可导出的数据', 'warn'); return; }
    const rd = AW.rangeDates(parseInt(r.range, 10));
    const filename = cur.name + '_' + rd.start + '_' + rd.end + '_全部.csv';
    AW.exportCSV(filename, cur.columns, data.rows);
    AW.audit('数据', '导出报表', '报表：' + cur.name + '（近 ' + r.range + ' 天 · ' + (r.spaceId === 'all' ? '全部空间' : AW.orgNameSafeSpace(r.spaceId)) + '）', '成功', '文件名 ' + filename + '，共 ' + data.rows.length + ' 行');
    AW.toast('已导出 ' + filename + '（' + data.rows.length + ' 行），导出记录与操作日志已更新', 'success');
    AW.render();
  };
  AW.orgNameSafeSpace = function (spaceId) { const s = AW.getSpace(spaceId); return s ? s.name : spaceId; };
  AW.actions['report-subscribe-open'] = function () {
    const cur = window.MOCK_DATA.REPORTS.find(x => x.id === AW.ui.reports.reportId) || window.MOCK_DATA.REPORTS[0];
    AW.openModal({
      title: '订阅报表', sub: cur.name + ' · 定时生成并推送至飞书', size: 'sm', testid: 'subscribe-modal',
      body: '<div class="field"><label>推送频率</label><select class="select" id="subFreq" data-testid="sub-freq">' + AW.options([{ value: '日报（每日 08:00）', label: '日报（每日 08:00）' }, { value: '周报（每周一 08:00）', label: '周报（每周一 08:00）' }, { value: '月报（每月 3 日 08:00）', label: '月报（每月 3 日 08:00）' }], '周报（每周一 08:00）') + '</select></div>' +
        '<div class="field"><label>接收人</label><select class="select" id="subTarget" data-testid="sub-target">' + AW.options([{ value: '飞书群：知识运营群', label: '飞书群：知识运营群' }, { value: '飞书群：渠道运营部', label: '飞书群：渠道运营部' }, { value: '个人（当前用户）', label: '个人（当前用户）' }], '飞书群：知识运营群') + '</select></div>' +
        '<div class="field"><label>筛选条件</label><input class="input" value="时间范围：近 ' + AW.ui.reports.range + ' 天 · 空间：全部" readonly></div><div class="hint">订阅生成后通过飞书消息 / 群卡片推送下载链接；变更订阅会记录操作日志（演示配置）。</div>',
      footer: '<button class="btn" data-action="modal-close">取消</button><button class="btn btn-primary" data-action="report-subscribe-save" data-id="' + cur.id + '" data-testid="subscribe-save-btn">保存订阅</button>'
    });
  };
  AW.actions['report-subscribe-save'] = function (el) {
    const cur = window.MOCK_DATA.REPORTS.find(x => x.id === el.dataset.id);
    const freq = AW.val('subFreq') || '周报（每周一 08:00）';
    const target = AW.val('subTarget') || '飞书群：知识运营群';
    if (!AW.ui.reports.subscribed) AW.ui.reports.subscribed = [];
    AW.ui.reports.subscribed.push({ reportId: el.dataset.id, freq: freq, target: target });
    AW.audit('数据', '订阅报表', '报表：' + (cur ? cur.name : el.dataset.id), '成功', freq + ' → ' + target);
    AW.closeModal();
    AW.toast('订阅已创建：' + (cur ? cur.name : '') + ' · ' + freq + ' → ' + target + '（演示）', 'success');
    AW.render();
  };
})();
