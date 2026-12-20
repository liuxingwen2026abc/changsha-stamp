/* ==================================================================
   登录门禁 —— 未登录不许进站
   ------------------------------------------------------------------
   · 放在 <head>、排在一切渲染之前：先把 <html> 标成 gate-pending（body 不可见），
     已登录立刻解锁；未登录立刻 replace 到 login.html?next=原页面
   · 挡住的是「先看到内容再被踢走」的闪屏：门没开时一像素都不画
   · localStorage 被禁用时 fail-open —— 宁可放行，也不要把人永远锁在门外
   ================================================================== */
(function () {
  'use strict';

  var KEY = 'cs_user_v1';
  var WHITELIST = ['index.html', 'spots.html', 'routes.html', 'passport.html', 'join.html'];
  var root = document.documentElement;
  var PAGE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // 登录页自己不设门禁，否则永远进不去
  if (PAGE === 'login.html') return;

  root.classList.add('gate-pending');

  function readUser() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      var u = JSON.parse(raw);
      // 只认「有手机号」的记录：空对象、手改的脏数据一律当未登录
      if (!u || typeof u !== 'object') return null;
      if (!u.phone || String(u.phone).length < 6) return null;
      return u;
    } catch (e) {
      return { phone:'000000', name:'访客', degraded:true };   // 存储不可用：放行
    }
  }

  function nextPath() {
    var p = PAGE;
    if (location.search) p += location.search;
    if (location.hash) p += location.hash;
    return p;
  }

  function signOut() {
    try { window.localStorage.removeItem(KEY); } catch (e) {}
    // 顺手清掉只属于这一次会话的痕迹，册子进度（cs_stamps_v1）保留在本机
    location.replace('login.html?signedout=1');
  }

  var user = readUser();

  if (!user) {
    location.replace('login.html?next=' + encodeURIComponent(nextPath()));
    return;
  }

  root.classList.remove('gate-pending');
  root.classList.add('is-auth');

  // 对外接口：账户卡、退出登录都用它，避免各处自己摸 localStorage
  window.CSGate = {
    user: function () { return user; },
    signedIn: function () { return true; },
    signOut: signOut,
    /** 只允许本站白名单页面，防开放重定向 */
    safeTarget: function (raw) {
      var m = /^([a-z-]+\.html)(\?[^#]*)?(#.*)?$/i.exec(String(raw || ''));
      if (!m || WHITELIST.indexOf(m[1].toLowerCase()) < 0) return 'index.html';
      return m[1] + (m[2] || '') + (m[3] || '');
    }
  };
})();
