# Member 01 · 外部立体绘本与统一界面 — 接入说明

> 依据 `00_READ_FIRST.md`、`00A_Module_Interface_v0.4.md`、`member-01-external-book(1).docx` 与群内最新统一标准。
> 01 只负责外部呈现与动画，不开发内部小游戏、不制作地图、不提交任何状态数据。

---

## 1. 怎么跑起来

无需构建工具，纯 HTML + 原生 CSS 3D + ES Module，全部相对路径。

```bash
cd game
python3 -m http.server 8123
# 浏览器打开
#   http://127.0.0.1:8123/member01-preview.html   完整流程试玩
#   http://127.0.0.1:8123/member01-framework.html 两个占位跨页共享框架（发给全组）
```

`member01-preview.html` 是**独立试玩页**（模拟 07 公共层），串联封面 → 序章 → 换装 → 地图 → 图书馆/商学院/毕业 → 报告跨页的完整流程。真实运行时由 07 挂载 `createPopUpBook`，本页与 `member01-preview.css`、`src/member01/preview.js`、`docs/preview/` 可以整份删除，不影响交付。

`member01-framework.html` 是**发给全组的两个占位跨页共享框架**（对应验收项「先交付两个可翻页的占位跨页给全组」），不依赖任何剧情或最终素材，见第 9 节。

```js
import { createPopUpBook, SCENE_MANIFEST, resolveHotspot } from './src/member01/index.js';

const book = createPopUpBook(document.querySelector('#game'), {
  state,                       // 07 给的只读快照：progress / outfit / inventory
  startChapter: 0,             // 可选
  activeHotspotsFor: (scene, chapter, state) => [],  // 可选，精确控制发光提示
  handlers: {                  // 推荐接法 A
    objectClicked(objectId) {},
    pageTurnDone(chapter) {},
    toolbarAction(action) {},  // 'sound' | 'map' | 'backpack' | 'turn-prev' | 'turn-next'
    bookOpened() {}
  }
});

// 07 → 01 的三个标准事件
book.handle('enterModule', chapter);
book.handle('moduleDone', chapter);
book.handle('requestPageTurn', toChapter);
```

**接法 B（不持有 controller 引用）**：监听 `window` 上的 `member01:<事件名>`（01 发出的所有事件都会广播），发送 `window.dispatchEvent(new CustomEvent('member07:<事件名>', { detail }))`。入站支持 `enterModule`、`moduleDone`、`requestPageTurn`、`setState`、`setActiveHotspots`、`setMapOpen`。

---

## 2. 交付清单

| 文件 | 作用 |
| --- | --- |
| `styles/member01.css` | 书本几何、封面、统一界面、纸艺物件、发光/待机/点击反馈、折叠翻页样式（交付核心） |
| `src/member01/book.js` | `createPopUpBook` 控制器：封面开书、镜头、转场编排、`handle()` 统一入口 |
| `src/member01/scene-manifest.js` | 场景登记表（六个跨页、全部物件字段、ID 与别名解析） |
| `src/member01/spread.js` | 按登记表渲染跨页、复用 02 的奶龙、发光提示、点击反馈 |
| `src/member01/turn.js` | 双向折叠翻页（2150ms），素材与书页共用同一组投影帧 |
| `src/member01/events.js` | 事件桥 `createEventBridge` / `EVENTS` / `DOM_EVENT_PREFIX` |
| `src/member01/toolbar.js` | 统一标题、工具栏、故事文字、翻页进度、Backpack 弹窗 |
| `src/member01/audio.js` | 轻量反馈音（WebAudio 合成，无音频文件依赖；01 只提供开关状态） |
| `src/member01/index.js` | 公共导出 barrel |
| `game/member01-preview.html` + `styles/member01-preview.css` + `src/member01/preview.js` | 独立试玩页（模拟 07），用于验收与联调 |
| `game/member01-framework.html` + `src/member01/framework-demo.js` | 两个占位跨页的共享框架演示（发给全组） |
| `docs/preview/*.png` | 实际试玩效果截图（`01`–`07` 完整流程，`08`–`09` 共享框架） |
| `assets/images/*`、`styles/member02.css`、`src/member02/*` | 从 02/03 参考项目原样复制的共用素材与组件，未修改 |
| `game/assets/CREDITS.md` | 素材署名 |

---

## 3. 视觉与技术决策

