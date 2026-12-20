/* ==================================================================
   站内搜索 —— 顶栏那枚「搜索 /」打开的一条正经搜索栏
   · 索引两块：30 枚点位（来自 app.js 暴露的 window.CSApp.spots）+ 6 个页面/锚点
   · 点位命中后跳到 spots.html?q=名字，落地就是已经筛好的一屏（app.js 里读 ?q=）
   · 键盘：/ 或 ⌘K 唤起，↑↓ 选，Enter 打开，Esc 关
   ================================================================== */
(function () {
  'use strict';

  var input   = document.getElementById('csSearchInput');
  var listBox = document.getElementById('csSearchList');
  var panel   = document.getElementById('csSearch');
  var trigger = document.getElementById('hdSearch');
  var hint    = document.getElementById('csSearchHint');
  if (!input || !listBox || !panel || !trigger) return;

  /* ---------------------------------------------------------------
     1. 索引：页面与锚点（写死的静态清单）+ 点位（CSApp 提供）
     --------------------------------------------------------------- */
  var PAGES = [
    { href:'index.html',              title:'首页',       sub:'四幕背景 · 章面图鉴 · 数据条', keys:'首页 封面 首屏 四幕 晨 昼 昏 夜 天色 数据 图鉴 atlas story' },
    { href:'spots.html',              title:'打卡点位',   sub:'30 枚章 · 按册与时段筛选',     keys:'点位 景点 打卡 盖章 筛选 全部 地图 哪个' },
    { href:'routes.html',             title:'集章动线',   sub:'三条动线 · 规则问答',          keys:'动线 路线 攻略 行程 时间 顺序 规则 faq 问答' },
    { href:'passport.html',           title:'我的集章册', sub:'整册进度 · 章墙 · 成就徽章',   keys:'集章册 我的 进度 章墙 徽章 成就 记录 收集' },
    { href:'join.html',               title:'须知 · 入驻', sub:'集章须知 · 商家入驻 · 留言墙', keys:'须知 规则 入驻 商家 合作 留言 墙 贴纸 申请' },
    { href:'login.html',              title:'登录 / 注册', sub:'手机号登录，章跟着账号走',     keys:'登录 注册 账号 手机 验证码 密码' },
    { href:'index.html#atlas',        title:'章面图鉴',   sub:'首页 · 三十枚章面一次看全',    keys:'图鉴 章面 印章 一览 三十' },
    { href:'index.html#story',        title:'四幕背景',   sub:'首页 · 晨昼昏夜随滚动换景',    keys:'四幕 背景 滚动 晨 昼 昏 夜 换景' },
    { href:'passport.html#stampWall', title:'章墙',       sub:'我的集章册 · 已集与未集',      keys:'章墙 墙 收集 已集 未集' },
    { href:'passport.html#badgeBox',  title:'成就徽章',   sub:'我的集章册 · 八枚徽记',        keys:'徽章 成就 奖励 八枚' },
    { href:'passport.html#recList',   title:'盖印记录',   sub:'我的集章册 · 每一枚的时间',    keys:'记录 时间 历史 盖印' },
    { href:'routes.html#faq',         title:'规则问答',   sub:'集章动线 · 六个常见问题',      keys:'问答 常见 问题 规则 faq' },
    { href:'join.html#rules',         title:'集章须知',   sub:'须知 · 怎么盖、怎么换',        keys:'须知 规则 盖章 说明 怎么' },
    { href:'join.html#applyForm',     title:'商家入驻',   sub:'须知 · 扫码或定位提交',        keys:'入驻 商家 合作 申请 扫码 定位' },
    { href:'join.html#wallTitle',     title:'留言墙',     sub:'须知 · 旅人贴纸与回信',        keys:'留言 墙 贴纸 评论 发一句' }
  ];

  function spots() {
    var app = window.CSApp;
    if (!app || !app.spots) return [];
    return app.spots;
  }

  function pageRows() {
    return PAGES.map(function (p) {
      return { kind:'页面', title:p.title, sub:p.sub, href:p.href, hay:(p.title + ' ' + p.keys).toLowerCase() };
    });
  }

  // 章墙上的 16 枚「离线章」：没有自己的一页，但名字要能搜到，落到章墙去看
  function offlineRows() {
    var list = (window.CSApp && window.CSApp.offline) || [];
    return list.map(function (s) {
      return {
        kind:'章面', title:s.name, sub:'章墙 · 离线章面（未开点位）',
        href:'passport.html#stampWall', hay:(s.name + ' 章墙 离线 章面 印章').toLowerCase(),
        name:s.name.toLowerCase()
      };
    });
  }

  function spotRows() {
    var books = (window.CSApp && window.CSApp.books) || {};
    return spots().map(function (s) {
      var book = books[s.book] ? books[s.book].name : '';
      var hay = [s.name, s.seal, s.area, s.kind, s.chapter, s.intro, s.addr, book].join(' ').toLowerCase();
      return {
        kind:'点位', title:s.name, sub:[s.area, s.kind, book].filter(Boolean).join(' · '),
        href:'spots.html?q=' + encodeURIComponent(s.name), hay:hay, name:s.name.toLowerCase()
      };
    });
  }

  /* ---------------------------------------------------------------
     2. 匹配与排序：名字前缀命中最优先，其次名字包含，最后其它字段包含
     --------------------------------------------------------------- */
  function score(row, q) {
    if (!q) return 1;
    if (row.name && row.name.indexOf(q) === 0) return 5;
    if (row.name && row.name.indexOf(q) > -1) return 4;
    if (row.hay.indexOf(q) > -1) return row.kind === '点位' ? 2 : 1;
    return 0;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c];
    });
  }

  function mark(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    var i = safe.toLowerCase().indexOf(q);
    if (i < 0) return safe;
    return safe.slice(0, i) + '<mark>' + safe.slice(i, i + q.length) + '</mark>' + safe.slice(i + q.length);
  }

  var active = -1;
  var rows = [];      // 当前可点的一行行（按显示顺序）

  var KIND_ORDER = { '点位':0, '章面':1, '页面':2 };

  function build(q) {
    var all = spotRows().concat(offlineRows()).concat(pageRows());
    var q2 = (q || '').trim().toLowerCase();
    var hit = all
      .map(function (r) { return { r:r, s:score(r, q2) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) {
        if (b.s !== a.s) return b.s - a.s;
        if (a.r.kind !== b.r.kind) return KIND_ORDER[a.r.kind] - KIND_ORDER[b.r.kind];
        return 0;
      })
      .map(function (x) { return x.r; });
    return q2 ? hit.slice(0, 12) : hit.filter(function (r) { return r.kind === '页面'; }).slice(0, 8);
  }

  function render(q) {
    rows = build(q);
    active = rows.length ? 0 : -1;

    if (!rows.length) {
      listBox.innerHTML = '<div class="cs-empty">没找到「' + esc((q || '').trim()) + '」。<br><span>试试「粉」「书院」「夜市」「章墙」，或点位名里的一个字。</span></div>';
      hint.textContent = '0 条结果';
      return;
    }

    var q2 = (q || '').trim().toLowerCase();
    var html = '';
    var lastKind = '';
    rows.forEach(function (r, i) {
      if (r.kind !== lastKind) {
        lastKind = r.kind;
        html += '<div class="cs-group" role="presentation">' + r.kind + '</div>';
      }
      html += '<a class="cs-row' + (i === 0 ? ' is-active' : '') + '" role="option" aria-selected="' + (i === 0) +
        '" data-i="' + i + '" href="' + r.href + '">' +
        '<span class="cs-dot" aria-hidden="true"></span>' +
        '<span class="cs-txt"><b>' + mark(r.title, q2) + '</b><i>' + mark(r.sub, q2) + '</i></span>' +
        '<span class="cs-go" aria-hidden="true">↵</span>' +
      '</a>';
    });
    listBox.innerHTML = html;
    var total = spots().length + ((window.CSApp && window.CSApp.offline) || []).length;
    hint.textContent = q2 ? ('找到 ' + rows.length + ' 条') : (total + ' 枚章 · ' + PAGES.length + ' 个页面');
  }

  function setActive(i) {
    if (!rows.length) return;
    active = (i + rows.length) % rows.length;
    Array.prototype.forEach.call(listBox.querySelectorAll('.cs-row'), function (el, k) {
      var on = k === active;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && el.scrollIntoView) el.scrollIntoView({ block:'nearest' });
    });
  }

  /* ---------------------------------------------------------------
     3. 开关：顶栏按钮、/ 与 ⌘K 唤起；Esc、遮罩、点结果关
     --------------------------------------------------------------- */
  var lastFocus = null;

  function open() {
    if (!panel.hidden) return;
    lastFocus = document.activeElement;
    panel.hidden = false;
    panel.classList.add('is-on');
    trigger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    input.value = '';
    render('');
    input.focus();
  }

  function close() {
    if (panel.hidden) return;
    panel.classList.remove('is-on');
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  trigger.addEventListener('click', open);

  panel.addEventListener('click', function (e) {
    if (e.target.closest('[data-cs-close]')) { close(); return; }
    var row = e.target.closest('.cs-row');
    if (row) close();          // 正常走 <a href>，先收起面板（跳转失败也不会卡住）
  });

  input.addEventListener('input', function (e) { render(e.target.value); });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') {
      if (active > -1 && rows[active]) {
        e.preventDefault();
        window.location.href = rows[active].href;
      }
    } else if (e.key === 'Escape') { e.preventDefault(); close(); }
  });

  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault(); open(); return;
    }
    if (e.key === '/' && !typing && panel.hidden) { e.preventDefault(); open(); return; }
    if (e.key === 'Escape' && !panel.hidden) { close(); }
  });

  // 面板里首次渲染一份「页面」清单，用户点开就有东西可看（也方便静态审查）
  render('');
})();
