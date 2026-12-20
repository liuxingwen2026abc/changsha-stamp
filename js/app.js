(function () {
  'use strict';

  /* ================================================================
     一、数据层：点位、册、动线（内容取自《长沙城市集章打卡》商业计划书
         与 changsha_stamp 数据库设计，章面取自《长沙时辰》30 枚方案）
     ================================================================ */
  var BOOKS = {
    hedong:  { key:'hedong',  name:'河东烟火册', short:'河东', total:7, line:'五一广场 → 太平老街 → 坡子街 → 白果园 → 杜甫江阁' },
    hexi:    { key:'hexi',    name:'河西山水册', short:'河西', total:3, line:'橘子洲头 → 岳麓书院 → 岳麓山观景台' },
    morning: { key:'morning', name:'晨光册',     short:'晨光', total:4, line:'白沙古井 → 湖南米粉街 → 西园北里 → 开福寺' }
  };

  var SPOTS = [
    { id:'wuyi', name:'五一广场', seal:'五一', area:'芙蓉区', kind:'商圈起点', book:'hedong', period:'day',
      chapter:'十九点 · 霓虹初上', hours:'10:00–22:00',
      intro:'湖南人的「城市客厅」。霓虹灯牌刚刚亮起一半，笔画还没全通，从这里往南是老街，往西是江。',
      stampNote:'章面刻商圈环形街廓，笔画做「未完全点亮」处理，留白处藏一枚小小的地铁标志。',
      addr:'芙蓉区五一大道与黄兴路交汇' },
    { id:'taiping', name:'太平老街', seal:'太平', area:'天心区', kind:'古街巷', book:'hedong', period:'day',
      chapter:'十七点 · 放学铃', hours:'09:00–22:00',
      intro:'麻石路面被踩得发亮。放学铃响，书包抛向空中，背景是一排明清屋檐——这是太平街最热闹的十分钟。',
      stampNote:'章面以屋檐剪影压边，中景一只抛起的书包，用湘绣针脚纹做外框。',
      addr:'天心区太平街历史文化街区' },
    { id:'pozi', name:'坡子街 · 火宫殿', seal:'火宫', area:'天心区', kind:'美食夜市', book:'hedong', period:'day',
      chapter:'十八点 · 臭豆腐油锅', hours:'10:00–23:00',
      intro:'油锅翻滚，泡泡里映出火宫殿的飞檐。排队的队伍比街还长，但没人真的着急。',
      stampNote:'章面是油锅剖面：气泡用同心圆表现，气泡内反刻飞檐，取「一锅烟火照古楼」之意。',
      addr:'天心区坡子街火宫殿总店' },
    { id:'wenmiao', name:'白果园', seal:'白果', area:'芙蓉区', kind:'老城巷弄', book:'hedong', period:'day',
      chapter:'十三点 · 午睡的猫', hours:'09:00–21:00',
      intro:'巷子窄到只容两人并行，墙头爬满藤，猫在公馆门槛上打盹。修鞋摊、裁缝铺、晾在竹竿上的被单，都还在。',
      stampNote:'章面刻白果园的公馆门头，门内一只蜷成团的猫，砖缝用断续短线，取老麻石的粗粝感。',
      addr:'芙蓉区白果园历史步道' },
    { id:'xiangxiu', name:'潮宗街', seal:'潮宗', area:'开福区', kind:'老街非遗', book:'hedong', period:'day',
      chapter:'十点 · 湘绣针脚', hours:'09:00–21:00',
      intro:'麻石路、老公馆、藏在二楼的绣坊。潮宗街的白天很慢，慢到能听见针穿过缎面的那一声。',
      stampNote:'章面以麻石街巷的透视线为骨架，檐下挂一只绣绷，边框用双股线纹收口。',
      addr:'开福区潮宗街历史文化街区' },
    { id:'museum', name:'湖南博物院', seal:'湘博', area:'开福区', kind:'场馆', book:'hedong', period:'day',
      chapter:'十一点 · 铜官窑褐彩', hours:'09:00–17:00（周一闭馆）',
      intro:'长沙窑的褐绿釉在灯下泛光。那些写在壶身上的诗，是唐代窑工随手留下的句子，比正史更近人情。',
      stampNote:'章面取长沙窑执壶轮廓，褐彩用疏密点阵表现，壶身题一句五言，字迹刻意歪斜。',
      addr:'开福区东风路 50 号' },
    { id:'jiangge', name:'杜甫江阁', seal:'江阁', area:'天心区', kind:'夜章点位', book:'hedong', period:'night',
      chapter:'二十一点 · 江边散步', hours:'22:00–01:00',
      intro:'夜里十点以后，江风把整条风光带吹空。江阁的灯映在水面上，散步的人比白天少，脚步声很清楚。',
      stampNote:'章面为江阁倒影：阁在岸上，影在水里，中间一条水波把两半分开，需对光才看得清。',
      addr:'天心区湘江中路杜甫江阁' },
    { id:'juzizhou', name:'橘子洲头', seal:'橘洲', area:'岳麓区', kind:'跨江解锁', book:'hexi', period:'day',
      chapter:'十六点 · 下班的湘江', hours:'08:00–22:00',
      intro:'傍晚的湘江大桥，车流拉成长线。洲头的风比市区大两级，站一会儿，衣角就被吹得笔直。',
      stampNote:'章面以湘江大桥斜拉索为骨架，车流用长短短线表示，洲头轮廓压在画面下缘。',
      addr:'岳麓区橘子洲景区' },
    { id:'shuyuan', name:'岳麓书院', seal:'岳麓', area:'岳麓区', kind:'千年学府', book:'hexi', period:'day',
      chapter:'十二点 · 正午日晷', hours:'08:00–18:00',
      intro:'日晷的影子正好落在「实事求是」四个字上，一天只有这一刻会这样。讲堂里很静，能听见风穿过廊柱。',
      stampNote:'章面是日晷盘面，24 道刻度，晷针影子指向「实事求是」的「是」字。',
      addr:'岳麓区麓山南路 2 号' },
    { id:'guangjing', name:'岳麓山观景台', seal:'观山', area:'岳麓区', kind:'夜章点位', book:'hexi', period:'night',
      chapter:'零点 · 跨年钟声', hours:'22:00–00:30',
      intro:'零点前后上山，整座城的灯火铺在脚下，像一张没合上的电路图。跨年那晚，这里能听见橘子洲的焰火。',
      stampNote:'章面为俯瞰视角的城市灯点，中心是扩散的声波同心圆，外圈 12 道刻度对应钟点。',
      addr:'岳麓山景区观景平台' },
    { id:'baisha', name:'白沙古井', seal:'白沙', area:'天心区', kind:'早章点位', book:'morning', period:'morning',
      chapter:'五点 · 湘江雾', hours:'07:00–09:00',
      intro:'天没亮透，井边已经排起打水的队。江面起薄雾，渡船的影子从雾里慢慢显出来。',
      stampNote:'章面大片留白，只在中景勾一条渡船剪影与三两道水纹，是最「空」的一枚。',
      addr:'天心区白沙路白沙古井' },
    { id:'ganshun', name:'湖南米粉街', seal:'米粉', area:'芙蓉区', kind:'早章点位', book:'morning', period:'morning',
      chapter:'六点 · 米粉出锅', hours:'07:00–09:00',
      intro:'一条街几十口锅同时开火，热气把招牌熏得发亮。长沙人的一天，是从这一碗开始的。',
      stampNote:'章面是一碗米粉的俯视：圆碗、几片牛肉、一撮葱花，热气用三道弧线挑出碗沿。',
      addr:'芙蓉区车站路湖南米粉街' },
    { id:'chaguan', name:'西园北里', seal:'西园', area:'开福区', kind:'早章点位', book:'morning', period:'morning',
      chapter:'七点 · 老巷开门', hours:'07:00–09:00',
      intro:'长沙保存最完整的老公馆群之一。清晨只有扫街声，门环一响，整条巷子都听得见。',
      stampNote:'章面是巷口的老门楼，门内一条深巷收成一点，两侧墙线做成回纹，取「越走越深」之意。',
      addr:'开福区西园北里' },
    { id:'kaifu', name:'开福寺', seal:'开福', area:'开福区', kind:'早章点位', book:'morning', period:'morning',
      chapter:'六点 · 晨练太极', hours:'07:00–09:00',
      intro:'寺前广场，晨练的人划出一个个圆弧。香火刚起，钟声还没响，是一天里最慢的两个小时。',
      stampNote:'章面以两个交叠的圆弧表示太极动作，背景是寺檐斗拱的简化线稿。',
      addr:'开福区开福寺路 136 号' }
  ];

  var ROUTES = {
    hedong: {
      title:'河东烟火册',
      lead:'从城市客厅一路走到江边。白天走街区与场馆，傍晚进夜市，夜里十点落到杜甫江阁——五枚章盖完，夜色刚好上来。',
      timing:'约 4.5 小时 · 步行 6.8 公里',
      points:[
        { time:'10:00', name:'五一广场', desc:'动线起点。先领册子，盖第一枚「霓虹初上」。', id:'wuyi' },
        { time:'13:00', name:'白果园', desc:'穿巷子找猫，顺手把「午睡的猫」盖在册页左下角。', id:'wenmiao' },
        { time:'15:30', name:'潮宗街 / 湖南博物院', desc:'二选一，看老街绣坊或看长沙窑褐彩，两枚章都算河东册。', id:'xiangxiu' },
        { time:'17:30', name:'太平老街', desc:'放学铃响起的那十分钟，屋檐下的章摊最挤。', id:'taiping' },
        { time:'18:30', name:'坡子街 · 火宫殿', desc:'油锅与飞檐，一枚章就是一顿夜饭的开场。', id:'pozi' },
        { time:'22:00', name:'杜甫江阁', desc:'夜章开放。江风、倒影与最后一枚，河东册此刻集满。', id:'jiangge', night:true }
      ],
      aside:[
        { h:'最适合', p:'第一次来长沙、住在五一广场周边的人。全程不用坐车，走不动了随时能回酒店。' },
        { h:'注意', p:'杜甫江阁 22:00 才开盖，早到只能在江边等；建议把晚饭安排在 20:00 之后。' }
      ]
    },
    hexi: {
      title:'河西山水册',
      lead:'过了江才配拥有这一册。橘子洲、岳麓书院、观景台，三枚章把白天的山水和凌晨的灯火连在一起。',
      timing:'约 5 小时 · 含一次跨江',
      points:[
        { time:'16:00', name:'橘子洲头', desc:'跨江章。河东册未集满时，这里显示「待解锁」。', id:'juzizhou' },
        { time:'12:00', name:'岳麓书院', desc:'正午的日晷影子，只在这一刻落在「实事求是」上。', id:'shuyuan' },
        { time:'22:30', name:'岳麓山观景台', desc:'夜色里的灯点与声波，第二枚夜章。', id:'guangjing', night:true }
      ],
      aside:[
        { h:'解锁条件', p:'河东烟火册集满 5 枚后自动亮起；只看不盖也可以，但章面会保持灰色。' },
        { h:'时间建议', p:'书院 17:00 停止入场，先看书院再上洲头，最后爬山等夜景。' }
      ]
    },
    morning: {
      title:'晨光册',
      lead:'只对住下来的人开放的两个小时。白沙古井、米粉街、西园北里、开福寺，四枚章是一顿早餐的距离。',
      timing:'约 2 小时 · 07:00–09:00',
      points:[
        { time:'07:00', name:'白沙古井', desc:'最先开盖的一枚，雾气还没散。', id:'baisha' },
        { time:'07:40', name:'湖南米粉街', desc:'一碗米粉下肚，章盖在册页的碗形留白里。', id:'ganshun' },
        { time:'08:20', name:'西园北里', desc:'老门楼刚开门，早巷里只有扫街声。', id:'chaguan' },
        { time:'08:50', name:'开福寺', desc:'晨练的圆弧与寺檐，晨光册在此集满。', id:'kaifu' }
      ],
      aside:[
        { h:'为什么是 7 点', p:'早章只开两小时：对住下的人是顺路早餐，对当天往返的人是不可能完成的任务。' },
        { h:'贴士', p:'四个点位相距 2 公里内，步行刚好；雨天可改坐 1 站公交，不影响到店核销。' }
      ]
    }
  };

  var CHAPTER_TOTAL = 14;   // 首期已上线，可盖
  var PLAN_TOTAL = 30;      // 《长沙时辰》规划总数

  // 尚未上线的 16 枚：册页里照常展示，但标「待上线」，点了只会收到一句解释
  var OFFLINE_STAMPS = [
    { id:'hunan-u',   name:'湖南大学' },
    { id:'houhu',     name:'后湖国际艺术园' },
    { id:'xiezilong', name:'谢子龙影像艺术馆' },
    { id:'lizijian',  name:'李自健美术馆' },
    { id:'yanghu',    name:'洋湖湿地公园' },
    { id:'meixihu',   name:'梅溪湖国际文化艺术中心' },
    { id:'yuren',     name:'渔人码头' },
    { id:'binjiang',  name:'长沙滨江文化园' },
    { id:'xiangjiang',name:'湘江风光带' },
    { id:'ifs',       name:'长沙IFS国金中心' },
    { id:'huangxing', name:'黄兴路步行街' },
    { id:'wenheyou',  name:'超级文和友' },
    { id:'jiefangxi', name:'解放西路' },
    { id:'hualongchi',name:'化龙池' },
    { id:'tianxinge', name:'天心阁' },
    { id:'lieshi',    name:'烈士公园' }
  ];

  // 真实章面图：assets/stamps/<点位 id>.jpg，取自《长沙时辰》30 枚印章素材
  function stampBox(id, done, cls, name) {
    var alt = (name ? name + ' 章面' : '章面') + (done ? ' · 已集' : ' · 未集');
    return '<span class="stamp-box ' + (cls || '') + (done ? ' is-done' : ' is-locked') + '"' +
             ' role="button" tabindex="0" data-zoom="1"' +
             ' aria-label="' + (name || '章面') + ' 章面，点开看大图">' +
             '<img class="stamp-img" src="assets/stamps/' + id + '.webp" alt="' + alt + '" decoding="async" width="120" height="120">' +
           '</span>';
  }

  // 实景照片：assets/spots/<点位 id>.webp（课程素材包 30 张景点图，已裁 8:5 压 WebP）
  function photoBox(id, name, tag, cls) {
    return '<figure class="' + (cls || 'sc-photo') + '">' +
             '<img src="assets/spots/' + id + '.webp" alt="' + (name || '点位') + ' 实景照片" ' +
                  'loading="lazy" decoding="async" width="640" height="400">' +
             (tag ? '<span class="sc-photo-tag">' + tag + '</span>' : '') +
           '</figure>';
  }

  /* ================================================================
     二、工具函数与本地存储
     ================================================================ */
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var KEY = {
    stamps:'cs_stamps_v1',
    notes:'cs_notes_v1',
    theme:'cs_theme_v1',
    apply:'cs_apply_v1',
    user:'cs_user_v1'
  };

  var store = {
    read: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) {
        console.warn('[集章册] 读取本地存档失败：', err);
        return fallback;
      }
    },
    write: function (key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        console.warn('[集章册] 写入本地存档失败：', err);
        toast('本地存储不可用，本次记录不会被保存');
        return false;
      }
    }
  };

  var state = {
    view:'home',
    query:'',
    filter:'all',
    tab:'hedong',
    slide:0,
    timer:null,
    stamps:store.read(KEY.stamps, {}),   // { spotId: ISO 时间 }
    notes:store.read(KEY.notes, [])
  };

  /* 顶栏搜索的落点：spots.html?q=火宫殿 —— 把关键词直接灌进点位页的筛选框，
     用户从搜索里点一枚章，落地就是已经筛好的那一屏，不用再手打一遍 */
  (function readQueryFromUrl() {
    var m = /[?&]q=([^&]*)/.exec(window.location.search || '');
    if (!m) return;
    try {
      state.query = decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 40);
    } catch (e) { state.query = ''; }
  })();

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function findSpot(id) {
    for (var i = 0; i < SPOTS.length; i++) { if (SPOTS[i].id === id) return SPOTS[i]; }
    return null;
  }

  var PERIOD_LABEL = { day:'全天', night:'夜章', morning:'早章' };
  var PERIOD_BADGE = { day:'', night:'badge-night', morning:'badge-morning' };

  /* ================================================================
     三、多页面导航：5 个独立 html 共用这套脚本，靠 <body data-page> 分辨当前页
     ================================================================ */
  var PAGE = document.body.getAttribute('data-page') || 'home';

  // 高亮当前页的导航项（无障碍：同时补 aria-current）
  $$('.nav a').forEach(function (a) {
    var on = a.getAttribute('data-nav') === PAGE;
    a.classList.toggle('is-on', on);
    if (on) a.setAttribute('aria-current', 'page');
  });

  // 统一绑定入口：节点不存在时静默跳过，方便同一脚本服务 5 个页面
  function on(el, type, fn, opt) {
    if (el) el.addEventListener(type, fn, opt);
    return el;
  }


  /* ================================================================
     四、顶栏交互：移动端菜单 + 朝暮主题（LocalStorage）
     ================================================================ */
  var burger = $('#burger');
  var nav = $('#nav');

  function closeNav() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }

  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  nav.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : e.target;
    if (!a || a.tagName !== 'A') return;
    // 抽屉里的二级父项是「展开」开关，点它不关抽屉
    var isToggle = a.classList.contains('nav-top') &&
                   a.parentElement.querySelector('.nav-drop') &&
                   window.matchMedia('(max-width: 1100px)').matches;
    if (isToggle) return;
    closeNav();
  });

  // 朝暮主题交给 js/theme.js（head 里已上色，这里不再重复初始化）

  /* ================================================================
     五、首页轮播（自动播放 + 圆点 + 前后箭头 + 悬停暂停）
     ================================================================ */
  var track = $('#carTrack');
  var dotsBox = $('#carDots');
  var slideCount = track ? track.children.length : 0;

  function buildDots() {
    dotsBox.innerHTML = '';
    for (var i = 0; i < slideCount; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 张');
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.dataset.index = i;
      dotsBox.appendChild(b);
    }
  }

  function goSlide(index) {
    if (!slideCount) return;
    state.slide = (index + slideCount) % slideCount;
    track.style.transform = 'translateX(-' + (state.slide * 100) + '%)';
    $$('button', dotsBox).forEach(function (b, i) {
      b.classList.toggle('is-on', i === state.slide);
      b.setAttribute('aria-selected', i === state.slide ? 'true' : 'false');
    });
  }

  function autoPlay() {
    window.clearInterval(state.timer);
    state.timer = window.setInterval(function () { goSlide(state.slide + 1); }, 6000);
  }

  if (track && slideCount) {
    buildDots();
    goSlide(0);
    autoPlay();

    $('#carPrev').addEventListener('click', function () { goSlide(state.slide - 1); autoPlay(); });
    $('#carNext').addEventListener('click', function () { goSlide(state.slide + 1); autoPlay(); });

    dotsBox.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      goSlide(Number(btn.dataset.index));
      autoPlay();
    });

    var carousel = $('#carousel');
    carousel.addEventListener('mouseenter', function () { window.clearInterval(state.timer); });
    carousel.addEventListener('mouseleave', autoPlay);

    // 键盘左右方向键切换
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { goSlide(state.slide - 1); }
      if (e.key === 'ArrowRight') { goSlide(state.slide + 1); }
    });
  }

  /* ================================================================
     六、点位页：搜索 + 标签筛选 + 渲染（JS 功能①）
     ================================================================ */
  var CHIPS = [
    { key:'all',     label:'全部' },
    { key:'hedong',  label:'河东烟火册' },
    { key:'hexi',    label:'河西山水册' },
    { key:'morning', label:'晨光册' },
    { key:'night',   label:'夜章' },
    { key:'morning-only', label:'早章' },
    { key:'done',    label:'已集' }
  ];

  function buildChips() {
    if (!$('#spotChips')) return;
    var box = $('#spotChips');
    box.innerHTML = '';
    CHIPS.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (i === 0 ? ' is-on' : '');
      b.textContent = c.label;
      b.dataset.filter = c.key;
      box.appendChild(b);
    });
  }

  function matchFilter(spot) {
    var f = state.filter;
    if (f === 'all') return true;
    if (f === 'night') return spot.period === 'night';
    if (f === 'morning-only') return spot.period === 'morning';
    if (f === 'done') return !!state.stamps[spot.id];
    return spot.book === f;
  }

  function matchQuery(spot) {
    var q = state.query.trim().toLowerCase();
    if (!q) return true;
    var hay = [spot.name, spot.seal, spot.area, spot.kind, spot.chapter, spot.intro].join(' ').toLowerCase();
    return hay.indexOf(q) > -1;
  }

  function renderSpots() {
    if (!$('#spotGrid')) return;
    var grid = $('#spotGrid');
    if (!grid) return;

    var list = SPOTS.filter(function (s) { return matchFilter(s) && matchQuery(s); });
    grid.innerHTML = '';

    if (!list.length) {
      $('#spotEmpty').hidden = false;
    } else {
      $('#spotEmpty').hidden = true;
    }

    list.forEach(function (spot) {
      var done = !!state.stamps[spot.id];
      var article = document.createElement('article');
      article.className = 'spot-card';
      article.dataset.id = spot.id;
      article.setAttribute('data-cursor', '看章');

      var badges = '';
      if (spot.period === 'night') badges += '<span class="badge badge-night">夜章</span>';
      if (spot.period === 'morning') badges += '<span class="badge badge-morning">早章</span>';
      if (spot.id === 'juzizhou') badges += '<span class="badge badge-cross">跨江</span>';

      article.innerHTML =
        photoBox(spot.id, spot.name, '实景 · ' + spot.area) +
        '<div class="sc-head">' +
          stampBox(spot.id, done, '', spot.name) +
          '<div class="sc-title"><h3>' + spot.name + '</h3><p>' + spot.area + ' · ' + spot.kind + '</p></div>' +
          badges +
        '</div>' +
        '<p class="sc-chapter">章面｜' + spot.chapter + '</p>' +
        '<p class="sc-intro">' + spot.intro + '</p>' +
        '<div class="sc-foot">' +
          '<span class="sc-hours">' + spot.hours + '</span>' +
          '<div class="sc-act">' +
            '<button class="btn-plain" type="button" data-act="detail">详情</button>' +
            '<button class="btn-mini ' + (done ? 'is-done' : '') + '" type="button" data-act="stamp">' + (done ? '已盖' : '盖章') + '</button>' +
          '</div>' +
        '</div>';

      grid.appendChild(article);
    });

    var doneCount = Object.keys(state.stamps).length;
    $('#spotCount').innerHTML = '当前显示 <b>' + list.length + '</b> 个点位，共 ' + SPOTS.length + ' 枚章，已集 <b>' + doneCount + '</b> 枚';
  }

  // 点位页事件委托：详情 / 盖章 / 筛选 / 搜索
  on($('#spotGrid'), 'click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var card = e.target.closest('.spot-card');
    if (!card) return;
    var id = card.dataset.id;

    if (btn.dataset.act === 'detail') openSpotModal(id);
    if (btn.dataset.act === 'stamp') checkin(id);
  });

  on($('#spotChips'), 'click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    state.filter = btn.dataset.filter;
    $$('.chip', $('#spotChips')).forEach(function (b) { b.classList.toggle('is-on', b === btn); });
    renderSpots();
  });

  var searchInput = $('#spotSearch');
  var searchTimer = null;
  on(searchInput, 'input', function () {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(function () {
      state.query = searchInput.value;
      renderSpots();
    }, 180);
  });
  // 从顶栏搜索跳过来时（?q=），把关键词回填进框里并立刻筛一遍
  if (searchInput && state.query) {
    searchInput.value = state.query;
  }

  /* ================================================================
     七、点位详情弹窗
     ================================================================ */
  var modal = $('#modal');

  function openSpotModal(id) {
    var spot = findSpot(id);
    if (!spot) return;
    var done = !!state.stamps[id];

    $('#modalBody').innerHTML =
      photoBox(spot.id, spot.name, spot.chapter, 'modal-photo') +
      '<div class="modal-top">' +
        stampBox(spot.id, done, '', spot.name) +
        '<div><h3 id="modalTitle">' + spot.name + '</h3><p>' + spot.area + ' · ' + spot.kind + ' · ' + PERIOD_LABEL[spot.period] + '</p></div>' +
      '</div>' +
      '<p class="modal-chapter"><b>章面｜' + spot.chapter + '</b><br>' + spot.stampNote + '</p>' +
      '<dl class="modal-dl">' +
        '<dt>地址</dt><dd>' + spot.addr + '</dd>' +
        '<dt>开放时段</dt><dd>' + spot.hours + '</dd>' +
        '<dt>所属册页</dt><dd>' + BOOKS[spot.book].name + '</dd>' +
        '<dt>状态</dt><dd>' + (done ? '已盖章 · ' + fmtTime(state.stamps[id]) : '未盖章') + '</dd>' +
      '</dl>' +
      '<div class="modal-act">' +
        '<button class="btn btn-seal" type="button" data-modal-stamp="' + id + '"' + (done ? ' disabled style="opacity:.55;cursor:default"' : '') + '>' + (done ? '这一枚已经盖过' : '盖章收进集章册') + '</button>' +
        '<a class="btn btn-ghost" href="routes.html">看它在哪条动线</a>' +
      '</div>';

    modal.hidden = false;
    modal.classList.add('is-on');
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-on');
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  on($('#modalClose'), 'click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
    var btn = e.target.closest('[data-modal-stamp]');
    if (btn) checkin(btn.dataset.modalStamp);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  /* ================================================================
     八、盖章逻辑（LocalStorage 持久化）
     ================================================================ */
  function checkin(id) {
    var spot = findSpot(id);
    if (!spot) return;

    if (state.stamps[id]) {
      toast('「' + spot.name + '」已经盖过啦，换一枚试试');
      return;
    }

    // 跨江章规则：河东册未集满时，橘子洲不可盖
    if (id === 'juzizhou') {
      var hedongDone = SPOTS.filter(function (s) { return s.book === 'hedong' && state.stamps[s.id]; }).length;
      if (hedongDone < BOOKS.hedong.total) {
        toast('跨江章待解锁：先集满河东册（' + hedongDone + '/' + BOOKS.hedong.total + '）');
        return;
      }
    }

    state.stamps[id] = new Date().toISOString();
    store.write(KEY.stamps, state.stamps);
    document.dispatchEvent(new CustomEvent('cs:change'));
    document.dispatchEvent(new CustomEvent('cs:stamp', { detail:{ id:id, name:spot.name } }));

    if (window.CSDone) {
      CSDone('stamp', '咚——盖上了', '「' + spot.chapter + '」· ' + spot.name +
        '　集章册 ' + Object.keys(state.stamps).length + '/' + PLAN_TOTAL);
    } else {
      toast('已盖上「' + spot.chapter + '」· ' + spot.name);
    }
    renderSpots();
    if (state.view === 'passport') renderPassport();
    if (!modal.hidden) openSpotModal(id);

    checkBookComplete();
  }

  function checkBookComplete() {
    Object.keys(BOOKS).forEach(function (key) {
      var book = BOOKS[key];
      var done = SPOTS.filter(function (s) { return s.book === key && state.stamps[s.id]; }).length;
      if (done === book.total) {
        window.setTimeout(function () {
          toast('恭喜：《' + book.name + '》集满，册封章已解锁');
        }, 1500);
      }
    });
  }

  function renderPassport() {
    if (!$('#ringBar')) return;
    var ids = Object.keys(state.stamps);
    var done = ids.length;

    // 进度环：分母是规划总数 30，首期只有 14 枚能盖
    var circumference = 2 * Math.PI * 58;
    var bar = $('#ringBar');
    bar.setAttribute('stroke-dasharray', circumference.toFixed(1));
    bar.setAttribute('stroke-dashoffset', (circumference * (1 - done / PLAN_TOTAL)).toFixed(1));
    $('#ringNum').textContent = done;
    $('#ringLabel').textContent = '/ ' + PLAN_TOTAL + ' 枚';

    var headline = '还没开始，从最近的一枚盖起';
    if (done > 0 && done < CHAPTER_TOTAL) headline = '首期 14 枚已盖 ' + done + ' 枚，还差 ' + (CHAPTER_TOTAL - done) + ' 枚';
    if (done >= CHAPTER_TOTAL) headline = '首期十四枚集满，剩下 16 枚等二期开册';
    $('#passHeadline').textContent = headline;

    if (done >= CHAPTER_TOTAL) {
      $('#passSub').textContent = '《长沙时辰》规划三十枚，首期上线十四枚全满。可凭册换册封章与终章「时辰轮盘」，其余十六枚随二期点位逐步开放。';
    } else if (done === 0) {
      $('#passSub').textContent = '全册规划三十枚，首期上线十四枚：河东 7、河西 3、晨光 4，另外十六枚标注「待上线」。集满一册盖册封章，集满三册点亮终章「时辰轮盘」。';
    } else {
      $('#passSub').textContent = '全册规划三十枚，已集 ' + done + ' / 30；其中首期可盖的十四枚还剩 ' + (CHAPTER_TOTAL - done) + ' 枚，其余十六枚等二期开册。';
    }

    // 三册进度条
    var barsBox = $('#bookBars');
    barsBox.innerHTML = '';
    Object.keys(BOOKS).forEach(function (key) {
      var book = BOOKS[key];
      var list = SPOTS.filter(function (s) { return s.book === key; });
      var got = list.filter(function (s) { return state.stamps[s.id]; }).length;
      var pct = Math.round(got / list.length * 100);
      var complete = got === list.length;

      var div = document.createElement('div');
      div.className = 'bar-item' + (complete ? ' is-complete' : '');
      div.innerHTML =
        '<div class="bar-top"><b>' + book.name + '</b><span>' + got + '/' + list.length + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="bar-seal">册封章</span>';
      barsBox.appendChild(div);
    });

    var offBar = document.createElement('div');
    offBar.className = 'bar-item is-offline';
    offBar.innerHTML =
      '<div class="bar-top"><b>待开册</b><span>0/' + OFFLINE_STAMPS.length + '</span></div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:0%"></div></div>' +
      '<span class="bar-seal">二期开放</span>';
    barsBox.appendChild(offBar);

    // 章墙
    var wall = $('#stampWall');
    wall.innerHTML = '';
    SPOTS.forEach(function (spot) {
      var isDone = !!state.stamps[spot.id];
      var fig = document.createElement('figure');
      fig.className = 'wall-item' + (isDone ? ' is-done' : '');
      fig.innerHTML =
        stampBox(spot.id, isDone, '', spot.name) +
        '<figcaption>' + spot.name + '<em>' + spot.chapter + '</em></figcaption>';
      wall.appendChild(fig);
    });

    OFFLINE_STAMPS.forEach(function (item) {
      var fig = document.createElement('figure');
      fig.className = 'wall-item is-offline';
      fig.dataset.offline = '1';
      fig.innerHTML =
        stampBox(item.id, false, '', item.name) +
        '<figcaption>' + item.name + '<em>待上线 · 二期开册</em></figcaption>' +
        '<span class="wall-tag">待上线</span>';
      wall.appendChild(fig);
    });

    // 最近盖章
    var recList = $('#recList');
    recList.innerHTML = '';
    if (!done) {
      var li = document.createElement('li');
      li.className = 'rec-empty';
      li.textContent = '还没有盖章记录。去「打卡点位」点一枚，或直接点上面的「一键体验盖章」。';
      recList.appendChild(li);
    } else {
      ids.sort(function (a, b) { return new Date(state.stamps[b]) - new Date(state.stamps[a]); });
      ids.slice(0, 8).forEach(function (id) {
        var spot = findSpot(id);
        if (!spot) return;
        var item = document.createElement('li');
        item.innerHTML =
          '<span class="rec-dot"></span>' +
          '<span class="rec-time">' + fmtTime(state.stamps[id]) + '</span>' +
          '<b>' + spot.name + '</b>' +
          '<em>' + spot.chapter + '</em>';
        recList.appendChild(item);
      });
    }
  }

  // 章墙：点「待上线」的章面不再装死 —— 章面本身交给灯箱看大图，其余地方给一句解释
  on($('#stampWall'), 'click', function (e) {
    var item = e.target.closest('.wall-item');
    if (!item || !item.dataset.offline) return;
    // 点的是章面 → 灯箱会接管（看大图），不弹提示
    if (e.target.closest('.stamp-box')) return;
    toast('这一枚还没上线——二期开册才能盖，先在首期十四枚里挑吧');
  });

  // 一键体验：随机补三枚未盖的章（演示用）
  on($('#demoBtn'), 'click', function () {
    var pool = SPOTS.filter(function (s) { return !state.stamps[s.id] && s.id !== 'juzizhou'; });
    if (!pool.length) { toast('已经全部集满，没有可盖的章了'); return; }

    pool.sort(function () { return Math.random() - 0.5; });
    var picks = pool.slice(0, Math.min(3, pool.length));
    var now = Date.now();
    picks.forEach(function (spot, i) {
      state.stamps[spot.id] = new Date(now - i * 60000).toISOString();
    });
    store.write(KEY.stamps, state.stamps);
    renderPassport();
    document.dispatchEvent(new CustomEvent('cs:change'));
    toast('已随机盖上 ' + picks.length + ' 枚：' + picks.map(function (s) { return s.name; }).join('、'));
  });

  // 清空记录（二次确认）
  on($('#resetBtn'), 'click', function () {
    if (!Object.keys(state.stamps).length) { toast('本来就没有记录，放心'); return; }
    if (!window.confirm('确定清空全部盖章记录吗？此操作不可恢复。')) return;
    state.stamps = {};
    store.write(KEY.stamps, state.stamps);
    renderPassport();
    renderSpots();
    document.dispatchEvent(new CustomEvent('cs:change'));
    toast('集章册已清空');
  });

  /* ================================================================
     九、动线页：Tab 切换（JS 功能②）+ 手风琴（JS 功能③）
     ================================================================ */
  // 每一册的「签章照片」：用该册最有辨识度的一个点位实景
  var ROUTE_PHOTO = { hedong:'jiangge', hexi:'shuyuan', morning:'kaifu' };
  var ROUTE_PHOTO_CAP = {
    hedong:  '河东烟火册 · 终点杜甫江阁，21:00 的江风',
    hexi:    '河西山水册 · 岳麓书院，正午的日晷',
    morning: '晨光册 · 开福寺，六点的晨练'
  };

  function buildPanels() {
    if (!$('#routePanels')) return;
    var box = $('#routePanels');
    box.innerHTML = '';

    Object.keys(ROUTES).forEach(function (key) {
      var route = ROUTES[key];
      var panel = document.createElement('div');
      panel.className = 'panel' + (key === 'hedong' ? ' is-on' : '');
      panel.id = 'panel-' + key;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', 'tab-' + key);

      var timeline = route.points.map(function (p) {
        return '<li class="' + (p.night ? 'is-night' : '') + '">' +
                 '<time>' + p.time + '</time>' +
                 '<h4>' + p.name + '</h4>' +
                 '<p>' + p.desc + '</p>' +
               '</li>';
      }).join('');

      var aside = route.aside.map(function (a) {
        return '<div class="aside-card"><h4>' + a.h + '</h4><p>' + a.p + '</p></div>';
      }).join('');

      panel.innerHTML =
        '<div>' +
          '<p class="panel-lead">' + route.lead + '</p>' +
          '<ol class="timeline">' + timeline + '</ol>' +
          '<p class="form-tip" style="margin-top:6px">' + route.timing + ' · 共 ' + route.points.length + ' 个点位</p>' +
        '</div>' +
        '<aside class="panel-aside">' +
          '<figure class="panel-photo">' +
            '<img src="assets/spots/' + ROUTE_PHOTO[key] + '.webp" alt="' + BOOKS[key].name + ' 实景" loading="lazy" decoding="async" width="640" height="400">' +
            '<figcaption>' + ROUTE_PHOTO_CAP[key] + '</figcaption>' +
          '</figure>' +
          aside +
          '<div class="aside-card">' +
            '<h4>把它走完</h4>' +
            '<p><a class="slide-link" href="spots.html">去点位页筛选这一册 <span aria-hidden="true">→</span></a></p>' +
          '</div>' +
        '</aside>';

      box.appendChild(panel);
    });
  }

  function switchTab(key) {
    if (!ROUTES[key]) return;
    state.tab = key;
    $$('.tab').forEach(function (t) {
      var on = t.dataset.tab === key;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(ROUTES).forEach(function (k) {
      var p = document.getElementById('panel-' + k);
      if (p) p.classList.toggle('is-on', k === key);
    });
  }

  $$('.tab').forEach(function (t) {
    t.addEventListener('click', function () { switchTab(t.dataset.tab); });
  });

  // 手风琴：点击展开，同时只留一个
  on($('#acc'), 'click', function (e) {
    var hd = e.target.closest('.acc-hd');
    if (!hd) return;
    var item = hd.parentElement;
    var body = $('.acc-bd', item);
    var open = item.classList.contains('is-open');

    $$('.acc-item', $('#acc')).forEach(function (other) {
      other.classList.remove('is-open');
      $('.acc-bd', other).style.maxHeight = null;
      $('.acc-hd', other).setAttribute('aria-expanded', 'false');
    });

    if (!open) {
      item.classList.add('is-open');
      body.style.maxHeight = body.scrollHeight + 'px';
      hd.setAttribute('aria-expanded', 'true');
    }
  });

  /* ================================================================
     十、跳转动线页时自动选中对应册
     ================================================================ */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-jump-tab]');
    if (!link) return;
    switchTab(link.dataset.jumpTab);
  });

  /* ================================================================
     十一、表单验证（JS 功能④）
     ================================================================ */
  var form = $('#applyForm');
  var RULES = {
    fName: function (v) {
      if (!v) return '请填写称呼';
      if (v.length < 2) return '称呼至少 2 个字';
      if (v.length > 20) return '称呼请控制在 20 字以内';
      return '';
    },
    fRole: function (v) {
      return v ? '' : '请选择身份';
    },
    fPhone: function (v) {
      if (!v) return '请填写手机号';
      if (!/^1[3-9]\d{9}$/.test(v)) return '手机号格式不对，应为 1 开头的 11 位数字';
      return '';
    },
    fMail: function (v) {
      if (!v) return '请填写邮箱';
      if (!/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(v)) return '邮箱格式不对，例如 name@example.com';
      return '';
    },
    fAddr: function (v) {
      if (v && v.length < 4) return '地址太短了，请写清街区与门牌';
      return '';
    },
    fPass: function (v) {
      if (!v) return '请设置密码';
      if (v.length < 6) return '密码至少 6 位';
      if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return '密码需同时包含字母与数字';
      return '';
    },
    fAgree: function (v) {
      return v ? '' : '请先阅读并勾选同意活动规则';
    }
  };

  function showError(id, msg) {
    var errEl = document.querySelector('[data-err="' + id + '"]');
    var field = document.getElementById(id);
    if (errEl) errEl.textContent = msg;
    if (field) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('has-error', !!msg);
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
  }

  function validateField(id) {
    var field = document.getElementById(id);
    if (!field) return true;
    var value = field.type === 'checkbox' ? field.checked : String(field.value || '').trim();
    var msg = RULES[id] ? RULES[id](value) : '';
    showError(id, msg);
    return !msg;
  }

  if (form) {
    Object.keys(RULES).forEach(function (id) {
      var field = document.getElementById(id);
      if (!field) return;
      field.addEventListener('blur', function () { validateField(id); });
      field.addEventListener('input', function () {
        if (field.closest('.field').classList.contains('has-error')) validateField(id);
      });
    });

    on(form, 'submit', function (e) {
      e.preventDefault();
      var ok = true;
      Object.keys(RULES).forEach(function (id) {
        if (!validateField(id)) ok = false;
      });

      if (!ok) {
        toast('还有几项没填对，看看标红的地方');
        var firstBad = form.querySelector('.field.has-error input, .field.has-error select');
        if (firstBad) firstBad.focus();
        return;
      }

      var no = 'CS-' + new Date().getFullYear() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      var name = $('#fName').value.trim();
      var role = $('#fRole').value;
      var roleText = role === 'merchant' ? '商家 / 点位方' : role === 'visitor' ? '游客 / 领册' : '品牌合作';
      var record = { no:no, name:name, role:roleText, time:new Date().toISOString() };
      store.write(KEY.apply, record);

      var okBox = $('#applyOk');
      okBox.innerHTML = '<b>提交成功</b><br>申请编号：<b>' + no + '</b><br>' + name + '（' + roleText + '），48 小时内会与你联系。编号请留存，用于核销对接。';
      okBox.classList.add('is-on');
      toast('申请已提交，编号 ' + no);
      document.dispatchEvent(new CustomEvent('cs:success'));
      document.dispatchEvent(new CustomEvent('cs:change'));
      form.reset();
      $$('.field', form).forEach(function (f) { f.classList.remove('has-error'); });
      $$('.err', form).forEach(function (s) { s.textContent = ''; });
    });
  }

  /* ================================================================
     十二、留言墙：动态 DOM + LocalStorage（JS 功能⑤）
     ================================================================ */
  var noteForm = $('#noteForm');
  var noteList = $('#noteList');

  function renderNotes() {
    if (!$('#noteList')) return;
    noteList.innerHTML = '';
    if (!state.notes.length) {
      var empty = document.createElement('p');
      empty.className = 'note-empty';
      empty.textContent = '还没有人留言。写下你盖到的第一枚章吧。';
      noteList.appendChild(empty);
      return;
    }

    state.notes.forEach(function (note, index) {
      var div = document.createElement('article');
      div.className = 'note';
      div.innerHTML =
        '<div class="note-hd">' +
          '<span class="note-ava">' + (note.name.charAt(0) || '客') + '</span>' +
          '<b>' + escapeHtml(note.name) + '</b>' +
          '<time>' + fmtTime(note.time) + '</time>' +
        '</div>' +
        '<p>' + escapeHtml(note.text) + '</p>' +
        '<button class="note-del" type="button" data-del="' + index + '" aria-label="删除这条留言">删除</button>';
      noteList.appendChild(div);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  on(noteForm, 'submit', function (e) {
    e.preventDefault();
    var name = $('#noteName').value.trim();
    var text = $('#noteText').value.trim();

    if (name.length < 1) { toast('先留个昵称吧'); $('#noteName').focus(); return; }
    if (text.length < 2) { toast('留言太短了，至少 2 个字'); $('#noteText').focus(); return; }

    state.notes.unshift({ name:name, text:text, time:new Date().toISOString() });
    store.write(KEY.notes, state.notes);
    renderNotes();
    noteForm.reset();
    if (window.CSDone) {
      CSDone('note', '留言贴上墙了', '「' + name + '」写的这句已上墙，留言墙共 ' + state.notes.length + ' 条，你这条在最上面');
    } else {
      toast('留言已发布');
    }
  });

  on(noteList, 'click', function (e) {
    var btn = e.target.closest('[data-del]');
    if (!btn) return;
    var i = Number(btn.dataset.del);
    state.notes.splice(i, 1);
    store.write(KEY.notes, state.notes);
    renderNotes();
    toast('已删除这条留言');
  });

  /* ================================================================
     十三、初始化
     ================================================================ */
  // 向创意增强层暴露少量接口（自定义光标音效、成就徽章等处复用）
  window.CSApp = {
    toast: toast,
    getStamps: function () { return state.stamps; },
    getNotes: function () { return state.notes; },
    // 给顶栏搜索（js/search.js）用的原始索引：14 枚点位 + 16 枚离线章面 + 三本册
    spots: SPOTS,
    offline: OFFLINE_STAMPS,
    books: BOOKS
  };

  // 顶栏「登录 / 昵称」：登录状态存在 localStorage，五个页面共用
  // 已登录时点胶囊不再跳登录页，而是浮出「账户卡」：回册子 / 去留言 / 退出登录
  var acctPop = null;

  function closeAcct() {
    if (!acctPop) return;
    acctPop.remove();
    acctPop = null;
    document.removeEventListener('click', onAcctOutside, true);
    document.removeEventListener('keydown', onAcctKey);
    var b = $('#userBtn');
    if (b) b.setAttribute('aria-expanded', 'false');
  }

  function onAcctOutside(e) {
    if (acctPop && !acctPop.contains(e.target) && !(e.target.closest && e.target.closest('#userBtn'))) closeAcct();
  }

  function onAcctKey(e) { if (e.key === 'Escape') closeAcct(); }

  function openAcct(btn) {
    var u = store.read(KEY.user, null) || {};
    var phone = String(u.phone || '');
    var masked = phone.length >= 11 ? phone.slice(0, 3) + '****' + phone.slice(-4) : phone;

    acctPop = document.createElement('div');
    acctPop.className = 'acct-pop';
    acctPop.setAttribute('role', 'dialog');
    acctPop.setAttribute('aria-label', '账户');
    acctPop.innerHTML =
      '<div class="ap-top"><b>' + escapeHtml(u.name || '旅人') + '</b><span>' + escapeHtml(masked) + '</span></div>' +
      '<a class="ap-item" href="passport.html">我的集章册<em>看进度</em></a>' +
      '<a class="ap-item" href="join.html#wallTitle">去留言墙<em>贴一句</em></a>' +
      '<button class="ap-item ap-out" type="button">退出登录<em>清掉登录态</em></button>';
    document.body.appendChild(acctPop);

    var r = btn.getBoundingClientRect();
    acctPop.style.top = Math.round(r.bottom + 10) + 'px';
    acctPop.style.right = Math.max(12, Math.round(window.innerWidth - r.right)) + 'px';
    btn.setAttribute('aria-expanded', 'true');

    acctPop.querySelector('.ap-out').addEventListener('click', function () {
      if (window.CSGate && window.CSGate.signOut) { window.CSGate.signOut(); return; }
      store.write(KEY.user, null);
      window.location.replace('login.html?signedout=1');
    });
    acctPop.querySelector('.ap-item').focus();

    window.setTimeout(function () {
      document.addEventListener('click', onAcctOutside, true);
      document.addEventListener('keydown', onAcctKey);
    }, 0);
  }

  function paintUser() {
    var btn = $('#userBtn');
    if (!btn) return;
    var u = store.read(KEY.user, null);
    if (u && u.name) {
      // 昵称可能长到 6–10 个字（「旅人」+ 手机尾号），胶囊按钮自己撑开，超长交给 CSS 省略号
      btn.innerHTML = '<span class="ub-txt">' + escapeHtml(u.name) + '</span>';
      btn.classList.add('is-on');
      btn.title = '已登录：' + u.name + '（点开账户卡）';
      btn.setAttribute('aria-label', '已登录：' + u.name);
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-expanded', 'false');
      if (btn.dataset.acct !== '1') {
        btn.dataset.acct = '1';
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          if (acctPop) { closeAcct(); return; }
          openAcct(btn);
        });
      }
    } else {
      btn.textContent = '登录';
      btn.classList.remove('is-on');
      btn.removeAttribute('title');
      btn.removeAttribute('aria-haspopup');
      btn.setAttribute('aria-label', '登录 / 注册');
    }
  }

  /* ---------------- 顶栏二级栏目：移动端先展开，桌面端悬停展开 ---------------- */
  $$('.nav-item > .nav-top').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!window.matchMedia('(max-width: 1100px)').matches) return;
      e.preventDefault();
      var item = a.parentElement;
      var open = item.classList.toggle('is-open');
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // 二级栏目直达：spots.html#hedong 自动点上筛选，routes.html#rs-hexi 自动切册
  function applyHash() {
    var h = (window.location.hash || '').replace(/^#/, '');
    if (!h) return;
    if (PAGE === 'spots' && $('#spotChips')) {
      var chip = document.querySelector('#spotChips .chip[data-filter="' + h + '"]');
      if (chip) chip.click();
      return;
    }
    if (PAGE === 'routes') {
      if (h.indexOf('rs-') === 0 && typeof switchTab === 'function') { switchTab(h.slice(3)); return; }
      if (h === 'faq' && $('#faqTitle')) $('#faqTitle').scrollIntoView({ block: 'start' });
    }
  }

  function init() {
    paintUser();
    // 每个函数自己判断节点在不在，所以 5 个页面共用同一份初始化
    buildChips();
    buildPanels();
    renderSpots();
    renderPassport();
    renderNotes();

    // 动线页支持 routes.html?tab=hexi 直接定位到某一册
    var jump = null;
    try { jump = new URLSearchParams(window.location.search).get('tab'); } catch (e) {}
    if (jump) switchTab(jump);
    applyHash();
    window.addEventListener('hashchange', applyHash);

    closeNav();
  }

  init();
})();