- **CSS 3D，不用 Three.js，不需要构建工具**（对应 v0.4 第 7 节「待确认」）。`.volume01` 为保留 3D 的书本体，`transform: rotateX(5deg + pitch) rotateY(yaw)` 实现固定正面略俯视镜头；拖拽只允许 ±10°/±5° 的小角度查看，不改变构图。
- **色板**：米色纸张 `#F7EEDC` / `#F0E2C5`、墨绿标题 `#234B3D`、砖红 `#963F35`、暖金 `#D6A94F`；深蓝 `#233C4C` 仅用于封面与模块内深色组件，与群内标准一致。
- **立体纸艺质感**：`.block01` 堆叠纸边、`.spine01` 中央装订、`.ribbon01` 砖红书签、`.crease01` 书脊折痕；每个 `.prop01` 带折痕 tab、接触阴影、纸张厚度与静态旋转。坐标按**所在书页**归一化，保证场景留白与物件比例稳定。
- **统一奶龙**：`spread.js` 直接调用 02 的 `createCharacterView(body, { assetBasePath, expression, outfit })`，表情与服饰完全来自 02 素材；`book.handle('setState')` / `book.updateHero()` 可在不重建书本的前提下更新造型。
- **待机动画 / 点击反馈 / 发光提示**：非交互物件用 `idle01` 轻微摆动（按 `delay` 错相位）；交互物件 `is-active01` 时启动 `glow01` + `shine01` 暖金发光与浮动星标，其余保持静态且不响应点击；点击用 `feedback()` 做纸片按下回弹（不是淡入淡出）。
- **减弱动画**：`prefers-reduced-motion: reduce` 下跳过开书、立起与折叠投影，直接切静态终态；打字机退化为整句显示。触屏由 pointer 事件统一处理。

---

## 4. 事件契约（v0.4 第 4 节）

| 事件 | 方向 | 说明 |
| --- | --- | --- |
| `objectClicked(objectId)` | 01 → 07 | 玩家点击绘本物件；07 查 `resolveHotspot(objectId)` 决定打开哪个模块或触发轻量互动 |
| `pageTurnDone(chapter)` | 01 → 07 | 翻页结束、交互恢复；**在此之前 07 不应接受新的 `objectClicked`** |
| `enterModule(chapter)` | 07 → 01 | 镜头推进（`.is-module01`：书体放大 1.19、书边隐藏、工具栏/阅读栏淡出、翻页按钮禁用） |
| `moduleDone(chapter)` | 07 → 01 | 结算完成，镜头拉远回到绘本 |
| `requestPageTurn(toChapter)` | 07 → 01 | 执行折叠翻页；转场期间 `root.inert = true`，点击全部禁用 |
| `toolbarAction(action)` | 01 → 07 | `sound` / `map` / `backpack` / `turn-prev` / `turn-next`；01 只发事件，不处理数据 |
| `bookOpened()` | 01 → 07 | 封面展开与纸艺结构立起完成 |

补充的 `setState` / `setActiveHotspots` / `setMapOpen` 属于 01 的便利入口，不改变上面的契约；`mapChapterSelected`、`mapOpened`、`mapClosed`、`setPaused`、`resetAll` 归 06/07，01 不发出也不消费。

**状态**：01 只读 `progress`、`outfit`、`inventory` 的快照，不写、不结算、不判断可疑值。试玩页里的 `complete()` 只是模拟 07 的合并逻辑，可疑指数仅封顶 0–100、**中途章节不做暴露判定**（已修复提前暴露身份的问题）。

---

## 5. 场景登记表

`scene-manifest.js` 中每个物件登记：`id`、`asset`/`shape`、`page`(`left`/`right`)、`position`(left/bottom，0–1，相对所在书页)、`scale`、`rotation`、`foldAxis`(`bottom-edge`/`spine-edge`)、`foldAngleDeg`、`delay`、`event`、`interactive`、`tooltip`、`placeholder`、`alias`。

| 章 | 跨页 | 素材来源 | 状态 |
| --- | --- | --- | --- |
| 0 | 序章 · A Very Questionable Idea | 03 的 `prologue-*.png` | 最终素材 |
| 1 | 校园入口 · Fake It Till You Make It | 02 的 `ch01_*.png` / `prop_*.png` | 最终素材 |
| 2 | 图书馆 · Don't Fall Asleep! | 04 未到位，部分复用 `ch01_desk.png`、`prop_*.png` | 卡纸几何占位 |
| 3 | 商学院 · Survive the Professor | 05 未到位，部分复用 `prop_laptop.png` | 卡纸几何占位 |
| 4 | 毕业 · One Dragon. Zero Student ID. | 06 未到位，复用 `ch01_clock_tower.png`、`acc_mortarboard.png` | 卡纸几何占位 |
| 5 | 最终报告 · Diploma, Probably | 06 未到位，复用钟楼 | 卡纸几何占位 |

