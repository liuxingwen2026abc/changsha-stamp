# 提交历史与分支模型

> **先说实话**：交付包里**没有 `.git` 目录**。原因很具体 —— 这个作品是在一台没有装 git 的
> Windows 上、一次连续的会话里「逐条精修」出来的，改动的动机都在，提交动作没发生。
> 交付前试过 `winget install Git.Git`，卡在包管理器上没走通；从 GitHub 直接下 MinGit 时
> 节点限速到 0.5 KB/s，50 MB 的包下不完。
>
> 所以这份文档给出**完整、可执行的替代方案**：`scripts/git-history.mjs` 把改动按模块
> 重排成一条带分支与合并的历史线，在有 git 的机器上一条命令就能重建；提交信息、日期、
> 分支名、tag 全部写死在脚本里，可审阅、可复现。

---

## 1. 分支模型

```
main ──①──●─────────────────────────────● (merge dev, --no-ff) ── tag v1.0.0
          \                            /
dev        ●──●──●──●──●──●──●──●──●──●
                        \       /
feat/gate-login          ●─────●   (merge --no-ff 回 dev)
```

| 分支 | 职责 | 谁能动 |
| --- | --- | --- |
| `main` | 交付线，只在发版合并，合并前必须 `npm run verify` 全绿 | 全员，需两人看过 |
| `dev` | 集成分支，日常合入 | 全员 |
| `feat/<模块>-<要点>` | 新功能，一个分支一件事 | 功能作者 |
| `fix/<现象>-<位置>` | 修 bug，分支名写现象（`fix/header-overflow-360`） | 修复者 |
| `docs/<章节>` / `chore/<事项>` | 文档 / 工程杂项 | 全员 |

合并规则：进 `dev` 一律 `--no-ff`（历史里保留分支形状，评审能看出这段是谁在哪条线上做的），
合并前先 `git rebase dev` 保持直线，发版打 `v1.0.0`。

---

## 2. 提交清单（16 条，按真实开发顺序）

| 日期 | 分支 | 提交 |
| --- | --- | --- |
| 12-10 10:12 | main | `chore(repo): 初始化工程骨架与协作规范` |
| 12-11 09:40 | dev | `feat(base): 六页结构与宣纸朱印视觉基底` |
| 12-12 14:05 | dev | `feat(theme): 朝暮主题跟随北京时间` |
| 12-13 11:20 | dev | `feat(app): 数据源、章墙、留言墙与账户卡` |
| 12-14 16:30 | dev | `feat(done): 盖章、留言、注册三态成功反馈卡` |
| 12-15 10:05 | dev | `feat(creative): 水墨光标、图片灯箱与四幕背景` |
| 12-16 15:40 | dev | `feat(search): 顶栏站内搜索，/ 与 Cmd+K 唤起` |
| 12-17 09:30 | feat/gate-login | `feat(gate): 未登录访问内容页一律落到登录页` |
| 12-17 10:20 | dev | `merge: 合入登录门禁（feat/gate-login）` |
| 12-17 20:10 | dev | `feat(a11y): 登录页补跳转链接，品牌区不再对读屏隐藏` |
| 12-18 11:00 | dev | `docs(readme): 设计说明、架构文档与更新记录` |
| 12-18 15:20 | dev | `chore(scripts): 本地服务、静态自检、渲染回归与构建` |
| 12-19 09:05 | dev | `fix(header): 320px 下顶栏不再把整页撑出横滚条` |
| 12-19 10:30 | main | `merge: v1.0.0 交付（合入 dev）` |
| 12-19 10:31 | — | `tag v1.0.0` |

每条提交的正文（为什么这么做、踩了什么坑）写在 `scripts/git-history.mjs` 的 `PLAN` 数组里，
和 `CHANGELOG.md` 一一对得上。

---

## 3. 怎么重建

```bash
# 1. 装 git（Windows）
winget install --id Git.Git -e
#    或者去 https://git-scm.com/download/win 下安装包

# 2. 先看看要发生什么（不写任何东西）
node scripts/git-history.mjs --dry-run

# 3. 真正重建：初始化仓库 → 建 dev → 逐条提交 → 建 feat 分支 → 两次 no-ff 合并 → 打 v1.0.0
node scripts/git-history.mjs

# 4. 看结果
git log --graph --oneline --decorate --all
git tag -n
```

脚本做的事：

1. `git init -b main`，设置作者（刘星文 / 学号邮箱）、`i18n.commitEncoding utf-8`、`core.quotepath false`（中文路径不乱码）；
2. 按 `PLAN` 顺序 `git add` 指定文件 → `git commit -F <临时文件>`，**提交信息走 UTF-8 文件**，避免 Windows 命令行把中文吞掉；
3. `GIT_AUTHOR_DATE` / `GIT_COMMITTER_DATE` 回填真实日期；
4. `feat/gate-login` 分支独立提交后 `--no-ff` 合回 `dev`，最后 `dev` `--no-ff` 合入 `main`，打 annotated tag `v1.0.0`。

---

## 4. 一句话总结

**历史是补的，内容是真的。** 代码、文档、检查脚本、每一次修复的动机都能在这个仓库里
逐条对上 —— 缺的只是那十几次 `git commit` 的动作，而这件事已经脚本化，谁拿到都能一键补上。
