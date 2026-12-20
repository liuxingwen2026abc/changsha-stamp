# 架构说明 · 星城暮朝集印

> 一句话：**零构建依赖的六页静态站 + 一层薄而有纪律的 JS 状态层**。
> 所有页面共享同一套 CSS 变量、同一个数据源、同一套浮层规则；页面之间靠 `localStorage` 通信，不靠后端。

---

## 1. 为什么不做框架

课程要求是「多页作品 + 前端三件套」，而这个作品的核心交互是**印章、宣纸、光影**这类连续视觉，
不是列表增删改。引入框架会带来三个直接代价：首屏要等 JS、状态要额外抽象、部署要多一步构建。
所以定下的技术底线是：

| 决策 | 理由 |
| --- | --- |
| 原生 HTML/CSS/JS，ES5 语法写主逻辑 | 直接双击 `index.html` 就能跑，评阅老师在机房里也不会卡在 `npm install` |
| 状态全部落 `localStorage` | 没有后端，用户刷新/关页后集章进度不能丢 |
| 数据与视图分离（`CSApp.spots` / `stamps` / `books`） | 14 个点位、30 枚章面只写一份，页面各自取用 |
| 一套 CSS 变量管昼夜 | 换主题只切 `html[data-theme]`，不给每个组件写两套色 |
| 检查脚本用 Node 写、零依赖 | 别人拿到仓库，`node scripts/check.mjs` 就能跑，不需要装东西 |

---

## 2. 目录结构

```
changsha-site/
├─ index.html          首屏 · 四幕叙事 · 章墙 · 留言墙 · 成就
├─ spots.html          14 个打卡点位（筛选 / 搜索 / 详情弹层）
├─ routes.html         三条集章动线（河东 / 河西 / 清晨）
├─ passport.html       我的集章册（进度环 / 册页 / 章面）
├─ join.html           集章须知 · 入驻申请
├─ login.html          登录 / 注册（门禁的唯一入口）
├─ css/
│  ├─ style.css        17 个章节，按「基础 → 组件 → 页面 → 增强层 → 响应式」排列
│  └─ login.css        登录页专属（左插画 / 右表单 / 盖章过场）
├─ js/
│  ├─ gate.js          ← <head> 里第一个执行：没登录就 replace 到登录页
│  ├─ theme.js         ← <head> 里第二个执行：按北京时间上色，防闪白
│  ├─ app.js           数据源 + 顶栏 + 章墙 + 留言 + 账户卡（页面公共逻辑）
│  ├─ search.js        站内搜索（⌘K / 反斜杠唤起，三组结果）
│  ├─ done.js          成功反馈卡（盖章 / 留言 / 注册 三态）
│  ├─ creative.js      自定义光标 + 图片灯箱 + 四幕背景 + 跑马灯
│  └─ login.js         登录 / 注册 / 已登录卡
├─ assets/             stamps(30) spots(30) scene(4) emoji(3) hero(1)，全部 webp
├─ scripts/            serve / check / check-render / build（零 npm 依赖）
├─ docs/               架构、协作规范
└─ README.md           设计说明 + 每一处交互的「为什么」
```

---

## 3. 分层

```
┌───────────────────────────── 表现层 ─────────────────────────────┐
│ 6 个 HTML：语义结构（header/main/section/figure）+ 无障碍属性        │
│ css/style.css：CSS 变量 + 组件类 + 5 个断点                          │
└───────────────────────────────┬─────────────────────────────────┘
                                │ 只读写下面的 API，不直接碰 localStorage
┌───────────────────────────── 交互层 ─────────────────────────────┐
│ app.js     顶栏 / 章墙 / 筛选 / 留言 / 账户卡                        │
│ creative.js 光标 / 灯箱 / 四幕 / 跑马灯                              │
│ search.js  站内搜索        done.js  成功反馈卡                       │
│ login.js   认证表单        gate.js  访问门禁                         │
└───────────────────────────────┬─────────────────────────────────┘
┌───────────────────────────── 状态层 ─────────────────────────────┐
│ window.CSApp = { toast, getStamps, getNotes, spots, offline, books } │
│ localStorage：cs_user_v1 · cs_stamps_v1 · cs_notes_v1 · cs_theme_mode_v1 │
│               cs_apply_v1 · cs_sound_v1 · cs_hero_art_v1 · cs_strip_v1  │
└──────────────────────────────────────────────────────────────────┘
```

