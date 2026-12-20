# 更新记录

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。

## [1.0.0] · 2026-12-19

课程作品交付版。六个页面、30 枚章面、账号体系与门禁、四幕光影、站内搜索全部就位。

### 新增

- **站点骨架**：`index / spots / routes / passport / join / login` 六页，宣纸 + 朱印视觉基底，
  `.wrap` 统一栅格，5 个响应式断点。
- **朝暮主题**（`js/theme.js`）：`html[data-theme]` 三态（auto / day / night），
  自动档按**北京时间** 06:00–18:59 判日景，切换键 `cs_theme_mode_v1`，脚本在 `<head>` 执行防闪白。
- **集章与章墙**（`js/app.js`）：14 个点位章 + 16 枚离线章 = 30 枚；册页进度三册（河东 / 河西 / 清晨）；
  留言墙（`cs_notes_v1`）；成就徽章 8 枚。
- **登录门禁**（`js/gate.js` + `js/login.js`）：未登录访问任何内容页 `replace` 到
  `login.html?next=原页面`；登录成功按白名单校验后原路送回；退出登录回 `?signedout=1` 并提示。
- **账户卡**（`js/app.js`）：顶栏胶囊显示昵称，点开「我的集章册 / 去留言墙 / 退出登录」，
  `Esc` 关闭、焦点回到触发元素。
- **成功反馈卡**（`js/done.js`）：盖章、留言发布、注册成功三态，配表情图与文案。
- **创意层**（`js/creative.js`）：自定义水墨箭头光标（`.c-ptr` 纸边描边 + `.c-ink` 墨填充）、
  图片灯箱（七类图、`←/→` 翻页、`Esc` 关闭、触摸滑动）、四幕背景交叉淡入、跑马灯文字带。
- **章墙也能看大图**：`.wall-item .stamp-img` 接进灯箱，整墙 30 枚成一组（首期 14 + 待上线 16）；
  `.stamp-box` 升格为 `role="button" tabindex="0"`，`Enter` / `空格` 可开，`:focus-visible` 有朱红焦点圈，
  光标提示词从「放大」改为「看章」。点卡片其它区域仍是原来的盖章 / 待上线提示。
- **站内搜索**（`js/search.js`）：`/` 与 `⌘K` 唤起，三组结果（点位 / 章面 / 页面），
  `↑↓` 选择、`Enter` 进入、`<mark>` 高亮。
- **工程脚本**（零 npm 依赖）：`scripts/serve.mjs` 本地服务器、`scripts/check.mjs` 75 项静态自检、
  `scripts/check-render.mjs` 6 页 × 5 断点渲染回归、`scripts/build.mjs` 产出 `dist/` + `.gz` + 清单。
- **文档**：`README.md`（设计说明与逐节实现记录）、`docs/ARCHITECTURE.md`、`docs/CONTRIBUTING.md`。

### 修复

- **登录页光标消失**：`.cursor` 的 `z-index` 提到 900，压住所有遮罩；`html.has-cursor` 统一 `cursor:none`。
- **灯箱内光标消失**：同上，灯箱 560 < 900。
- **注册页浮动标签叠字**：`placeholder=" "` + `:not(:placeholder-shown)` 方案，输入后标签上浮不再压字。
- **顶栏胶囊溢出（右上角）**：昵称超长改省略号，`max-width:118px`。
- **360 / 390px 横向滚动条**：`.hd-in` 最小宽度约 393px 撑破视口，
  ≤560px 卸音效开关、按钮收 38px、≤380px 只留印章；首屏大印章 `rotate` 后 bbox 外凸，手机端内收 14px。
- **窄屏标题下第二节被遮**：`.sec` 与 `sticky` 顶栏的滚动偏移改用 `scroll-margin-top`。

### 变更

- 作品名统一为「长沙城市集章打卡网站」（全站检索「系统」为 0 处）。
- 光标形态从「圆点 + 圆环」改为**水墨箭头**（用户否定前者；`mix-blend-mode:difference` 在朱印上会泛青，一并弃用）。

### 已知取舍

- 正文字体走 `miaoda.feishu.cn` CDN（思源宋体 / 思源黑体，`display=swap`）。断网降级系统衬线体，
  换来的是不背 3–6 MB 字体文件。
- 集章进度存在 `localStorage`，换设备不同步（作品无后端）。
- 图片素材中 `assets/spots/juzizhou.webp` 带原始图库水印，属素材来源限制。
