/* ====================================================================
   创意增强层（与主脚本解耦）
   1 自定义光标  2 阅读进度 + 视察差  3 滚动叙事四幕  4 数字滚动
   5 元素入场  6 3D 倾斜  7 章面翻转  8 Web Audio 音效
   9 隐藏彩蛋  10 成就徽章  11 首屏画心双档  12 图片灯箱
   ==================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var toast = function (msg) { if (window.CSApp) window.CSApp.toast(msg); };

  /* ---------------------------------------------------------------
     1. 自定义光标：一枚水墨箭头，笔尖跟手，悬停时微微放大并显示动作词
        （原先是「圆点 + 缓动圆环」，两个图形叠在一起显得多余，改成一支箭头）
     --------------------------------------------------------------- */
  var cursor = $('#cursor');

  if (cursor && finePointer && !reduce) {
    var ptr = $('.c-ptr', cursor);
    var label = $('.c-label', cursor);

    if (ptr) {
      // 自定义光标已就位，才让 CSS 收起原生箭头（两个条件必须成对出现，否则会「没有鼠标」）
      document.documentElement.classList.add('has-cursor');

      // 1:1 跟手，不做缓动 —— 箭头必须有「指哪儿是哪儿」的手感
      document.addEventListener('mousemove', function (e) {
        ptr.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
        cursor.classList.add('is-on');
      }, { passive:true });

      document.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); });

      document.addEventListener('mouseover', function (e) {
        var t = e.target.closest('a,button,.chip,.seal,.spot-card,.wall-item,.flip,.slide-link,[data-cursor]');
        if (!t) {
          cursor.classList.remove('is-hover');
          label.textContent = '';
          return;
        }
        cursor.classList.add('is-hover');
        label.textContent = t.getAttribute('data-cursor') || '';
      });
    }
  }

  /* ---------------------------------------------------------------
     2. 阅读进度 + 首屏视差（同一帧里处理，避免布局抖动）
     --------------------------------------------------------------- */
  var progressBar = $('#progressBar');
  var heroArt = $('.hero-art');
  var story = $('#story');
  var storySticky = $('#storySticky');
  var storyTitle = $('#storyTitle');
  var storyDesc = $('#storyDesc');
  var storySealChar = $('#storySealChar');
  var storyGlyph = $('#storyGlyph');
  var storyOrb = $('#storyOrb');
  var storyDots = $$('.story-steps i');
  var storyBgImgs = $$('.story-bg-img');
  var storyCredit = $('#storyCredit');

  var STEPS = [
    { char:'晨', title:'五点的长沙，雾还没散',
      desc:'白沙井边已经排起打水的队，粉馆的蒸笼刚上汽。这一段只对住下来的人开放。',
      credit:'实景 · 白沙古井 · 05:00',
      bg:'radial-gradient(900px 640px at 22% 26%,rgba(176,139,79,.34),transparent 62%)' },
    { char:'昼', title:'十二点的长沙，日晷落在「实事求是」上',
      desc:'书院讲堂里很静，风穿过廊柱。街区的队伍排到巷口，章摊前排满了人。',
      credit:'实景 · 岳麓书院 · 12:00',
      bg:'radial-gradient(900px 640px at 54% 18%,rgba(63,91,87,.24),transparent 62%)' },
    { char:'昏', title:'十八点的长沙，油锅比灯先亮',
      desc:'臭豆腐下了锅，火宫殿的飞檐在热气里晃；太平街的书包正好抛向空中。',
      credit:'实景 · 黄兴路步行街 · 18:00',
      bg:'radial-gradient(900px 640px at 74% 38%,rgba(201,79,66,.30),transparent 64%)' },
    { char:'夜', title:'零点的长沙，还醒着',
      desc:'观景台上灯火铺到江对岸，夜章在 22 点后开门。盖完最后一枚，才发现该睡了。',
      credit:'实景 · 渔人码头 · 00:00',
      bg:'radial-gradient(900px 640px at 42% 62%,rgba(29,27,24,.42),transparent 66%)' }
  ];

  var curStep = -1;

  function updateStory() {
    if (!story || !story.offsetHeight) return;

    var rect = story.getBoundingClientRect();
    var total = story.offsetHeight - window.innerHeight;
    var p = Math.min(1, Math.max(0, -rect.top / (total || 1)));
    var idx = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));

    // 太阳/月亮沿弧线移动
    if (storyOrb) {
      var visual = storyOrb.parentElement.getBoundingClientRect();
      var radius = Math.max(60, Math.min(visual.width, visual.height) * 0.4);
      var angle = Math.PI * (1 - p);
      var ox = Math.cos(angle) * radius;
      var oy = -Math.sin(angle) * radius;
      storyOrb.style.transform = 'translate3d(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px,0) scale(' + (0.82 + p * 0.3).toFixed(2) + ')';
    }

    if (idx === curStep) return;
    curStep = idx;

    var step = STEPS[idx];
    storyTitle.textContent = step.title;
    storyDesc.textContent = step.desc;
    storySealChar.textContent = step.char;
    storyGlyph.textContent = step.char;
    storySticky.style.background = step.bg;
    storyCredit.textContent = step.credit;
    storyBgImgs.forEach(function (im, i) { im.classList.toggle('on', i === idx); });

    storyDots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });

    if (!reduce && storyTitle.animate) {
      [storyTitle, storyDesc].forEach(function (el) {
        el.animate(
          [{ opacity:0.15, transform:'translateY(10px)' }, { opacity:1, transform:'none' }],
          { duration:420, easing:'cubic-bezier(.2,.8,.3,1)' }
        );
      });
    }
  }

  var scrollTick = false;
  function onScroll() {
    var st = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, st / max) : 0) + ')';

    if (heroArt && !reduce) {
      var shift = Math.min(st, 900) * 0.06;
      heroArt.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
    }
    updateStory();
  }

  window.addEventListener('scroll', function () {
    if (scrollTick) return;
    scrollTick = true;
    window.requestAnimationFrame(function () { scrollTick = false; onScroll(); });
  }, { passive:true });

  window.addEventListener('resize', function () { curStep = -1; updateStory(); });

  /* ---------------------------------------------------------------
     3. 数字滚动：进入视口时从 0 数到目标值
     --------------------------------------------------------------- */
  var counters = $$('.strip-item b');
  var countIO = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      runCount(en.target);
    });
  }, { threshold:0.4 }) : null;

  function runCount(el) {
    var textNode = null;
    for (var i = 0; i < el.childNodes.length; i++) {
      if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim()) { textNode = el.childNodes[i]; break; }
    }
    if (!textNode) return;

    var target = parseFloat(textNode.nodeValue.replace(/[^\d.]/g, ''));
    if (isNaN(target)) return;

    var decimals = (textNode.nodeValue.split('.')[1] || '').replace(/[^\d]/g, '').length;
    var start = null;
    var duration = 1200;

    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      textNode.nodeValue = decimals ? val.toFixed(decimals) : Math.round(val).toString();
      if (p < 1) window.requestAnimationFrame(frame);
      else textNode.nodeValue = target.toFixed(decimals).replace(/\.0+$/, '');
    }
    window.requestAnimationFrame(frame);
  }

  if (countIO) counters.forEach(function (el) { countIO.observe(el); });

  /* ---------------------------------------------------------------
     4. 入场动画（默认可见，进入视口才播放，不用 JS 也不会空白）
     --------------------------------------------------------------- */
  if (window.IntersectionObserver && !reduce) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        revealIO.unobserve(en.target);
        var el = en.target;
        var delay = Number(el.dataset.delay || 0);
        if (el.animate) {
          el.animate(
            [{ opacity:0, transform:'translateY(22px)' }, { opacity:1, transform:'none' }],
            { duration:760, delay:delay, easing:'cubic-bezier(.2,.8,.3,1)', fill:'backwards' }
          );
        }
        el.style.opacity = '';
      });
    }, { threshold:0.1, rootMargin:'0px 0px -6% 0px' });

    var targets = $$('.sec-hd,.page-hd,.mech-card,.chapter,.cta-band,.strip-item,.rule,.step,.aside-card,.bar-item,.passport,.form-card,.join-note,.acc-item,.filters,.breathe-line');
    targets.forEach(function (el, i) {
      el.dataset.delay = String((i % 4) * 70);
      revealIO.observe(el);
    });
  }

  /* ---------------------------------------------------------------
     5. 首屏 3D 倾斜：鼠标位置驱动卡片与印章分层转动
     --------------------------------------------------------------- */
  var tiltTarget = $('.hero-frame');
  if (heroArt && tiltTarget && finePointer && !reduce) {
    heroArt.addEventListener('mousemove', function (e) {
      var r = heroArt.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      tiltTarget.style.transform = 'rotateX(' + (-py * 9).toFixed(2) + 'deg) rotateY(' + (px * 12).toFixed(2) + 'deg)';
    });
    heroArt.addEventListener('mouseleave', function () {
      tiltTarget.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  /* ---------------------------------------------------------------
     6. 章面 3D 翻转（点击 / 回车 / 空格）
     --------------------------------------------------------------- */
  $$('.flip').forEach(function (flip) {
    flip.addEventListener('click', function () { flip.classList.toggle('is-flipped'); });
    flip.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip.classList.toggle('is-flipped');
      }
    });
  });

  /* ---------------------------------------------------------------
     7. 音效：全部用 Web Audio 合成，零音频文件；默认静音
     --------------------------------------------------------------- */
  var soundOn = false;
  try { soundOn = window.localStorage.getItem('cs_sound_v1') === '1'; } catch (e) { soundOn = false; }
  var audioCtx = null;

  function getCtx() {
    if (audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (e) { audioCtx = null; }
    return audioCtx;
  }

  function playSound(kind) {
    if (!soundOn) return;
    var ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    var t = ctx.currentTime;

    if (kind === 'click') {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 540;
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.09);
      return;
    }

    if (kind === 'stamp') {
      // 纸张受压的噪声 + 低频闷响，模拟真章落纸
      var len = 0.2;
      var buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.4);
      }
      var src = ctx.createBufferSource(); src.buffer = buf;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
      var ng = ctx.createGain(); ng.gain.value = 0.3;
      src.connect(lp); lp.connect(ng); ng.connect(ctx.destination); src.start(t);

      var o2 = ctx.createOscillator();
      var g2 = ctx.createGain();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(190, t);
      o2.frequency.exponentialRampToValueAtTime(85, t + 0.18);
      g2.gain.setValueAtTime(0.26, t);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o2.connect(g2); g2.connect(ctx.destination);
      o2.start(t); o2.stop(t + 0.23);
      return;
    }

    if (kind === 'ok') {
      [659.25, 987.77].forEach(function (freq, i) {
        var o3 = ctx.createOscillator();
        var g3 = ctx.createGain();
        o3.type = 'triangle'; o3.frequency.value = freq;
        var at = t + i * 0.1;
        g3.gain.setValueAtTime(0.0001, at);
        g3.gain.linearRampToValueAtTime(0.08, at + 0.02);
        g3.gain.exponentialRampToValueAtTime(0.0001, at + 0.34);
        o3.connect(g3); g3.connect(ctx.destination);
        o3.start(at); o3.stop(at + 0.36);
      });
    }
  }

  var soundBtn = $('#soundBtn');
  function paintSoundBtn() {
    if (!soundBtn) return;
    soundBtn.textContent = soundOn ? '声' : '静';
    soundBtn.classList.toggle('is-on', soundOn);
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  }
  paintSoundBtn();

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      try { window.localStorage.setItem('cs_sound_v1', soundOn ? '1' : '0'); } catch (e) {}
      paintSoundBtn();
      if (soundOn) { playSound('ok'); toast('声音开了：盖章会有「咚」的一声'); }
      else { toast('已静音'); }
    });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('button,a,.chip,.flip,.seal')) playSound('click');
  }, true);

  document.addEventListener('cs:stamp', function () { playSound('stamp'); });
  document.addEventListener('cs:success', function () { playSound('ok'); });

  /* ---------------------------------------------------------------
     8. 隐藏彩蛋：连点左上角印章 5 次
     --------------------------------------------------------------- */
  var brand = $('.brand');
  var easter = $('#easter');
  var easterClose = $('#easterClose');
  var hits = 0;
  var hitTimer = null;

  function openEaster() {
    easter.hidden = false;
    easter.classList.add('is-on');
    document.body.style.overflow = 'hidden';
    if (easterClose) easterClose.focus();
    toast('隐藏章已解锁：星城不夜');
    playSound('ok');
  }

  function closeEaster() {
    easter.classList.remove('is-on');
    easter.hidden = true;
    document.body.style.overflow = '';
  }

  if (brand && easter) {
    brand.addEventListener('click', function (e) {
      hits++;
      window.clearTimeout(hitTimer);
      hitTimer = window.setTimeout(function () { hits = 0; }, 1000);
      if (hits >= 5) {
        hits = 0;
        e.preventDefault();
        openEaster();
      }
    });
    easterClose.addEventListener('click', closeEaster);
    easter.addEventListener('click', function (e) { if (e.target === easter) closeEaster(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !easter.hidden) closeEaster(); });
  }

  /* ---------------------------------------------------------------
     9. 成就徽章：跟着盖章记录实时点亮
     --------------------------------------------------------------- */
  function renderBadges() {
    var box = $('#badgeBox');
    if (!box || !window.CSApp) return;

    var stamps = window.CSApp.getStamps();
    var notes = (window.CSApp.getNotes && window.CSApp.getNotes()) || [];
    var got = Object.keys(stamps).length;

    var HEDONG = ['wuyi', 'taiping', 'pozi', 'wenmiao', 'xiangxiu', 'museum', 'jiangge'];
    var MORNING = ['baisha', 'ganshun', 'chaguan', 'kaifu'];
    var allOf = function (ids) { return ids.every(function (id) { return !!stamps[id]; }); };

    // 八枚徽章 = 四列两行，正好填满；每枚带一张真章面做徽记
    var list = [
      { img:'wuyi',      name:'第一枚',     desc:'盖下任意一枚',        on: got >= 1 },
      { img:'jiangge',   name:'夜猫子',     desc:'两枚夜章到手',        on: !!(stamps.jiangge && stamps.guangjing) },
      { img:'baisha',    name:'晨行人',     desc:'四枚早章全收',        on: allOf(MORNING) },
      { img:'juzizhou',  name:'跨江者',     desc:'解锁河西册',          on: !!stamps.juzizhou },
      { img:'museum',    name:'河东满册',   desc:'河东 7 枚集满',       on: allOf(HEDONG) },
      { img:'shuyuan',   name:'首期集满',   desc:'首期 14 枚全收',      on: got >= 14 },
      { img:'taiping',   name:'留言家',     desc:'在留言墙写下 1 条',   on: notes.length >= 1 },
      { img:'guangjing', name:'三十枚全收', desc:'等二期 16 枚开册',    on: got >= 30 }
    ];

    box.innerHTML = list.map(function (b) {
      return '<div class="badge-item' + (b.on ? ' is-on' : '') + '">' +
               '<span class="badge-ico"><img src="assets/stamps/' + b.img + '.webp" alt="" width="400" height="400" loading="lazy" decoding="async"></span>' +
               '<div><b>' + b.name + '</b><span>' + b.desc + '</span></div>' +
             '</div>';
    }).join('');

    var cnt = $('#achCount');
    if (cnt) {
      var lit = list.filter(function (b) { return b.on; }).length;
      cnt.innerHTML = '<b>' + lit + '</b> / ' + list.length + ' 枚点亮';
    }
  }

  renderBadges();
  document.addEventListener('cs:change', renderBadges);

  /* ---------------------------------------------------------------
     11. 数据条双口径：游客 / 商家，切一下换一套数字（记进 cs_strip_v1）
     --------------------------------------------------------------- */
  (function () {
    var wrap = document.querySelector('.strip-wrap');
    if (!wrap) return;
    var tabs = [].slice.call(wrap.querySelectorAll('.strip-tab'));
    var panels = {
      tabUser: document.getElementById('panelUser'),
      tabMerchant: document.getElementById('panelMerchant')
    };
    var note = document.getElementById('stripNote');
    var NOTE = {
      tabUser: '口径：本站规则 —— 游客零付费，册子与盖章都不收钱；48 小时是建议停留，不强制。',
      tabMerchant: '口径：本站规则 —— 商家按核销结算；5000 册为首期免费发放计划，点位随二期扩到 30 个。'
    };
    if (tabs.length < 2 || !panels.tabUser || !panels.tabMerchant) return;

    function show(id, remember) {
      tabs.forEach(function (t) {
        var on = t.id === id;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      Object.keys(panels).forEach(function (k) { panels[k].hidden = (k !== id); });
      if (note) note.textContent = NOTE[id];
      if (remember) { try { localStorage.setItem('cs_strip_v1', id); } catch (e) {} }
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.id, true); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        show(next.id, true);
      });
    });

    var saved = null;
    try { saved = localStorage.getItem('cs_strip_v1'); } catch (e) {}
    if (saved === 'tabMerchant') show('tabMerchant', false);
  })();

  /* ---------------------------------------------------------------
     10. 首屏画心双档：点印章在「实景照片 / 手绘水墨」之间换一张
         选择写进 localStorage，下次进来还是上次那张
     --------------------------------------------------------------- */
  (function () {
    var art = document.querySelector('.hero-art');
    if (!art) return;
    var seal = document.getElementById('heroSeal');
    var cap  = document.getElementById('heroCap');
    var KEY  = 'cs_hero_art_v1';
    var COPY = {
      photo: '杜甫江阁 · 21:00 的江风 · 实景照片',
      ink:   '水墨意象 · 岳麓山与湘江 · 手绘底稿'
    };
    var TIP = {
      photo: '画心换回实景照片了 · 再点一下看水墨',
      ink:   '画心换成手绘水墨了 · 再点一下回实景'
    };

    function apply(mode, remember) {
      art.setAttribute('data-art', mode);
      if (seal) seal.setAttribute('aria-pressed', mode === 'ink' ? 'true' : 'false');
      if (cap) cap.textContent = COPY[mode];
      if (remember) { try { localStorage.setItem(KEY, mode); } catch (e) {} }
    }

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    apply(saved === 'ink' ? 'ink' : 'photo', false);

    var timer = null;
    function tip(msg) {
      var el = document.getElementById('toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('is-on');
      clearTimeout(timer);
      timer = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
    }

    if (!seal) return;
    seal.addEventListener('click', function () {
      var next = art.getAttribute('data-art') === 'ink' ? 'photo' : 'ink';
      apply(next, true);
      tip(TIP[next]);
    });
  })();

  /* ---------------------------------------------------------------
     11. 图片灯箱：点实景照片 / 章面看大图，← → 翻页，Esc 关闭
     --------------------------------------------------------------- */
  (function () {
    var SEL = '.rb-item > img, .sc-photo > img, .panel-photo > img, .sg-grid img, .hero-img, .modal-photo > img, .wall-item .stamp-img';

    var box = document.createElement('div');
    box.className = 'lightbox';
    box.id = 'lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '查看大图');
    box.innerHTML =
      '<button class="lb-x" type="button" aria-label="关闭大图">×</button>' +
      '<button class="lb-nav lb-prev" type="button" aria-label="上一张">‹</button>' +
      '<button class="lb-nav lb-next" type="button" aria-label="下一张">›</button>' +
      '<figure class="lb-fig">' +
        '<span class="lb-shot"></span>' +
        '<figcaption><b></b><span></span></figcaption>' +
      '</figure>' +
      '<p class="lb-count"></p>';
    document.body.appendChild(box);

    var shot  = box.querySelector('.lb-shot');
    var pic   = null;
    var capB  = box.querySelector('figcaption b');
    var capS  = box.querySelector('figcaption span');
    var count = box.querySelector('.lb-count');
    var prev  = box.querySelector('.lb-prev');
    var next  = box.querySelector('.lb-next');
    var closeBtn = box.querySelector('.lb-x');

    var group = [], idx = 0, lastFocus = null, isSheet = false;

    // 同一组（同一条卷轴 / 同一张网格 / 同一册动线）里可以左右翻
    // 卷轴为了无缝滚动把照片复制了一份，按 src 去重
    function uniq(list) {
      var seen = {};
      return list.filter(function (el) {
        var k = el.getAttribute('src') || '';
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      });
    }

    function buildGroup(img) {
      var scope;
      // 章墙：30 枚一起翻，像翻一本图鉴（14 首期 + 16 待上线）
      if ((scope = img.closest('#stampWall'))) return uniq($$('.wall-item .stamp-img', scope));
      if (img.closest('#rbTrack')) return uniq($$('#rbTrack > .rb-item > img'));
      if ((scope = img.closest('.sg-grid'))) return uniq($$('img', scope));
      if ((scope = img.closest('#spotGrid'))) return uniq($$('.sc-photo > img', scope));
      if ((scope = img.closest('#routePanels'))) return uniq($$('.panel-photo > img', scope));
      return [img];
    }

    function captionOf(img) {
      var fig = img.closest('figure');
      var cap = fig && fig.querySelector('figcaption');
      var name = '', extra = '';
      // 章墙的 figcaption 是「名称 + em(章节)」，.textContent 会把两行黏在一起，单独取
      if (fig && fig.classList.contains('wall-item') && cap) {
        var em = cap.querySelector('em');
        name = (cap.firstChild ? cap.firstChild.textContent : '').trim();
        extra = em ? em.textContent.trim() : '';
        if (fig.dataset.offline) extra = extra || '待上线 · 二期开册';
        return { name: name || '章面', extra: extra };
      }
      if (cap) {
        var b = cap.querySelector('b');
        var s = cap.querySelector('span');
        name = b ? b.textContent.trim() : cap.textContent.trim();
        extra = s ? s.textContent.trim() : '';
      }
      if (!name) name = (img.getAttribute('alt') || '').replace(/\s*(实景照片|实景|章面)$/, '');
      return { name: name || '实景照片', extra: extra };
    }

    function paint() {
      var img = group[idx];
      if (!img) return;
      if (!pic) {
        pic = document.createElement('img');
        pic.alt = '';
        pic.decoding = 'async';
        pic.addEventListener('load', fit);
        shot.appendChild(pic);
      }
      pic.src = img.currentSrc || img.src;
      pic.alt = img.alt || '';
      isSheet = /\/stamps\//.test(pic.getAttribute('src') || '');
      box.classList.toggle('is-sheet', isSheet);
      var c = captionOf(img);
      capB.textContent = c.name;
      capS.textContent = c.extra;
      count.textContent = group.length > 1 ? (idx + 1) + ' / ' + group.length : '';
      var many = group.length > 1;
      prev.hidden = !many;
      next.hidden = !many;
      if (pic.complete) fit();
    }

    // 按原图比例算一个「够大但不糊」的尺寸：短边优先，横竖构图都不留黑边
    function fit() {
      if (!pic || !pic.naturalWidth) return;
      var pad  = isSheet ? 44 : 0;
      var maxW = Math.min(1040, window.innerWidth * 0.92) - pad;
      var maxH = window.innerHeight * (isSheet ? 0.68 : 0.76) - pad;
      var s = Math.min(maxW / pic.naturalWidth, maxH / pic.naturalHeight, 2.2);
      pic.style.width  = Math.round(pic.naturalWidth * s) + 'px';
      pic.style.height = Math.round(pic.naturalHeight * s) + 'px';
    }
    window.addEventListener('resize', function () { if (!box.hidden) fit(); });

    function open(img) {
      group = buildGroup(img);
      idx = Math.max(0, group.indexOf(img));
      lastFocus = document.activeElement;
      box.hidden = false;
      document.documentElement.classList.add('lb-lock');
      requestAnimationFrame(function () { box.classList.add('is-on'); });
      paint();
      closeBtn.focus();
    }

    function close() {
      box.classList.remove('is-on');
      document.documentElement.classList.remove('lb-lock');
      window.setTimeout(function () {
        box.hidden = true;
        if (pic) { pic.remove(); pic = null; }
      }, 240);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function step(d) {
      if (group.length < 2) return;
      idx = (idx + d + group.length) % group.length;
      paint();
    }

    // 捕获阶段拦截：点位卡本来点一下会弹详情，这里先抢过来放大图片
    document.addEventListener('click', function (e) {
      if (box.hidden === false) return;
      var img = e.target.closest ? e.target.closest(SEL) : null;
      if (!img || img.closest('#lightbox')) return;
      e.preventDefault();
      e.stopPropagation();
      open(img);
    }, true);

    // 键盘也要能开：章面是 role="button" 的外壳，Enter / Space 视作点击
    document.addEventListener('keydown', function (e) {
      if (box.hidden === false) return;
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      var host = e.target.closest ? e.target.closest('[data-zoom]') : null;
      if (!host) return;
      var img = host.querySelector('img');
      if (!img) return;
      e.preventDefault();
      open(img);
    }, true);

    // 手机上左右滑也能翻
    var sx = 0, sy = 0;
    box.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    box.addEventListener('pointerup', function (e) {
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    });

    closeBtn.addEventListener('click', close);
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.classList.contains('lb-fig')) close();
    });

    // 捕获阶段先吃掉按键：否则 Esc 会连带把底下的详情弹窗一起关掉
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); step(-1); }
    }, true);

    // 让自定义光标在这些图上显示「放大」小签；章面说「看章」更像话
    function tagZoomable() {
      $$(SEL).forEach(function (el) {
        var want = el.closest('.wall-item') ? '看章' : '放大';
        if (el.dataset.cursor !== want) el.dataset.cursor = want;
      });
    }
    tagZoomable();
    window.setTimeout(tagZoomable, 700);          // 点位卡/章墙是 JS 渲染的，等它画完再补一次
    document.addEventListener('cs:change', tagZoomable);
    var grid = document.getElementById('spotGrid');
    if (grid && window.MutationObserver) new MutationObserver(tagZoomable).observe(grid, { childList:true });
  })();

  /* ---------------------------------------------------------------
     12. 启动
     --------------------------------------------------------------- */
  window.addEventListener('load', onScroll);
  onScroll();
})();
