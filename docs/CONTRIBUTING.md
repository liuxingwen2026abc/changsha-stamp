# 协作规范 · 星城暮朝集印

> 三个人写一个站，最贵的成本不是写代码，是「改别人的东西之前得先问一句」。
> 这份文档把口头约定固化成规矩，谁看都按同一套来。

---

## 1. 分支模型

```
main        ← 只在发版时合并，永远可交付（每次合并都跑过 verify）
 └ dev      ← 集成分支，日常合入
    ├ feat/<模块>-<要点>     新功能：feat/gate-login、feat/lightbox-keyboard
    ├ fix/<现象>-<位置>      修 bug：fix/cursor-hidden-login、fix/header-overflow-360
    ├ docs/<章节>            文档：docs/readme-gate
    └ chore/<事项>           工程杂项：chore/check-scripts
```

规矩：

1. **不直接在 `main` / `dev` 上提交**，一律开分支。
2. 分支名用小写短横线，`feat/` 后面写「模块-要点」，不要写 `update`、`temp`、`aaa`。
3. 一个分支只做一件事：修光标就别顺手改文案，否则无法单独回滚。
4. 合并前先 `git rebase dev`，保持提交历史是直线；合并进 `dev` 用 `--no-ff`，
   这样分支在图上是可见的一段，评审能看出「这块是谁在哪条线上做的」。
5. 发版打 tag：`v1.0.0`（语义化版本，作品交付即 `v1.0.0`）。

---

## 2. 提交信息

采用 Conventional Commits，中文描述（评阅老师要看得懂）：

```
<type>(<scope>): <一句话说清做了什么>

<可选：为什么这么做 / 踩了什么坑>
```

| type | 用途 |
| --- | --- |
| `feat` | 新功能 |
| `fix` | 修 bug |
| `style` | 只动样式，不改逻辑（缩进、空格、顺序） |
| `refactor` | 重构，行为不变 |
| `perf` | 性能优化 |
| `docs` | 文档 |
| `chore` | 工程配置、脚本、依赖 |
| `test` | 检查脚本 / 用例 |

`scope` 用模块名：`gate` `login` `header` `wall` `lightbox` `cursor` `theme` `search` `build` `docs`。

**好例子**

```
fix(header): 390px 下顶栏把整页撑出横滚条

.hd-in 只有 300px，而「品牌+搜索+音效+主题+账户+汉堡」最小宽度约 393px。
≤560px 卸掉音效开关、按钮收成 38px，≤380px 只留印章。
脚本 check-render 现在 30 组全绿。
```

**坏例子**

```
更新一下
改好了
最终版2
```

---

## 3. 代码约定

| 项 | 约定 |
| --- | --- |
| 编码 | UTF-8 无 BOM，换行 LF（`.editorconfig` 已约束） |
| 缩进 | HTML / CSS / JS 统一 2 空格 |
| CSS 类名 | `.块-元素`（如 `.hd-in`、`.acct-pop .ap-item`），状态类 `.is-on` `.is-open` |
| CSS 变量 | 颜色一律走 `--paper/--card/--ink/--seal/--line`，禁止在组件里写死十六进制 |
| JS | ES5 语法写主逻辑（`var` / `function`），不用可选链与箭头函数，保证老浏览器也能跑 |
| JS 命名 | 数据 `SPOTS` `BOOKS`；状态 `KEY` 常量；函数小驼峰动词开头（`paintUser` `openAcct`） |
| DOM 取值 | 统一走 `$` / `$$` 包装，不在业务函数里散写 `document.querySelector` |
| 事件 | `addEventListener` 绑定，禁止 `onclick=` 内联 |
| 新浮层 | 必须先在 `docs/ARCHITECTURE.md` 第 5 节 z-index 表里占一个位置 |
| 图片 | 一律 `webp`，`<img>` 必须有 `alt`，首屏外的图加 `loading="lazy"` |
| 禁止 | 外链 CDN 脚本、`eval`、`innerHTML` 拼接未转义的用户输入 |

### 用户输入必须转义

留言墙、昵称、申请表单的文本都会回显，统一走 `escapeHtml()`：

```js
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
```

---

## 4. 提交前自检（必须）

```bash
node scripts/check.mjs          # 静态：语法 / 结构 / 资源 / 门禁 / 预算，75 项
node scripts/check-render.mjs   # 渲染：6 页 × 5 断点，30 组
# 等价于
npm run verify
```

两条全绿才允许 `git commit`。若 `check-render` 报「横向溢出」，
用它的输出定位到具体页面与宽度，再到浏览器里 `F12 → 选中元素` 看是谁超出视口 ——
不要用 `overflow:hidden` 把问题盖掉（除了 `html` 上那一处给装饰层兜底的 `clip`，且必须写注释）。

---

## 5. 自检清单（提 PR / 交付前对着打勾）

**功能**

- [ ] 未登录访问 5 个内容页，全部弹到 `login.html?next=…`
- [ ] 登录后按 `?next=` 回到原页面；直接访问 `login.html` 且已登录时显示「已登录」卡
- [ ] 「退出登录」回登录页并清掉 `cs_user_v1`，但保留 `cs_stamps_v1`
- [ ] 盖章 / 留言 / 注册三处都有成功反馈卡
- [ ] 四幕切换时背景跟着换（晨 / 昼 / 昏 / 夜），且跟北京时间对齐
- [ ] 站内搜索：`/` 与 `⌘K` 能唤起，`↑↓` 选择，`Enter` 跳转
- [ ] 灯箱：六类图片可点开，`←/→` 翻页，`Esc` 关闭，光标始终可见

**质量**

- [ ] `check.mjs` 75/75
- [ ] `check-render.mjs` 30/30
- [ ] 320px 宽无横向滚动
- [ ] 新加的文案没有「系统」二字（作品名统一叫「长沙城市集章打卡网站」）
- [ ] 改动涉及门禁 / 登录时，`README.md` 与 `docs/ARCHITECTURE.md` 同步更新

**交付**

- [ ] `node scripts/build.mjs` 能出 `dist/`
- [ ] `README.md` 的「运行方式」与实际脚本一致

---

## 6. 评审要点（互相看代码时看什么）

1. **有没有绕过状态层**：新代码直接 `localStorage.getItem` 而不用 `CSApp` 的读写，就是不规范。
2. **有没有魔法数**：`z-index:777`、`margin-top:-13px` 这类值必须能解释，否则改成变量或写注释。
3. **有没有把无障碍当装饰**：新加的可点区域是不是 `<button>`/`<a>`，有没有 `aria-label`。
4. **有没有在 CSS 里堆 `!important`**：除 `[hidden]` 兜底外不该出现。
5. **中文标点**：正文用全角标点，代码与命令用半角，混排时留半角空格。
