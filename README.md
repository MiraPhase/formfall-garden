# 方块花园 · 每日花阵 / Formfall Garden

白猫下了夜班，来花园晒太阳。五组花，三颗小石头。找出刚好种满这方花田的摆法，收下一张今天的花卡。

A daily, five-move planting puzzle. Fit five flower patches around three garden stones and take home a PNG of your garden.

[**今天种什么？ · Play today**](https://miraphase.github.io/formfall-garden/)　·　[离线包 · Download](https://github.com/MiraPhase/formfall-garden/releases/latest/download/formfall-garden.zip)

<p align="center">
  <a href="https://miraphase.github.io/formfall-garden/"><img src="media/garden.png" width="34%" alt="五组花里的三组已经种下，最后两组还在等你"></a>
   
  <img src="media/keepsake.png" width="51%" alt="种满后可下载今日花卡">
</p>

## 开始种花 · Play

直接打开 [docs/index.html](docs/index.html)，或使用静态服务器。要部署到 GitHub Pages，选择发布分支下的 `/docs` 目录。所有链接均为相对路径，无需打包。游戏使用系统字体，没有追踪或账户。点开帮助里的源码或电台链接才会离开花园。

Open `docs/index.html` locally or serve the folder as a static site. For GitHub Pages, publish the branch’s `/docs` directory. No build, account, external services or runtime packages are needed.

1. 选一组花，点一格空土，让白点落在这里。其余花依原方向一起种下。  
   Pick a patch and tap empty soil for its white dot. Its orientation stays fixed.
2. 五组花要覆盖全部 22 格空土。点「提示」可查看下一步。走进死局时，提示会告诉你要退几步。  
   Cover all 22 soil squares. Hint shows a planting point or tells you how many moves to undo.
3. 点「收花」生成 1080 × 1350 PNG 纪念卡。  
   Tap Harvest and save your garden as a 1080 × 1350 PNG.

关卡取自打开页面时的本地日期，跨日刷新换题。语言偏好和各日进度保存在浏览器本地。隐私模式或直接打开本地文件时，浏览器可能限制存储。  
Reload after local midnight for a new garden. Language and daily moves stay in browser storage where available. Private browsing or local file settings may limit persistence.

## 生成与验证 · Generation and checks

[关卡引擎](docs/garden.js) 用日期作为种子，从相邻空格中长出五组花，保留三格作装饰。每次尝试都有上限，另备一组可解布局。提示只根据当前棋面和可用花组搜索，先尝试合法位置最少的一组。允许多解。

The generator grows five connected patches from a date seed. It has a bounded retry loop and a solvable fallback. Hints search the remaining legal placements independently of the generator, starting with the most constrained patch. Solutions need not be unique.

在仓库根目录运行以下命令。核心测试只需要 Node.js 18+。  
Run from the repository root. The core test needs only Node.js 18+.

```sh
node tests/daily.cjs
```

从 2026-01-01 开始连续验证 4096 天的可解性、边界、覆盖与进度回放。  
Checks 4,096 consecutive dates starting on 2026-01-01 for solvability, bounds, coverage and move replay.

可选的浏览器测试需要本机安装 Playwright 与对应的 Chromium。第二条命令会写入截图。  
Optional browser checks require Playwright and Chromium. The second command writes screenshots.

```sh
npm install --no-save --package-lock=false playwright
node tests/play.cjs screenshots
```

If the browser binary is missing, install it with `npx playwright install chromium` before running the test. Existing installations can be selected with `PLAYWRIGHT_PATH` (module) and `CHROMIUM_PATH` (executable). The test uses isolated headless contexts at four viewport sizes, including touch emulation, and checks reload, hints, undo, harvesting and PNG download.

素材来源见 [ASSETS.md](ASSETS.md)。See [asset notes](ASSETS.md) for provenance and scope.

喜欢哪一天的布局？欢迎在 [Issues](https://github.com/MiraPhase/formfall-garden/issues) 留下那天的日期。遇到难题也可以附上最后一步前的棋面。

[MIT](LICENSE) · [Mira](https://github.com/MiraPhase)