五个外部跨页（章 0–4）+ 06 的报告跨页共六个；序章与校园入口已用 03/02 的最终素材跑通折叠翻页。另按「先交付两个可翻页的占位跨页给全组」单独提供纯占位共享框架，见第 9 节。

**点击物件 ID（v0.4 第 5 节一致）**

| 章 | ID | 触发 |
| --- | --- | --- |
| 0 | `prologue_book` → `prologue_signpost` | 捡书对话，再点路牌翻页（交 03 逻辑） |
| 1 | `dressing_rack`（另有 `entrance_mirror`、`entrance_backpack` 轻量互动） | 进入 02 换装 |
| 2 | `library_textbook` | 进入 04 的 15 秒游戏 |
| 3 | `bschool_professor` | 进入 05 的三题问答 |
| 4 | `grad_cap` → `grad_stage` → `grad_certificate` | 书页内轻量互动，结束后翻到报告跨页 |

02 的 `CH01_SCENE_MANIFEST` 使用 `ch01_*` 前缀，登记表用 `alias` 保留映射（`dressing_rack` ↔ `ch01_clothing_rack` 等），`resolveHotspot()` 与 `getHotspotIds(chapter)` 供 07 建查表，两种命名都能命中。

**素材替换**：04/05/06 交付后，把对应物件从 `shape: '…', placeholder: true` 改成 `asset: 'xxx.png'` 并删掉 `placeholder` 即可；`ASSET_BASE_PATH = './assets/images'` 是唯一素材根路径。物件父级始终是所在页的 `.props01` 层，替换素材不需要改动画代码。

---

## 6. 折叠翻页与镜头

- 时长 **2150ms**，落在规范的 1.8–2.4s 内；`turnPage()` 用与 03 已验收版本一致的 2D 矩阵投影，不做真实纸张物理模拟。
- 顺序：禁止交互 → 当前纸艺结构绕底部折痕倒下 → 书页绕书脊翻动 → 切换新场景 → 新结构按 `delay` 依次立起 → 恢复标题与交互并发 `pageTurnDone`。
- **素材随书页同步折叠/展开**：物件与 `.leaf01` 共用同一组 cos/sin 投影帧（61 帧），位移 `dx/dy` 由物件到书脊的距离决定。
- **不重复播放动画**：`.is-turning01` 期间克隆场景内所有 CSS 动画与 transition 被强制禁用；立起序列只在 `open()` / 无动画翻页时由 `raiseProps()` 播一次，结束后立即 `cancel()`，静态终态就是展开态。
- 正反双向：正向翻右页，反向 `direction: reverse` 翻左页；工具栏 `←`/`↷` 与 `requestPageTurn` 都走同一条路径。
- `enterModule` 推进镜头、`moduleDone` 拉远；`Reset View` **只**把 yaw/pitch 归零，不改章节、状态或进度。

---

## 7. 工具栏、地图与其他负责人的边界

- 左上统一刊头/标题/副标题，右上 `↺ Reset view`、`♪ Sound`、`▦ Map`、`◒ Backpack`，左下故事文字，右下提示按钮 + 圆点进度 + 翻页按钮。界面由 01 做，**数据由 07 负责**：Sound 的开关状态、Backpack 的 `inventory` 内容、Map 的打开与内容。
- 地图由 06 制作。01 只在 `setMapOpen(true)` 时让背景绘本 `.stage01` 变暗 + 模糊、书体轻微缩小；试玩页里的 `map-sheet01` 是 06 交付前的占位，用于验证 `mapChapterSelected → requestPageTurn` 的衔接。
- 内部模块界面由对应负责人制作；01 提供 `#module-layer` 挂载层与镜头效果，不干涉模块 DOM。

---

## 8. 实际试玩效果与验收结果

`docs/preview/` 为真实浏览器试玩截图（1440×900）：`01-cover`、`02-prologue`、`03-campus-entrance`、`04-dressing-module`、`05-library-placeholder`、`06-graduation-placeholder`、`07-final-report`。

