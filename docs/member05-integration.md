# 05 商学院 · Survive the Professor

商学院对应游戏第 3 章。本分支提供问答模块、纸艺素材、共享评分服务和独立验收页。正式入口由 07 维护。游戏故事及课堂对白均属虚构，毕业展示仅作娱乐，不代表港大或任何教师的认可，也不颁发官方证书。

## 草稿范围

当前公开分支可直接运行评分测试和后端。以下完整试玩步骤需要先补齐 02、03 的共享依赖与教授的四张表情图。等待角色及肖像使用许可确认，当前草稿请勿合并。

- 共享版本见 [03 的 9a19bb7](https://github.com/bbzreliaz-gif/bbzreliaz-gif.github.io/tree/9a19bb7dbf5e53213e5cc42db1a0e818ab8c28e7/game)。完整测试用到了 game/src/member02/、game/styles/member02.css、member03.css 和 game/assets/images/ 下的人物、服饰、道具、校园绿植及 prologue-atlas.png。
- 05 待补文件位于 game/assets/images/，文件名为 bs-li-neutral.webp、bs-li-confused.webp、bs-li-pleased.webp、bs-li-surprised.webp。
- 仅核对计分时，在仓库根目录运行 `node --test tests/grading.test.mjs` 即可，无需素材或密钥。

## 在本机试玩

在仓库根目录使用 Node.js 20 或更高版本，运行 `node server/member05.mjs`。默认模式无需安装依赖或填写密钥。

- [商学院](http://127.0.0.1:8050/) 使用预设帽衫造型，点教授进入三题问答。尝试固定选项和 D 自由输入，点 View results 看结算，点 Return to book 后再点 Turn to graduation。
- [换装联测](http://127.0.0.1:8050/outfit-check.html) 从换装和学生证直接进入商学院。此页跳过图书馆，毕业入口也仅作演示。正式读档、04 到 05 的衔接和 06 的毕业模块由 07 集成后再验证。
- [评分模式](http://127.0.0.1:8050/api/professor) 返回当前服务使用的评分方式。静态 GitHub Pages 无法启动 Node 服务，线上 AI 需要另行部署。服务不可用时仍可按离线规则评分。
- 运行 `node --test tests/grading.test.mjs` 核对九个固定答案、D 照填、自由输入和模型输出校验。启动服务后可选运行 `python tests/outfit.py`，需要 Playwright 和 Chromium。截图仅保存到本地。

Windows 可选运行 `start-qwen.cmd`。macOS 或 Linux 可运行 `node local/setup.mjs && LOCAL_QWEN=1 node server/member05.mjs`。这两种方式首次启动会安装推理依赖并下载约 469 MiB 的模型。也可仅在服务端配置 `DASHSCOPE_API_KEY` 或 `HF_TOKEN` 后启动云端模式，届时自由回答可能发送给模型供应商。不要在回答中输入个人信息，也不要提交密钥、权重或本地依赖。

## 合并说明

本分支基于小组 main 的 b182e08。完整本地试玩所需的 02、03 共享文件与 03 分支 9a19bb7 中对应路径逐字节一致，保留现有文件名和大小写。若正式分支已包含共享依赖，请保留组内最新版本。合并 CREDITS.md 时追加 05 的署名，保留各组原有记录。根目录 package.json 仅声明 ES 模块，已有配置时保留原配置并确保题库可被 Node 导入。

## 01 与 07 接入

合并 game/src/member05、game/assets/levels/business.js 与 grading.js、game/assets/images/bs-* 与 prologue-atlas.png、game/styles/member05.css、game/assets/fonts/ 和 server/。本地模型部署还需 local/、start-qwen.cmd 并保留 .gitignore 的排除项。保留主仓库的入口、package.json、02 代码及素材。需要 Node 按 ES 模块读取题库（随包 package.json 已声明）。加载 02 的 member02.css 或此包截取的 character.css，以及 member05.css。外层绘本和镜头由 01 控制。预览页用独立 WebP、SVG 和 CSS 构建折页场景。bs-hall 为外立面，bs-interior 为室内墙窗，bs-sun、bs-cloud 为纸支架装饰，prologue-atlas 为书，bs-desk、bs-student*、bs-screen、prop_textbook.png、bs-lectern 与 ch01_campus_greenery.png、bs-li-* 各为独立层。外部使用 bschool_screen 展示主题，bschool_classmate 展示对话，bschool_textbook 展示提示，bschool_professor 触发进入，文案见 hotspots。李教授的纸板形象由用户提供的照片改编，游戏对话均为虚构。发布前请确认肖像及角色使用许可。

```js
import {BusinessSchool, hotspots} from './src/member05/index.js'
const chapter = BusinessSchool(container, {snapshot, complete, api:'/api/professor'})
// 地图打开及关闭时调用 chapter.setPaused(true) 和 chapter.setPaused(false)
// 退出时调用 chapter.destroy()
```

container 为独占容器，建议全屏居中。默认直接进题。preview:true 才显示模拟绘本并允许重玩。结算页点 Return to book 时调用一次 complete，主控收到后可立即卸载本章。只读回看通过 snapshot.businessSchool.completed 判断。07 负责合并 statsDelta、0–100 封顶、奖励去重与毕业解锁。等待网络不计入游戏时间，暂停时界面不可操作，网络仍有 12.5 秒超时。

## 翻页与交接

- 在完整游戏中由 01 控制绘本时，07 应在镜头进入后挂载默认模式。默认模式直接进入课堂，不重播展开。
- 若复用本包的绘本预览，传 preview:true 和 externalTurn:true 关闭自动展开。在宿主翻页开始前先调用 chapter.setPageProgress(0)，同一动画帧内随翻页从 0 推进到 1，折起时用 chapter.setPageProgress(1-t,true)。到达 1 保持挂载，禁止再触发入场。外部回调 complete 后由 07 负责真正的毕业解锁，预览内的毕业页仅用于演示。
- 自带预览使用单个 requestAnimationFrame 时钟，时长 2.15 秒。支持减少动态效果。回到绘本时不重播开书。手机增加三个快捷入口。

## 计分和交接

### 固定题与照填答案

固定题唯一计分来源为 game/assets/levels/business.js。tests/original.json 从组内《05_Business_School(2).docx》逐行提取，用于独立核对。

|题目|A|B|C|
|---|---|---|---|
|Q1|学术+15，可疑-5|妄想+5，可疑+10|社交+5，妄想+10，可疑+15|
|Q2|学术+15|社交+10|妄想+15，可疑+10|
|Q3|学术+10|妄想+15|社交+15|

D 中填写当前题的选项字母或原文（可附选项字母）时，忽略大小写、空格和标点，直接按同一固定选项计分。结算表用 D = A 等字样标明。第一题 C 按原文保留全部三项。照填不请求模型，断网时同样生效。

### 原创自由回答

由模型判定含义，game/assets/levels/grading.js 映射为分值。每个切题档改变两项，答非所问仅增加可疑值。恢复学术属性，零变化不再单独显示。同义改写可能进入相近档，与逐字照填的规则不同。

|模型分类|第一题|第二题|第三题|
|---|---|---|---|
|类似 A 的原创回答|学术+15，可疑-5|学术+10，可疑-5|学术+10，可疑-5|
|类似 B 的原创回答|妄想+5，可疑+10|社交+10，妄想+5|妄想+15，可疑+5|
|类似 C 的原创回答|社交+5，妄想+10|妄想+15，可疑+10|社交+15，学术+5|
|其他合理回答|学术+10，可疑-5|学术+10，可疑-5|学术+10，可疑-5|
|社交或互助创意|社交+10，妄想+5|社交+10，学术+5|社交+10，学术+5|
|无关回答|可疑+10|可疑+10|可疑+10|

### 交接顺序

1. 第三题教授点评后按 View results，在第 03 章显示唯一一次 Lecture Survived!，查看三题明细、合计、课堂笔记与印章。
2. 按 Return to book 提交一次 complete(result)。即使主程序收到结果后立即卸载模块，玩家也已读完结算。07 在此处合并分数、登记奖励、解锁第 04 章，并通过 moduleDone(3) 回到绘本。
3. 在绘本点击 Turn to graduation，才请求进入第 04 章。正式版保留 07 的章节路由和 01 的翻页，翻页结束后挂载 06。若使用本包绘本，将 preview 设为 true，传入 mapChapterSelected 回调，按钮会调用一次 mapChapterSelected(4)。该回调需要交给 07 处理，不能再计分。独立试玩未接回调时展示 02 毕业服与毕业礼堂入口预览，不发证书或判定身份。
4. 模块只提交 statsDelta、一次笔记与印章以及 moduleData.businessSchool。grades 记录每题 choice、source、change，照填时另有 matched。只读回看和重复点击不重复结算。

## 题库及服务

- A–C 按钮直接使用 game/assets/levels/business.js。D 支持 1 到 500 个字符。GET /api/professor 返回评分模式。POST /api/professor 接收 JSON，包含整数 questionId（1 到 3）和字符串 answer，题目与参考选项只从服务器取。响应包括 code、category、points、feedback、expression 和 source。前端重新核对 code 并计算本题的属性变化。moduleData.businessSchool.grades 记录每题来源及分值变化。
- 本地模式用受限解码从六档中选一档。关键词先验帮助小模型判断，返回预设点评。原选项原文与明显的无意义输入可由参考答案规则直接判断。小模型、关键词和云模型都可能误判。云端模式可返回针对回答的个性化点评。服务器每分钟最多 20 次、每天默认 100 次，DAILY_LIMIT 上限 500，重启清零。云端请求 11 秒超时。本地一次推理一个回答。忙碌、网络错误、超时、无效结果或点击 Use offline scoring 时转入离线评分，标记 Offline rules。
- /api/graduation 是单独的预留接口，仍使用 OPENAI_API_KEY。D 评分不使用该密钥。游戏未接入其他组的毕业或主控实装。

## 换装联测

在项目根目录用 Node.js 20+ 运行 `node server/member05.mjs`，访问 http://127.0.0.1:8050/outfit-check.html 。无密钥时 D 走离线规则。如需千问，使用 上面的方式启动服务后访问相同路径。

本页复用 03 预览调用的 02 换装模块、学生证与更新后的 02 人物图层，直接将确认的造型交给 05。它省略地图及图书馆，方便检查造型，不解锁正式存档。换装后点击 Ready for University，再点击 Enter Business School。点击 Change look 可以重选。当前标签页只在 sessionStorage 缓存三个造型 ID，刷新能恢复造型。此缓存不作为正式存档。

### 07 正式接入

1. 02 换装页的 onCommitState(next) 把确认后的 next.outfit 交给 07。若是统一 complete(result) 格式，读取 result.moduleData.outfit。存档要保留 clothing、accessory、essential 三个值，包括明确取消的 null。合并奖励与数值时遵循 07 的一次性结算逻辑。
2. 04 完成时按字段合并 library、stats、inventory 和进度，保留已有 outfit。背包里有课本不能推断玩家换掉了原来的电脑或咖啡。换装初始值、刷新读档及回看都从同一份游戏状态读取。
3. 进入 05 时向 BusinessSchool 传完整只读快照。正式游戏不要启用 previewItems，不要把 member05-preview.html 的演示人物当成正式数据源。06 的毕业服只是临时造型。

以下为宿主接入示意，状态名和保存方法按 07 的实际实现替换。正式流程无需把本包的换装测试页并入主路由。

```js
// 在 07 合并换装结果时，只在确有新 outfit 时更新。保留明确清空的 null。
const picked = result.moduleData?.outfit
if (picked) state.outfit = structuredClone(picked)

// 回到主游戏时应将 state 连同 outfit 存档。进入 05 前先完成读档。
const snapshot = structuredClone(state)
const chapter = BusinessSchool(container, {snapshot, complete})
```

| 字段 | 当前 02 输出 | 05 同时识别的接口长名 |
| --- | --- | --- |
| clothing | hoodie、shirt、suit | casual_shirt、business_suit |
| accessory | glasses、cap、headphones | round_glasses、baseball_cap |
| essential | coffee、laptop、backpack、textbook | marketing_textbook |

05 使用穿搭对应的表情图层。眼镜、帽子和耳机随人物移动。咖啡和电脑放在课桌上，背包留在背部，教材与提示课本复用。没有选教材时也保留可点的剧情课本。

### 已验证的范围

在换装界面点击服饰、配饰和物品，确认学生证，再检查商学院绘本和教室中的实际图片及表情切换。覆盖衬衫＋眼镜＋电脑、西装＋棒球帽＋咖啡、帽衫＋耳机＋背包、衬衫＋教材、西装且未选配饰和物品。前两组也测试过在商学院刷新。完整的 04 与 07 主游戏读写存档仍需由总控接入后复测。

已安装 Python Playwright 且 /usr/bin/chromium 可用时，在项目根目录运行 `python tests/outfit.py` 可重复这些检查。

桌面 1280×800 和手机 390×844 均已验证三题、结算、返回绘本及毕业预览。使用第一题 C、第二题 D 照填 A、第三题 D 提出共享二手图书平台，离线合计为学术 +20、社交 +15、妄想 +10、可疑 +15。
