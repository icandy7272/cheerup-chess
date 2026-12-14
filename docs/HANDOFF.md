# 交接说明：小马战术乐园（CheerUp Chess）

写给接手继续开发的人或 AI 助手（ChatGPT / Codex 等）。最后更新：2026-12-14。

先读本文，再读根目录的 [AGENTS.md](../AGENTS.md) 和 [README.md](../README.md)。

## 1. 项目在哪里

| 项目 | 位置 |
|---|---|
| 本机源码（唯一工作目录） | `~/Documents/Claude/Projects/chess` |
| GitHub 仓库（公开） | https://github.com/icandy7272/cheerup-chess ，主分支 `main` |
| 线上网站 | https://chess.cheerup.tech |
| 服务器上的站点目录 | `/var/www/cheerup-chess`（`releases/` 下按版本存放，`current` 软链接指向当前版本） |

不要在别处再复制一份工作目录（比如 `Documents/Codex`）。在云端只连 GitHub 仓库也能改代码、跑测试，但拿不到下面第 5 节的书题数据，也不能部署。

## 2. 这是什么

一个给 5 岁孩子学国际象棋战术的中文静态网站。家长通常在 iPad 上陪孩子用。

- 16 章战术主题。每章有故事、亲子提问和 6 道原创小题，共 96 道。
- 家长可以在网站上把《马头书》的题摆出来、录下答案。服务器上另外放了一份整书题库，见第 5 节。
- 没有后端，没有登录，也没有统计追踪。进度存在浏览器的 LocalStorage 里，键名是 `cheerup-chess-v1`。
- 许可证：代码 GPL-3.0-or-later（因为用了 chessground），内容另见 `CONTENT-LICENSE.md`。

## 3. 技术栈和常用命令