**依赖方向只有向下**：`creative.js` 调 `CSApp.toast`，`app.js` 不调 `creative.js` 的函数。
这样任何一层都能单独删掉而不至于整站崩（灯箱挂了不影响集章）。

### 数据源单一

| 数据 | 位置 | 数量 | 用在哪 |
| --- | --- | --- | --- |
| 打卡点位 | `CSApp.spots` | 14 | 点位页、搜索、动线页 |
| 离线章面 | `CSApp.offline` | 16 | 章墙、成就、搜索 |
| 集章册 | `CSApp.books` | 3 | 章册进度、印章收集 |
| 章墙总数 | 14 + 16 | **30** | 首屏数据条、集章册 |

---

## 4. 登录门禁时序

作品要求「先登录才能进站」，实现方式刻意选了**最容易讲清、也最不容易被绕过**的一条：

```
浏览器请求 index.html
        │
        ├─ <head> 第 10 行：gate.js（同步，阻塞）
        │      ├─ 读 localStorage.cs_user_v1
        │      ├─ 有 → html.className += ' is-auth'，放行
        │      └─ 无 → location.replace('login.html?next=index.html')
        │
        ├─ theme.js：按北京时间上色（在 body 绘制前，避免闪白）
        │
        └─ body 渲染
```

三个细节值得记下来：

1. **为什么放 `<head>` 而不是 `DOMContentLoaded`**：放后面会先画出内容再跳走，
   用户会看到「闪一下首页」。放在 head 且同步执行，内容页根本不会进入绘制。
2. **`html.gate-pending` 兜底**：`gate.js` 在 `<head>` 最前面就给 `<html>` 加 `gate-pending`，
   CSS 里 `html.gate-pending body{visibility:hidden}`。即使跳转被浏览器插件拦住，也不会露出半页内容。
3. **fail-open**：`localStorage` 被隐私模式禁用时，`gate.js` 捕获异常并放行——门禁是体验约束，
   不是安全边界，不能让「存不了 key 的浏览器」直接白屏。

登录成功后按 `?next=` 原路送回，且**只认 5 个白名单页面**：

```js
WHITELIST = ['index.html','spots.html','routes.html','passport.html','join.html']
nextPage('spots.html?q=夜')  // → spots.html?q=夜
nextPage('//evil.com')       // → index.html（开放重定向在这儿被掐掉）
```

打开登录页时，若带 `?next=`，表单下方会出现一行说明「先登录，才能进『打卡点位』」——
用户永远知道自己为什么停在这一页。

---

## 5. 浮层层级（z-index 契约）

一次「鼠标箭头看不见」的 bug 换来这张表，此后所有新浮层必须在这张表里找位置：

| 层 | z-index | 说明 |
| --- | --- | --- |
| 自定义光标 `.cursor` | 900 | 必须最高，否则被任何遮罩吃掉 = 鼠标消失 |
| 图片灯箱 `#lightbox` | 560 | 压住所有内容与顶栏 |
| 账户卡 `.acct-pop` | 530 | 顶栏弹层 |
| 站内搜索 `.cs-search` | 520 | 遮罩 + 卡片 |
| 彩蛋层 | 380 | 只在特定操作后出现 |
| 登录盖章过场 `.stamp-veil` | 320 | 登录成功遮罩 |
| 成功反馈卡 `.done` | 240 | 盖章 / 留言 / 注册 |
| 滚动进度 `.progress` | 210 | 2px 进度条 |
| 提示条 `.toast` | 200 | 最轻的一层 |

> 规则：**新浮层不得低于 200，光标的 900 不得被超越。**
> 任何 `position:fixed` 的遮罩都必须确认 `.cursor` 在它之上。