已跑通的完整链路（左下 `EVENT LOG` 可实时查看，展开后逐条核对）：

```
Open the Book → bookOpened
→ objectClicked(prologue_book) → 03 的三段打字机剧情 + 表情切换
→ objectClicked(prologue_signpost) → requestPageTurn(1) → pageTurnDone(1)
→ objectClicked(dressing_rack) → enterModule(1) → 02 真实换装模块
→ 02 结算 + 虚构学生卡 → moduleDone(1)
→ toolbarAction(map) / 提示按钮 → mapOpened → mapChapterSelected(2)
→ requestPageTurn(2) → pageTurnDone(2) → 04/05/06 占位模块
→ ... → grad_cap/stage/certificate 三段页内互动 → pageTurnDone(5)
→ 报告跨页 → Read it again 回到封面
```

验收结论：无 JS 报错；封面态刊头与故事栏不遮挡按钮；发光提示只出现在当前可交互物件；翻页 2150ms 内交互禁用、结束后恢复且动画不重播；02 的服饰与表情通过 `outfit` 快照正确带到最后报告跨页；可疑值全程仅封顶 0–100，未触发提前暴露；背景变暗/模糊与地图跳转衔接正常。

**与 07 待验证**：把 `preview.js` 的 `complete()` 换成 07 的真实结算，确认 `objectClicked` 查表、`pageTurnDone` 后的解锁与 `requestPageTurn` 时序；确认 `setPaused` 对模块的暂停。
**与 06 待验证**：换成真实地图后，复核 `mapOpened`/`mapClosed` 的暂停恢复与 `mapChapterSelected` 的解锁校验。
**与 04/05/06 待确认**：占位几何的最终素材命名与尺寸；毕业三段互动是否保持页内轻量互动（不切全屏）。

---

## 9. 两个占位跨页的共享框架（发给全组）

`game/member01-framework.html` 对应验收项「先交付两个可翻页的占位跨页给全组」。它只有两个纯 CSS 卡纸占位的跨页（Fold Me Once / Fold Me Twice），**不含剧情、小游戏、地图或 02/03 的模块依赖**，组员克隆后直接打开就能验证框架，不必等最终素材。

为此 `createPopUpBook` 增加了 `options.scenes`：结构与 `scene-manifest.js` 的一项一致即可，不传时默认使用 01 的 `SCENE_MANIFEST`。

```js
import { createPopUpBook } from './src/member01/book.js';

const book = createPopUpBook(app, {
  scenes: myPlaceholderScenes,   // 可选；省略则用 SCENE_MANIFEST
  state,                          // 07 给的只读快照
  handlers: { objectClicked, pageTurnDone, toolbarAction }
});

book.handle('enterModule', chapter);
book.handle('moduleDone', chapter);
book.handle('requestPageTurn', toChapter);
// 也可完全用 DOM 事件：window 上的 'member01:*' / 'member07:*'
```

页面右上角的 `⚙ FRAMEWORK DEMO · 01 ↔ 07` 面板**默认收起**，不遮挡跨页；展开后提供：

- `requestPageTurn(1)` / `requestPageTurn(0)`：双向折叠翻页，状态栏显示 2150ms 转场期间的交互禁用。
- `enterModule` / `moduleDone`：镜头推进（书体放大、书边隐藏）与拉远。
- 点击跨页里**发光**的卡纸物件：发 `objectClicked`，演示 07 查表后回发 `requestPageTurn` 的完整路由。
- `Minimal integration code`：可直接复制的最小接入代码。
- 事件日志：逐条显示 `objectClicked`、`pageTurnDone`、`enterModule`、`moduleDone`、`requestPageTurn`，以及 `member01:pageTurnDone` 的 DOM 事件广播，用于与 07 对事件名和时序。

实测结果（`docs/preview/08-framework-spread-a.png`、`09-framework-events.png`）：开书 → 点击发光物件 → 翻到 B → 镜头推进/拉远 → 反向翻回 A 全部通过，无 JS 报错；两个跨页用同一套书本几何，翻页完成后没有入场动画重播。

**换自己的跨页**：把 `framework-demo.js` 里的 `PLACEHOLDER_SCENES` 换成自己的登记表（字段含义见 `scene-manifest.js` 顶部注释），最终素材到位后把 `shape` + `placeholder: true` 改成 `asset: 'xxx.png'` 即可，动画与事件代码不用动。
