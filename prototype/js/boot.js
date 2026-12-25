/* 知源 · 企业知识库平台 演示原型 —— 启动与全局事件 */
(function () {
  const AW = window.AW;

  AW.actions['open-doc'] = function (el) { AW.closeModal(); AW.go('doc-detail', { id: el.dataset.id }); };
  AW.actions['stat-route'] = function (el) { AW.closeModal(); AW.go(el.dataset.page || 'workbench', el.dataset.id ? { id: el.dataset.id } : null); };
  AW.actions['open-notifs'] = function () {
    const list = AW.store.notifications || [];
    AW.openModal({
      title: '通知中心', sub: '审批、到期、权限与安全提醒', size: 'md', testid: 'notif-modal',
      body: list.length ? list.map(n => '<div class="gov-item" style="margin-bottom:6px"><div><div style="font-weight:650;color:var(--text)">' + AW.esc(n.title) + '</div><div class="small muted">' + AW.esc(n.desc) + ' · ' + AW.esc(n.time) + '</div></div><button class="btn btn-xs" data-action="stat-route" data-page="' + AW.esc(n.page || 'workbench') + '">前往</button></div>').join('') : AW.empty('🔔', '暂无通知', '审批、到期与安全事件提醒会出现在这里。'),
      footer: '<button class="btn btn-primary" data-action="modal-close">关闭</button>'
    });
  };

  document.addEventListener('click', function (e) {
    const t = e.target;
    if (t && t.matches && t.matches('[data-modal-backdrop]')) { AW.closeModal(); return; }
    const el = t && t.closest ? t.closest('[data-action]') : null;
    if (!el) return;
    const fn = AW.actions[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    try { fn(el, e); }
    catch (err) {
      console.error('[action:' + el.dataset.action + ']', err);
      AW.toast('操作出错：' + (err && err.message ? err.message : err), 'error');
    }
  });

  document.addEventListener('change', function (e) {
    const el = e.target && e.target.closest ? e.target.closest('[data-change-action]') : null;
    if (!el) return;
    const fn = AW.changeActions[el.dataset.changeAction];
    if (!fn) return;
    try { fn(el, e); }
    catch (err) { console.error('[change:' + el.dataset.changeAction + ']', err); AW.toast('操作出错：' + (err && err.message ? err.message : err), 'error'); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    const t = e.target;
    if (!t) return;
    if (t.id === 'searchInput' || t.id === 'globalSearchInput') {
      e.preventDefault();
      AW.submitGlobalSearch(t.value);
    } else if (t.id === 'qaInput' && !e.shiftKey) {
      e.preventDefault();
      AW.sendQuestion(t.value);
    } else if (t.id === 'spaceQ') {
      e.preventDefault();
      AW.ui.spaces.q = t.value || '';
      AW.render();
    } else if (t.id === 'auditKeyword') {
      e.preventDefault();
      AW.ui.system.logKeyword = t.value || '';
      AW.render();
    }
  });

  window.addEventListener('hashchange', function () { AW.handleRoute(); });

  function boot() {
    const h = location.hash;
    if (!h || h === '#' || h === '#/') {
      try { history.replaceState(null, '', '#/login'); } catch (e) { location.hash = '#/login'; }
    }
    AW.handleRoute();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
