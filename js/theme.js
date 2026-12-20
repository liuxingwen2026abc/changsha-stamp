/* ==================================================================
   朝暮主题：跟着北京时间走（全站共用，放在 <head> 里先上色，避免闪白）
   ------------------------------------------------------------------
   三种状态，点按钮循环：自动 → 朝 → 暮 → 自动
     auto   06:00–18:59 为「朝」，其余为「暮」，每分钟自检一次
     day    锁定日景（不跟随时间）
     night  锁定夜景（不跟随时间）
   记忆：localStorage  cs_theme_mode_v1
   外部接口：window.CSTheme.mode() / current() / set('auto'|'day'|'night')
   主题变化时在 document 上派发 cs:theme（detail: { theme, mode }）
   ================================================================== */
(function () {
  'use strict';

  var KEY = 'cs_theme_mode_v1';
  var DAY_START = 6;      // 06:00
  var DAY_END = 19;       // 19:00（18:59 仍是日景）
  var ORDER = ['auto', 'day', 'night'];

  var state = { mode:'auto' };
  var current = 'day';
  var timer = null;
  var sayTimer = null;

  function readMode() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY));
      return (v === 'day' || v === 'night' || v === 'auto') ? v : 'auto';
    } catch (e) { return 'auto'; }
  }

  function writeMode(mode) {
    try { window.localStorage.setItem(KEY, JSON.stringify(mode)); } catch (e) {}
  }

  /* 北京时间的小时（本机时区不重要，一律换算到 Asia/Shanghai） */
  function bjHour() {
    try {
      var s = new Intl.DateTimeFormat('en-GB', {
        timeZone:'Asia/Shanghai', hour:'2-digit', minute:'2-digit', hour12:false
      }).format(new Date());
      var p = s.split(':');
      return Number(p[0]) + Number(p[1]) / 60;
    } catch (e) {
      var d = new Date();
      return d.getHours() + d.getMinutes() / 60;
    }
  }

  function byTime() {
    var h = bjHour();
    return (h >= DAY_START && h < DAY_END) ? 'day' : 'night';
  }

  function hhmm() {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone:'Asia/Shanghai', hour:'2-digit', minute:'2-digit', hour12:false
      }).format(new Date());
    } catch (e) { return ''; }
  }

  function resolve() { return state.mode === 'auto' ? byTime() : state.mode; }

  /* 画到页面：<html data-theme> + 按钮上的一个字 */
  function paint(announce) {
    var next = resolve();
    var changed = next !== current;
    current = next;
    document.documentElement.setAttribute('data-theme', next);

    var txt = state.mode === 'auto' ? '自' : (next === 'night' ? '暮' : '朝');
    var tip = state.mode === 'auto'
      ? '正在跟随北京时间' + (hhmm() ? '（' + hhmm() + '）' : '') + '：现在是' + (next === 'night' ? '夜景' : '日景') + '，点一下可锁定'
      : '已锁定为' + (next === 'night' ? '夜景' : '日景') + '，点一下继续切换';

    ['themeTxt', 'lpThemeTxt'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = txt;
    });
    ['themeBtn', 'lpTheme'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.setAttribute('aria-label', tip);
      el.setAttribute('title', tip);
      el.classList.toggle('is-auto', state.mode === 'auto');
    });

    if (changed || announce) {
      document.dispatchEvent(new CustomEvent('cs:theme', {
        detail:{ theme:next, mode:state.mode }
      }));
    }
    return changed;
  }

  function say(msg) {
    var el = document.getElementById('toast') || document.getElementById('lpToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    window.clearTimeout(sayTimer);
    sayTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 2800);
  }

  function set(mode, quiet) {
    state.mode = mode;
    writeMode(mode);
    var t = paint(true);
    if (!quiet) {
      if (mode === 'auto') {
        say('已交给时间：现在 ' + (hhmm() || '—') + '，' + (current === 'night' ? '夜章时段' : '日景时段'));
      } else {
        say(mode === 'night' ? '锁定夜景：灯关了一半' : '锁定日景：天光正好');
      }
    }
    return t;
  }

  function cycle() {
    var i = ORDER.indexOf(state.mode);
    set(ORDER[(i + 1) % ORDER.length]);
  }

  function tick() {
    if (state.mode !== 'auto') return;
    // 页面看不见时不算数，回来那一刻再对齐
    if (document.hidden) return;
    if (paint(true)) say(current === 'night' ? '天光变了——现在是夜章时间' : '天亮了——晨光时间');
  }

  /* 首次上色：脚本在 <head>，此刻按钮还不存在，只设 data-theme */
  state.mode = readMode();
  paint(false);

  function bind() {
    ['themeBtn', 'lpTheme'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn && !btn.dataset.themeBound) {
        btn.dataset.themeBound = '1';
        btn.addEventListener('click', cycle);
      }
    });
    state.mode = readMode();     // 别的标签页可能改过
    paint(false);
    window.clearInterval(timer);
    timer = window.setInterval(tick, 60000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('storage', function (e) {
      if (e.key !== KEY) return;
      state.mode = readMode();
      paint(true);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }

  window.CSTheme = {
    mode: function () { return state.mode; },
    current: function () { return current; },
    set: set
  };
})();