---

## 6. 响应式与断点

| 断点 | 变化 |
| --- | --- |
| ≥1240px | 三栏网格、动线横向轨道 |
| 1080–1240px | 内容列收窄，章墙 8 列 → 6 列 |
| 820–1080px | 顶栏导航收进抽屉（汉堡），章墙 5 列 |
| 560–820px | 单列主布局，首屏印章内收 14px（rotate 后 bbox 会顶出去） |
| ≤560px | 顶栏瘦身：音效开关让位给搜索，按钮收成 38px，昵称最多 3.2em 后省略 |
| ≤380px | 只剩印章徽标，不再显示站名文字 |

`scripts/check-render.mjs` 会在 **320 / 390 / 768 / 1024 / 1440** 五个宽度 × 六页上断言
「无横向溢出、无裂图、无控制台报错、首屏主块有高度」，并把 DCL / load / LCP 打出来。

---

## 7. 性能预算与现状

| 项 | 预算 | 现状（`npm run build` 实测） |
| --- | --- | --- |
| 代码体积（html+css+js） | < 420 KB | ≈ 350 KB |
| 全站体积 | < 4 MB | 3.49 MB（83 个文件，图片占 96%） |
| 首屏 LCP（本地 file://） | < 2.5 s | 1.8–2.0 s |
| 单文件 > 120 KB | 不允许 | 仅 `style.css` 93 KB / `app.js` 50 KB，均在预算内 |

优化手段（都已落地）：

- 图片全部 `webp`，点位图统一 640×400、章面 1:1、场景图 1600×900，按需懒加载；
- 四幕背景只解码当前一幕，切幕用 `opacity` 交叉淡入，不换 `src`；
- `content-visibility:auto` 用在长列表（章墙、留言墙），首屏之外不参与布局；
- 字体走 `display=swap`，断网时降级到系统衬线（`Songti SC` / `SimSun`），不会白屏；
- `scripts/build.mjs` 额外产出 `.gz` 预压缩副本，静态托管开 `gzip_static` 即用。

> 已知取舍：正文字体来自 `miaoda.feishu.cn` 的 CDN（思源宋体 / 思源黑体）。
> 换成本地字体要额外背 3–6 MB 字体文件，对课程作品不划算；断网时自动降级，可接受。

---

## 8. 可访问性清单

| 项 | 做法 |
| --- | --- |
| 跳转链接 | 六页顶部都有 `<a class="skip" href="#main">`，键盘 Tab 第一下就能跳过顶栏 |
| 标题层级 | 每页恰好 1 个 `<h1>`，其余按 `h2 → h3` 递进（`check.mjs` 断言） |
| 图片替代文本 | 所有 `<img>` 必有 `alt`；纯装饰图写 `alt=""`（`check.mjs` 断言） |
| 键盘可达 | 灯箱 `Esc` 关闭、`←/→` 翻页；搜索 `↑↓` 选择、`Enter` 进入、`Esc` 退出 |
| 焦点管理 | 打开账户卡 / 灯箱后焦点移入弹层，关闭后回到触发元素 |
| 状态播报 | 表单错误 `role="alert" aria-live="polite"`；提示条 `role="status"` |
| 动效克制 | `prefers-reduced-motion:reduce` 下全部动画压到 0.001s，光标跟随降级 |
| 对比度 | 纸色 `#f6f1e7` 上墨色 `#1d1b18`，正文对比度 > 12:1；朱印 `#a8322c` 仅用于强调 |

---

## 9. 检查体系

```
node scripts/check.mjs        静态自检：75 项（语法 / 结构 / 资源 / 门禁 / 预算）
node scripts/check-render.mjs 渲染回归：6 页 × 5 断点 = 30 组（溢出 / 裂图 / 报错 / 耗时）
npm run build                 产物：dist/ + .gz 预压缩 + build-manifest.json（含 sha256 前 8 位）
```

提交前跑 `npm run verify`（= check + check-render），两条都绿再提交 —— 见 `docs/CONTRIBUTING.md`。
