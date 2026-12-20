/* ==================================================================
   成功反馈卡（do a thing → 一枚印章精灵跳出来报喜）
   ------------------------------------------------------------------
   全站共用：盖上一枚章 / 发布一条留言 / 注册开册成功后调用
     CSDone('stamp', '咚——盖上了', '「河东章」· 太平老街　集章册 3 / 30')
   三种形态各配一张表情（assets/emoji/*.webp，透明底，420×420）：
     stamp   盖下的一瞬间（用力、眯眼、脚下压出印泥）
     note     举着小楷笔和纸条（得意）
     welcome  抱着翻开的集章册（惊喜）
   没有这个脚本的页面仍可调用 CSDone 而不报错（给 toast 走老路）。
   ================================================================== */
(function () {
  'use strict';

  var ART = {
    stamp:'assets/emoji/press.webp',
    note:'assets/emoji/note.webp',
    welcome:'assets/emoji/open.webp'
  };

  var root, img, titleEl, subEl, timer, outTimer;

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'done';
    root.id = 'done';
    root.setAttribute('role', 'status');
    root.setAttribute('aria-live', 'polite');
    root.innerHTML =
      '<div class="done-in">' +
        '<span class="done-art"><img alt="" width="84" height="84" decoding="async"></span>' +
        '<span class="done-txt"><b class="done-t"></b><span class="done-s"></span></span>' +
        '<button class="done-x" type="button" aria-label="关闭提示">×</button>' +
      '</div>';
    document.body.appendChild(root);

    img = root.querySelector('img');
    titleEl = root.querySelector('.done-t');
    subEl = root.querySelector('.done-s');

    root.addEventListener('click', function (e) {
      if (e.target.closest('.done-x') || !e.target.closest('.done-art')) hide();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('is-on')) hide();
    });
  }

  function hide() {
    if (!root) return;
    window.clearTimeout(timer);
    window.clearTimeout(outTimer);
    root.classList.add('is-out');
    root.classList.remove('is-on');
    document.documentElement.classList.remove('done-on');
    outTimer = window.setTimeout(function () { root.hidden = true; }, 380);
  }

  function show(kind, title, sub, opts) {
    build();
    var o = opts || {};
    var src = (window.CSDONE_BASE || '') + (ART[kind] || ART.stamp);

    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    titleEl.textContent = title || '好了';
    subEl.textContent = sub || '';

    root.hidden = false;
    root.classList.remove('is-out');
    document.documentElement.classList.add('done-on');

    // 重播「咚」一下：先摘 class 再下一帧加回去，连点也不会卡住动画
    root.classList.remove('is-on');
    void root.offsetWidth;
    root.classList.add('is-on');

    window.clearTimeout(timer);
    window.clearTimeout(outTimer);
    timer = window.setTimeout(hide, o.duration || 3400);
  }

  window.CSDone = show;
  window.CSDone.hide = hide;
})();
