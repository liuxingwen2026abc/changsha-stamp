/* ====================================================================
   登录 / 注册页脚本
   ① 朝暮主题记忆  ② 登录 / 注册切换  ③ 浮动标签与实时校验
   ④ 密码强度与表情  ⑤ 提交加载动效  ⑥ 第三方登录（模拟）
   ⑦ 连错三次的彩蛋插画  ⑧ 已登录状态与退出
   ==================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var KEY = { user:'cs_user_v1', theme:'cs_theme_v1', stamps:'cs_stamps_v1' };
  var DEMO = { phone:'13800000000', pwd:'cs2025' };

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { toast('浏览器不让存了，换个无痕窗口再试'); return false; }
  }

  /* ---------------- 轻提示 ---------------- */
  var toastEl = $('#lpToast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ---------------- 主题 ---------------- */
  // 朝暮主题交给 js/theme.js（head 里已上色，这里不再重复初始化）

  /* ---------------- 登录 / 注册切换 ---------------- */
  var mode = 'login';
  var tabs = $$('.auth-tab');
  var ink = $('.auth-ink');
  var submit = $('#authSubmit');
  var submitTxt = $('.as-txt', submit);
  var formErr = $('#formErr');

  function moveInk() {
    var on = $('.auth-tab.is-on');
    if (!on || !ink) return;
    ink.style.width = on.offsetWidth + 'px';
    ink.style.transform = 'translateX(' + on.offsetLeft + 'px)';
  }

  function setMode(next) {
    mode = next;
    tabs.forEach(function (t) {
      var on = t.dataset.mode === next;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    moveInk();

    var isReg = next === 'register';
    $('#fldName').hidden = !isReg;
    $('#fldPwd2').hidden = !isReg;
    $('#pwdMeter').hidden = !isReg;
    $('#agreeRow').hidden = !isReg;
    submitTxt.textContent = isReg ? '注册并开册' : '登录';
    formErr.textContent = '';
    ['#fldName', '#fldPhone', '#fldPwd', '#fldPwd2'].forEach(function (sel) {
      var f = $(sel); if (f) f.classList.remove('is-ok', 'is-err');
    });
    if (isReg) { $('#fName').focus(); } else { $('#fPhone').focus(); }
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setMode(t.dataset.mode); });
  });
  window.addEventListener('reset', moveInk);

  /* ---------------- 字段校验 ---------------- */
  var RULES = {
    fName: function (v) {
      if (v.length < 2) return '昵称短了点，至少 2 个字';
      if (v.length > 12) return '昵称长了点，12 个字以内';
      return '';
    },
    fPhone: function (v) {
      if (!v) return '手机号还没填';
      if (!/^1[3-9]\d{9}$/.test(v)) return '这不像一个手机号，11 位、1 开头';
      return '';
    },
    fPwd: function (v) {
      if (!v) return '密码还没填';
      if (mode === 'register') {
        if (v.length < 6) return '至少 6 位，安全一点';
        if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return '字母和数字都要有，别只用一种';
      }
      return '';
    },
    fPwd2: function (v) {
      if (!v) return '再输一次确认一下';
      if (v !== $('#fPwd').value) return '两次输入不一样，再对一遍';
      return '';
    }
  };

  function fieldOf(input) { return input.closest('.fld'); }

  function validate(input, quiet) {
    var rule = RULES[input.id];
    if (!rule) return true;
    var msg = rule(input.value.trim());
    var fld = fieldOf(input);
    if (!fld) return !msg;
    if (msg) {
      if (!quiet) fld.classList.add('is-err');
      fld.classList.remove('is-ok');
      return false;
    }
    fld.classList.remove('is-err');
    if (input.value.trim()) fld.classList.add('is-ok');
    return true;
  }

  ['#fName', '#fPhone', '#fPwd', '#fPwd2'].forEach(function (sel) {
    var input = $(sel);
    if (!input) return;
    input.addEventListener('input', function () {
      var fld = fieldOf(input);
      if (fld && fld.classList.contains('is-err')) validate(input, true);
      if (input.id === 'fPwd') { strength(input.value); if (mode === 'register') validate($('#fPwd2'), true); }
    });
    input.addEventListener('blur', function () { if (input.value.trim()) validate(input); });
  });

  /* ---------------- 密码强度与表情 ---------------- */
  var meter = $('#pwdMeter');
  var FACE = ['·', '😫', '😐', '🙂', '😎'];
  var TEXT = ['还没有输入密码', '太弱了，加两个数字', '能用了，再加点符号更好', '还不错', '很强，可以放心'];

  function strength(v) {
    if (!meter) return;
    var score = 0;
    if (v.length >= 6) score++;
    if (v.length >= 10) score++;
    if (/[A-Za-z]/.test(v) && /\d/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    if (!v) score = 0;
    else if (v.length < 6) score = 1;
    meter.setAttribute('data-score', String(score));
    $('#pmFace').textContent = FACE[score];
    $('#pmText').textContent = TEXT[score];
  }

  /* ---------------- 显示 / 隐藏密码 + Caps Lock ---------------- */
  var pwd = $('#fPwd');
  var eye = $('#pwdEye');
  var capsHint = $('#capsHint');

  if (eye && pwd) {
    eye.addEventListener('click', function () {
      var show = pwd.type === 'password';
      pwd.type = show ? 'text' : 'password';
      eye.textContent = show ? '隐' : '显';
      eye.setAttribute('aria-pressed', show ? 'true' : 'false');
      eye.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
      pwd.focus();
    });
    pwd.addEventListener('keyup', function (e) {
      if (!capsHint) return;
      var on = false;
      try { on = e.getModifierState && e.getModifierState('CapsLock'); } catch (err) {}
      capsHint.hidden = !on;
    });
    pwd.addEventListener('blur', function () { if (capsHint) capsHint.hidden = true; });
  }

  /* ---------------- 忘记密码 ---------------- */
  var forgot = $('#forgotBtn');
  if (forgot) {
    forgot.addEventListener('click', function () {
      var phone = $('#fPhone').value.trim();
      if (!/^1[3-9]\d{9}$/.test(phone)) { toast('先填个手机号，我才知道把验证码发给谁'); $('#fPhone').focus(); return; }
      toast('验证码已发到 ' + phone.slice(0, 3) + '****' + phone.slice(7) + '（演示环境不会真的发）');
    });
  }

  /* ---------------- 登录失败三次的插画 ---------------- */
  var fails = 0;
  var scene = $('#failScene');
  function openScene() { if (scene) { scene.hidden = false; } }
  function closeScene() { if (scene) { scene.hidden = true; } }
  if (scene) {
    scene.addEventListener('click', function (e) { if (e.target === scene) closeScene(); });
    $('#fsClose').addEventListener('click', closeScene);
    $('#fsDemo').addEventListener('click', function () {
      closeScene();
      $('#fPhone').value = DEMO.phone;
      $('#fPwd').value = DEMO.pwd;
      $('#fPhone').dispatchEvent(new Event('input', { bubbles: true }));
      $('#fPwd').dispatchEvent(new Event('input', { bubbles: true }));
      success('星辰', DEMO.phone, 'demo');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeScene(); });
  }

  /* ---------------- 成功 / 过场 ---------------- */
  var veil = $('#stampVeil');

  function success(name, phone, via) {
    var user = { name: name, phone: phone, time: new Date().toISOString(), via: via || 'password' };
    write(KEY.user, user);

    submit.classList.remove('is-loading');
    submit.classList.add('is-done');

    // 先让印章精灵报个喜，再走盖大章的过场
    if (window.CSDone) {
      CSDone(
        'welcome',
        mode === 'register' ? '开册成功' : '欢迎回来',
        mode === 'register'
          ? (name + '，册子已经翻开，先挑一枚盖着')
          : (name + '，你的册子还在原来的位置'),
        { duration:2800 }
      );
    }

    window.setTimeout(function () {
      if (veil) { veil.hidden = false; }
      window.setTimeout(function () {
        // 门禁把人挡在 ?next= 上，登录成功后原路送回（白名单校验过）
        window.location.href = nextPage();
      }, 1080);
    }, 1780);
  }

  /* ---------------- 提交 ---------------- */
  var form = $('#authForm');
  var PHONE_ERR = [
    '哎呀，密码好像不对，再试一次？',
    '还是不对。要不要点点「忘记密码」？',
    '第三回了，它也有点着急了。'
  ];

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formErr.textContent = '';

    var checks = [$('#fPhone'), $('#fPwd')];
    if (mode === 'register') checks = [$('#fName'), $('#fPhone'), $('#fPwd'), $('#fPwd2')];

    var ok = true;
    checks.forEach(function (input) {
      if (!validate(input)) ok = false;
    });
    if (mode === 'register' && !$('#chkAgree').checked) {
      ok = false;
      formErr.textContent = '协议还没勾，勾一下我们就开册';
    }
    if (!ok) {
      submit.animate(
        [{ transform:'translateX(0)' }, { transform:'translateX(-6px)' }, { transform:'translateX(5px)' }, { transform:'translateX(0)' }],
        { duration:260, easing:'ease-in-out' }
      );
      if (!formErr.textContent) formErr.textContent = '有几处还得再改改';
      return;
    }

    submit.classList.add('is-loading');

    var phone = $('#fPhone').value.trim();
    var pwdVal = $('#fPwd').value;

    window.setTimeout(function () {
      // 演示账号密码不对 → 报错并计数
      if (mode === 'login' && phone === DEMO.phone && pwdVal !== DEMO.pwd) {
        submit.classList.remove('is-loading');
        fails++;
        formErr.textContent = PHONE_ERR[Math.min(fails, PHONE_ERR.length) - 1];
        $('#fldPwd').classList.remove('is-ok');
        $('#fldPwd').classList.add('is-err');
        if (fails >= 3) { openScene(); fails = 0; }
        return;
      }

      var name = mode === 'register' ? $('#fName').value.trim() : (phone === DEMO.phone ? '星辰' : '旅人' + phone.slice(-4));
      success(name, phone, 'password');
    }, 900);
  });

  /* ---------------- 第三方登录（模拟） ---------------- */
  var THIRD_NAME = { wechat:'微信用户', google:'Google 用户', github:'GitHub 用户' };
  $$('.third-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.dataset.third;
      btn.classList.add('is-loading');
      toast('正在唤起' + THIRD_NAME[kind] + '授权…');
      window.setTimeout(function () {
        btn.classList.remove('is-loading');
        success(THIRD_NAME[kind] + '_' + Math.floor(1000 + Math.random() * 9000), '', kind);
      }, 1000);
    });
  });

  /* ---------------- 已登录状态 ---------------- */
  var card = $('#lpCard');
  var userCard = $('#lpUser');

  /* 门禁把人挡在 login.html?next=原页面，登录成功后按原路送回去。
     只认本站白名单页面，杜绝「?next=//evil.com」这种开放重定向。 */
  var WHITELIST = ['index.html', 'spots.html', 'routes.html', 'passport.html', 'join.html'];
  var TITLE = { 'index.html':'首页', 'spots.html':'打卡点位', 'routes.html':'集章动线', 'passport.html':'我的集章册', 'join.html':'须知 · 入驻' };

  function rawNext() {
    var raw = '';
    try { raw = new URLSearchParams(window.location.search).get('next') || ''; } catch (e) {}
    if (!raw) {
      try {
        var ref = document.referrer || '';
        var m = ref.match(/\/([a-z-]+\.html)(\?|#|$)/i);
        if (m && m[1].toLowerCase() !== 'login.html') raw = m[1];
      } catch (e) {}
    }
    return raw;
  }

  function nextPage() {
    var m = /^([a-z-]+\.html)(\?[^#]*)?(#.*)?$/i.exec(String(rawNext() || ''));
    if (!m || WHITELIST.indexOf(m[1].toLowerCase()) < 0) return 'index.html';
    return m[1] + (m[2] || '') + (m[3] || '');
  }

  function nextLabel() {
    var m = /^([a-z-]+\.html)/i.exec(nextPage());
    return (m && TITLE[m[1].toLowerCase()]) || '';
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) +
           ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function paintUser() {
    var u = read(KEY.user, null);
    // 没登录时「返回首页」点了只会被门禁原样弹回来，索性收起
    var back = document.querySelector('.lp-back');
    if (back) back.hidden = !u;
    if (!u) {
      card.hidden = false;
      userCard.hidden = true;
      return;
    }
    card.hidden = true;
    userCard.hidden = false;

    $('#luName').textContent = u.name || '旅人';
    $('#luPhone').textContent = u.phone ? u.phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1 **** $2') : '第三方账号登录';
    $('#luTime').textContent = fmtDate(u.time);

    var stamps = read(KEY.stamps, {});
    var ids = Object.keys(stamps || {});
    $('#luStamps').textContent = ids.length + ' 枚';
    var books = { hedong:0, hexi:0, morning:0 };
    var BOOK_SPOTS = {
      hedong: ['wuyi','taiping','pozi','wenmiao','xiangxiu','museum','jiangge'],
      hexi: ['juzizhou','shuyuan','guangjing'],
      morning: ['baisha','ganshun','chaguan','kaifu']
    };
    Object.keys(BOOK_SPOTS).forEach(function (k) {
      var list = BOOK_SPOTS[k];
      var done = list.filter(function (id) { return stamps[id]; }).length;
      if (done === list.length) books[k] = 1;
    });
    $('#luBook').textContent = (books.hedong + books.hexi + books.morning) + ' / 3';

    // 「已登录」卡的按钮跟着 next 走：从哪页被挡下来，就送回哪页
    var go = userCard.querySelector('.lu-act a.btn');
    if (go) {
      var target = nextPage();
      go.href = target;
      var label = nextLabel();
      go.innerHTML = (target === 'passport.html' ? '打开我的集章册' : ('继续进入' + (label ? ' · ' + label : ''))) +
                     ' <span aria-hidden="true">→</span>';
    }
  }

  var logout = $('#logoutBtn');
  if (logout) {
    logout.addEventListener('click', function () {
      try { window.localStorage.removeItem(KEY.user); } catch (e) {}
      toast('已退出，册子先替你锁好了');
      paintUser();
      setMode('login');
    });
  }

  /* ---------------- 启动 ---------------- */
  // 调试 / 自测用：把门禁的落点决策暴露出来，方便断言「?next= 有没有被正确清洗」
  window.CSLogin = { rawNext: rawNext, nextPage: nextPage, nextLabel: nextLabel };

  setMode('login');
  paintUser();

  // 从别处「退出登录」回来时给一句确认，不然会以为掉线了
  if (/[?&]signedout=1/.test(window.location.search)) {
    toast('已退出登录，册子进度还留在这台设备上');
  }
  // 被门禁挡下来的：在标题下说清楚为什么停在这一页
  (function explainGate() {
    var raw = rawNext();
    if (!raw) return;
    var label = nextLabel();
    var box = document.querySelector('.lp-demo');
    if (box && box.parentNode) {
      var p = document.createElement('p');
      p.className = 'lp-gate';
      p.setAttribute('role', 'status');
      p.innerHTML = '先登录，才能进「' + (label || '首页') + '」—— 集章进度要记在账号名下。';
      box.parentNode.insertBefore(p, box);
    }
  })();

  window.addEventListener('resize', moveInk);
  window.addEventListener('load', moveInk);
})();