- Vite 6，原生 JavaScript（ES modules），没有框架，也没有 TypeScript。
- [chess.js](https://github.com/jhlywa/chess.js) 1.4 负责走法规则；[@lichess-org/chessground](https://github.com/lichess-org/chessground) 10.5 负责棋盘界面。
- `package.json` 要求 Node 24 及以上，但本机实际装的是 22.17，GitHub CI 也用 22，目前都能正常运行。

```sh
npm ci          # 安装依赖
npm run dev     # 本地开发，http://127.0.0.1:5173
npm test        # node --test tests/*.test.js，目前 54 项
npm run build   # 生成 dist/
```

每次 push 和 PR，GitHub Actions 都会跑测试和构建（`.github/workflows/`）。

## 4. 代码结构

| 文件 | 作用 |
|---|---|
| `src/main.js` | 页面路由（hash 路由，如 `#play/original-1-1`）、地图、章节、练习页、家长入口、录题。代码写得很紧凑，一行很长 |
| `src/runner.js` | 题目答案树。孩子走对后，会同步自动走出书上的对方应手 |
| `src/history.js` | 行棋记录：条目、分组、对错标记，以及“点哪一步算回看”（`reviewTarget`） |
| `src/lichess.js` | 各章去 Lichess 练习的链接；练习页右上角“🔍 电脑分析”用的局面和链接（`branchFen`、`canBranch`、`analysisAction`） |
| `src/lesson-board.js` | chessground 棋盘的封装：点击、拖动、键盘操作 |
| `src/position.js` | 从 FEN 创建局面，包括 5×5 局部示意图题的特殊处理 |
| `src/content.js`、`src/original-extra.js` | 16 章故事和 96 道原创题 |
| `src/library.js` | 合并内置题、家长自录题和服务器书题（读取 `site-data/puzzles.json`） |
| `src/storage.js` | 进度、复习安排、备份和恢复 |
| `src/import.js` | JSON 题目导入和校验，格式见 [CONTENT.md](CONTENT.md) |
| `src/style.css` | 全部样式。iPad 布局写在 `@media (min-width:768px)` 和 `.play-shell` 下 |
| `tests/*.test.js` | Node 单元测试。`tests/browser/` 里是平板布局检查脚本 |
| `deploy/` | nginx 配置、发布脚本 `release.sh`、主站入口补丁 |
| `docs/` | 部署、题目格式、验证记录、iPad 布局方案，以及本文 |

`work/` 和 `outputs/` 已被 `.gitignore` 忽略，只存在于本机，里面是截图、检查脚本和书题导入的中间文件。

## 5. 书题数据（重要，有版权）

- 《马头书》整书题库（约 1414 道）不放进 Git，因为没有再分发授权。
- 线上版放在服务器的 `/var/www/cheerup-chess/shared/site-data/puzzles.json`。每次发布时，发布脚本会把它软链接进新版本，所以发布不会覆盖它。
- 本机的导入工作文件在 `work/pdf-import/`，比如 `full-book-live.json`。
- 其中约 168 道是“5×5 局部示意图”题（`diagram: true`），局面不完整，多数没有白王。凡是需要完整合法局面的功能，都要跳过这类题。

## 6. 约定和红线

- 发布前必须 `npm test` 和 `npm run build` 都通过。
- 不要提交书题、家长备份、孩子资料、扫描件或任何密钥。仓库是公开的。
- 内置题必须是原创，或有明确的再分发授权。
- 不加统计、广告和登录，不上传学习记录。唯一的例外是大人点“电脑分析”：这时会把当前局面（FEN）放在链接里发给 Lichess。README 的隐私段落写了这一点。
- 提交信息用 Conventional Commits 格式（`feat:`、`fix:`、`docs:` ……），正文可以用中文或英文。
- Git 提交身份用 GitHub 的 noreply 邮箱，不要换成真实邮箱。
- 用户的工作方式：
  - 先分析需求是否合理、有没有更好的方案，讲清楚再动手。
  - 改完后请一个独立的审查者审查，审查通过才提交和部署。
  - 回复用中文。

## 7. 发布流程

```sh
./deploy/release.sh <SSH主机别名>
```

脚本会依次：跑测试、构建、把 `dist/` 打包上传到 `releases/<UTC时间>-<commit>`、链接书题数据、原子切换 `current`，最后用 curl 检查线上首页。旧版本都保留着，要回滚，就把 `current` 改回指向上一个 release 目录。

- SSH 主机别名在用户本机的 `~/.ssh/config` 里，问用户要，不要写进仓库。
- nginx 和证书只在第一次部署时配置，步骤见 [DEPLOY.md](DEPLOY.md)。不要改服务器上其他站点的配置。
- 主站 cheerup.tech 首页上有本站的入口卡片，由另一个项目维护，见 DEPLOY.md 末尾。

## 8. 最近的改动（2026-11-28）

| commit | 内容 |
|---|---|
| `49a6ea3` | 练习页加了“去 Lichess 和电脑接着下”（后来被 `376b891` 替换） |
| `376b891` | 只保留电脑分析，移到练习页顶栏右上角“🔍 电脑分析”。按钮跟着棋盘上正在显示的局面走；回看孩子走对的一步时，文字变成“看电脑怎么应”（轮到对方走，可以看书上的应手是不是最好的）；局面已结束时变灰；示意图题不显示；手机上只显示图标 |
| `d001738` | 点行棋记录的最后一步不再进入回看；回看时点一下棋盘就回到当前棋局 |

选择顶栏而不是底部操作栏的原因：iPad 横屏时底部栏只有约 310px 宽，放不下第三个按钮，而且那里是孩子最常点的地方。

## 9. 已知待办

- 以上三项改动还没在 iPad 真机上完整试过。
- 审查留下的小问题（都不影响使用）：
  - 灰色“已结束”按钮的提示放在 `title` 里，触屏上看不到。
  - 回看时用鼠标右键点棋盘也会退出回看。
  - 练习页的渲染拼接（`analysisSlot`、局部重渲染）只有手动浏览器验证，没有自动化测试。
- 仓库根目录有一张未跟踪的图片 `紫色碰碰车中的温馨笑容.png`，和项目无关，不要提交。
- Node 版本：`engines` 写的是 ≥24，CI 和本机是 22。如果要统一，需要一起改 `package.json` 和 CI。

## 10. 给 AI 助手的开场提示词（可直接复制）

> 你接手的是 `~/Documents/Claude/Projects/chess`（GitHub: icandy7272/cheerup-chess），一个给 5 岁孩子学国际象棋战术的中文静态网站，线上 https://chess.cheerup.tech 。先完整阅读 `docs/HANDOFF.md`、`AGENTS.md`、`README.md`，再运行 `npm ci && npm test` 确认环境正常，然后用中文向我复述你理解的项目结构和约定。之后每次我提需求：先分析是否合理、有没有更好的方案，讲清楚再动手；改完跑测试和构建；部署前先让我确认。
