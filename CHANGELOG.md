## 1.3.18 — 2026-12-29

- **展示层纪律**：`DISCIPLINE_TEXT` 新增第 7 条：仍须用 `todo_write` 提交完整清单（覆盖式、只增不减）；但回复正文只汇报本次变化与进行中项，已完成项不在正文重复罗列。配合“回复不重复两遍”整改（2026-12-29 用户要求）。

## 1.3.16 — 2026-12-19

- **修复客户端未注入 locale 服务导致语言不跟随**：`exports.inject` 未声明 `"locale"`，DSH 不会把 `ctx.locale` 注入客户端上下文，`getSnapshot()` 与 `subscribe()` 实际都拿不到。现补入 `"locale"` 服务声明；订阅成功后才置位 `TFB_LOCALE_WIRED`，避免初始化早期把未订阅状态误记为已完成。彻底退出 DSH 再启动后，界面应随系统语言切换。

## 1.3.15 — 2026-12-19

- **修复切回中文不生效**：DSH 的 locale 服务提供的是 `getSnapshot()`（快照字段 `active`），旧实现误用了不存在的 `get()`，导致切到其他语言后只能依赖遗留的 `__DSH_LOCALE__` / `<html lang>` 判断，切回中文时界面仍停留在上一语言。现改为优先读取 `ctx.locale.getSnapshot().active`，并让 `subscribe` 回调直接使用新快照重建 UI。已实测 `zh → en → de → zh → ja → zh → ru → zh` 往返切换正常。

## 1.3.14 — 2026-12-19

- **完整多语言适配** —— 新增中文、英文、俄文、日文、西班牙文、法文、德文、葡萄牙文 8 种语言词典，界面跟随 DSH 系统语言（`ctx.locale`）自动切换；覆盖悬浮球标题与胶囊、面板标题/空态、复制与隐藏操作、固定会话、历史归档、侧栏提示、主题菜单、重启提示等全部可见文案。补全 `locale/{zh,en,ru,ja,es,fr,de,pt}.json`，`meta.title` 与 `meta.description` 均按语言本地化。
- **过长按钮与窄宽适配** —— 主题菜单的长名称改为单行省略号，面板摘要不再挤压标题；`.tfb-panel` 增加 `box-sizing:border-box`，修复 360px / 320px 窄宽下面板因 padding 多出 30px、右侧溢出视口的问题。实测 8 语在 360px 与 320px 下均无横向滚动、无按钮越界。
- **适配最新内核** —— 更新描述与 locale 元数据中的适配版本为 DSH `0.3.0-rc.4`；`engines.dsh` 保持 `>=0.2.3-0 || >=0.3.0-0`。

## 1.3.13 — 2026-12-15

- **修复特定情况下搜索工具无法启动的硬门死锁** —— 旧硬门靠不存在的 `todo/write` 事件判断，且一旦本轮先发生其它调用，被拒绝的调用不会追加到事件流，`dispatchedThisTurn > 1` 会一直成立，后续连 `web_search` 等搜索也被拦住。改法：移除无效事件检查；为检索与天气类只读工具设白名单（`web_search`、`advanced_search`、`multi_search`、`research`、`cache_search`、`domain_search`、`platform_search`、`video_search`、`weather`）直接放行；新增每轮连续拒绝计数 `MAX_DENIALS_PER_TURN = 3`，达到上限自动放行并重置，`todo_write`、白名单工具调用与新 `turn/start` 也会清零，保留「先写 todo」纪律同时不再卡死工具链。
- **取消启动阶段的时间线自动让位** —— `yieldedToTimeline` 固定为 `false`，todo 纪律与硬门默认注册；保留执行期时间线检测与只读 `conflict-check` 路由作为防冲突诊断，时间线接管 `todo_write` 时仍放行以免死锁。
- **待办 / 进行中 / 完成图标与清单整理** —— 待办改为中性灰空心圆，进行中保留状态环，真正完成的保留 ✓；被抛弃任务使用红色圆圈斜杠归档图标，历史完成与历史抛弃分开展示；待办区最多展示 10 条实时条目，超出的归档到历史区，计数仍以当前快照去重，不让历史抬高进度。
- **复制与按钮细节** —— 清单的复制按钮改为黑白线性双矩形图标，点击把该条完整内容填入当前聊天输入框（不自动发送），无可用输入框时退回剪贴板；修复深浅主题下按钮 hover / active 的反馈，部分皮肤下待办圆环颜色与字色不再过浅。
- **适配最新 DSH 内核与发布物更新** —— `engines.dsh`、`peerDependencies`、`devDependencies` 的 DSH 范围统一为 `>=0.2.3-0 || >=0.3.0-0`，覆盖当前桌面实机 `0.3.0-rc.2` 并保留 0.2.3+ 向下兼容；同步中英 locale、完整中英 README、GitHub 描述、截图清单与 `screenshots.json`。四张宣传素材换新（GIF 演示 + 深色面板 + 展开面板 + 叠加实拍），旧七张已移除；叠加截图中的本机录屏路径已脱敏。**本插件不含截图功能或截图快捷键**，宣传图由外部录屏 / 截图工具制作。

## 1.3.12 — 2026-12-09

- **按钮 hover 在浅色主题下等于没有效果** —— 1.3.11 用的是 `rgba(255,255,255,.16)` 白色叠加：深色面板上能看见，浅色面板上白叠白几乎零变化（用户实测：「鼠标经过按钮没有明显的背景颜色变化，注意浅色和深色主题都得有」）。根因更靠前一层：1.3.11 写的是 `var(--ptx,#e6e6e6)` 这类主题变量，但 **`--ptx` / `--stA` / `--chipBg` 在运行时根本不存在**（插件里定义它们的 `varsCss` 从未被调用过），所以全部走 fallback，跟主题脱钩。
  - 改法：**用 `@media (prefers-color-scheme: light)` 分主题写死叠加色**。理由是插件自身的 `isDark()` 唯一判据就是这条媒体查询，同源必然一致；此次改动在 legacy(graphite) 与 SK 两套皮肤下都生效。深色侧 `rgba(255,255,255,.18)` 提亮 + 边框 `.48` + `inset` 内光；浅色侧 `rgba(20,24,34,.12)` 压暗 + 边框 `.42`。
  - 再加两层兜底：`background:color-mix(in srgb,currentColor 22%,transparent)`（媒体查询判错时按按钮字色也必有可见色差）；`html[data-theme='light'|'dark'] .tfb-btn:hover`（宿主用 `data-theme` 而非媒体查询时命中）。
- **侧栏按钮过渡动画失效** —— `.tfb-side-btn` 的 `transition` 原本写的是 `filter`，1.3.11 改的是 `background`，属性对不上所以「颜色跳变、没有过渡」。改为 `transition:background-color .13s ease,border-color .13s ease,transform .09s ease`。
- **侧栏按钮 hover 补浅色分支** —— 原来只有 `color-mix(var(--sb-fg) 22%)` 一条路径，`tfb-side-light` 类没挂上时会落回深色口径。补 `.tfb-side.tfb-side-light .tfb-side-btn:hover{background:rgba(20,24,34,.13)}` 与媒体查询兜底 `.14 / .26`。
- **星标链接与「保持展开」选中态同步补背景** —— `a.tfb-btn.tfb-star-link:hover` 原只改字色，补 `background:rgba(255,255,255,.18)`；`.tfb-btn.tfb-on` 深色 `rgba(255,210,122,.10)` / 浅色 `rgba(255,210,122,.24)`，字色深色 `#ffd27a` / 浅色 `#8a5a00`。
- **待办状态图标重设计（同心圆问题）** —— pending 项原来用字符 `"○"` 再加一圈 1px dashed 外框，形成「双环套」，且字符字形基线不在几何中心，看起来偏心、发脏。改为 **pending 不输出任何字符，由 CSS `radial-gradient(circle at 50% 50%, currentColor 0 2.1px, transparent 2.35px)` 在几何正中画实心点**，外圈保留虚线环 → 真正的同心。同时给 `.tfb-ico` 基类补 `box-sizing:border-box;line-height:1`（此前 12px 宽 + 2px 边框实际外径 16px、`✓` 也不居中）；侧栏 13px 版本点径单独适配为 `2.3px`，点色跟随 `var(--sb-pend)` 自动随主题变。
- 两套 CSS 同步改（面板 1317 区 / 1617 区，侧栏 3069 区），`node --check` 通过、文件 UTF-8 无 BOM。
## 1.3.11 — 2026-12-09

- **热重载按钮真的能重载了**（1.3.10 只是把路由补齐，重载链路本身是断的）。1.3.10 的 `reloadOne(ctx, config, target)` 收到的是模块命名空间对象（`t.default || t`），`String(target)` 得到字面量 `[object Module]` 写进临时 `.mjs` 文件 → `import()` 必抛 SyntaxError → `LIVE.gen += 1` 永不执行 → 客户端轮询 8 秒后误报「客户端 bundle 没重建」。1.3.11 废弃临时副本方案，改为逐字照抄 dsh-skill-browser：
  - `LIVE` 挂到 `globalThis`（`globalThis.__TFB_LIVE__`），跨模块实例共享 —— 原来 `var LIVE = {gen:1}` 是模块级，热重载造出的新实例自己那份 gen 从 1 开始，旧 handler 永远读不到递增；
  - `selfReload` 用 `import(<本文件URL>?v=<ts>)` 重新导入自身模块，校验新的 `apply()` 存在，`LIVE.gen += 1`，再对新实例调一次 `fresh.apply(ctx, config, { hotReload: true })` 换掉正在服务的 handler；
  - `apply(ctx, config, opts)` 新增第三参数与 `HOT` 标记：热重载路径只重挂 11 条 webServer 路由，**不重复注册 prompt 段、不重复挂硬门**（桩测试实测此前会 effect 3→4 泄漏）；路由注册体抽成具名 `registerRoutes`。
- **胶囊改为单条覆盖式、2 秒消失**（照抄技能浏览器 showToast）：1.3.10 的队列版 `capDrain` 只 append 新元素、从不移除已显示的，连点几次就叠成一摞；`CAP_LIFE=5000` 停留 5 秒也过长。现在一个固定元素，新消息直接覆盖文本，2000ms 后淡出，永不累积。
- **热重载流程去掉中间过渡提示**：1.3.10 会在「热重载中」与「完成」之间再插两条（「宿主半已重新挂载，等待客户端 bundle 更新…」「客户端模块已重建」），连点就在屏幕上摞成一片。1.3.11 只保留开始/结束两条，带条件改为照抄的 `v.gen > d.gen`、轮询 25 次 × 200ms、成功后 700ms `location.reload()`。
- **三个按钮加 hover / active 反馈**（用户：「鼠标经过得有个显示效果吧，不知道点没点」）：`.tfb-btn:hover` 背景由 `rgba(255,255,255,.06)` 提到 `.16` 并加边框高亮，新增 `:active{transform:scale(.94)}` 按下反馈、`:focus-visible` 键盘焦点环、`transition` 过渡；侧边栏 `.tfb-side-btn:hover` 亮度由 `1.18` 提至 `1.35`，新增 `:active` 缩放与焦点环。两套主题 CSS 同步。

## 1.3.10 — 2026-12-09

- 修复「热重载 / 退出并重启 / 更新版本」三个按钮失灵。三处根因，逐一补：
  - **宿主缺路由**：`lib/client.js` 一直在 POST `/reload`、轮询 `/rev`、POST `/restart-app`，但 `lib/index.js` 从未注册这些路径 → 一律 404 → 点了零反应。1.3.10 补齐 7 条路由：`/reload`、`/rev`、`/restart-info`、`/restart-app`、`/restart-log`、`/plugin-update`、`/plugin-update-apply`、`/plugin-update-log`（共 11 条，与 `/health`、`/client-alive`、`/skins-extra` 并列）。
  - **更新按钮问错了宿主**：`dshUpdClick()` 里 `var base = "/dsh-skill-browser"` 写死成另一个插件，等于拿本插件包名去问技能浏览器的宿主半。改为 `/dsh-todo-float-ball`，并把 `?pkg=` 查询串改为 JSON body。
  - **提示就地展开**：三条流程的反馈全塞在按钮旁边的一个 `<span>` 里（`__updMsgEl` + `insertBefore(btn.nextSibling)`），正是「小字在按钮上弹出」。改为 document 级胶囊弹层（fixed 右下角、共享队列、最多同时 3 条、自动淡出、`--dsw-alias-*` 令牌配色、暗/亮主题自适应、320px 窄宽不折行），与技能浏览器同一套交互。
- 热重载实现改为「同目录临时副本再 import」：旧实现用 `import(import.meta.url + "?v=时间戳")`，URL 一变文件里所有相对 import 与 `import.meta.url` 定位都会漂移；临时副本落在原目录内、写完立刻删除（避免被 ESM 缓存成永久模块）。客户端改用 `/reload` 回包里的 `gen` 作基线轮询 `/rev`，不再依赖可能为 `undefined` 的 `d.gen`。
- 重启流程：确认框 → POST `/restart-app`（回包带 `stage2` 通道）→ 胶囊提示「窗口即将关闭」与失败兜底「请手动彻底退出 DSH 客户端再启动」。
- 自更新宿主侧移植自同作者 dsh-skill-browser：npmmirror 优先、npmjs 兜底、10 分钟缓存、拒绝 `link:`/`file:` 本地链接安装（不覆盖工作副本）、装前备份 `profile/package.json`、pnpm 失败降级 `npm install`、永不自我重启只回 `needRestart`。
- 挂载方式：profile `package.json` 的 `dependencies` 与 `dsh.profile.bundles` 同时登记（bundles-only），不往 `cordis.patch.yml` 另插重复 id。

## 1.3.9 — 2026-12-05

- 修复「重启」按钮：点按后客户端**无黑窗弹出**、退出后**自动重新拉起**（原为弹黑窗且退出后不自动开，需手动启动）。
  - 黑窗：宿主派生重启脚本改用经典三参 `[WMIClass].Create(inner, $null, startup)` + `ShowWindow=0`，不再闪控制台窗口（原用 CIM `ProcessStartupInformation` 有隐式转换问题，已弃用）。
  - 不自动拉起：拉起命令在「无附加参数」时不再生成 `-ArgumentList @()`（PowerShell 对空数组参数校验报错导致启动失败），改为仅在有参数时才拼该子句。
- 文档与市场配图：新增「一键重启」效果动图 `docs/images/restart-demo.gif`，置于 `screenshots.json` 首位、README 效果图区首图。

## 1.0.1 — 2026-11-26

- perf: 悬浮球可见性安全网轮询（2s）回调开头加 document.hidden 门控；窗口不可见时直接返回，不再每 2 秒跑一遍 applyBallVisibility / syncFromSessions / 主题与皮肤同步。理由 = 该定时器为永久常驻 safety net（旧 20 分钟上限被故意移除），后台时全是空转。
## 1.3.8
- 文档与市场配图更新（无代码逻辑变更，纯发布一致性）：
  - 新增右侧边栏「待办」形态真实效果图 `docs/images/sidebar-todo.png` 并置于 `screenshots.json` 首位、README 效果图区首图，突出「双形态、不遮挡对话」卖点；
  - `package.json` description 重写为双形态卖点口径（悬浮球 ⇄ 官方右侧边栏页签，同一套功能随时互切，侧边栏展开不遮挡对话，跟随系统深浅主题），补「适配内核 0.2.3+，Desktop + Web 双端可用」。

## 1.3.7
- 修复侧边栏「已完成 · N / 已抛弃 · N」折叠行文字太模糊：
  - 字号 9px→13px（`.tfb-side .tfb-histoggle`），空态/固定名 9px→12.5px；
  - 颜色提为 `--sb-fg` 主前景 + `opacity:1` + `font-weight:600`（原 `--sb-fg2` + `.92` 压暗）；
  - `.tfb-sect/.tfb-hist-h/.tfb-more` 同步提为主前景不透明加粗。

## 1.3.6
- 深色模式下侧边栏背景与主对话统一：`--sb-bgA/--sb-bgB` 改为 `transparent`，容器 `.tfb-side` 去底色与边框，让宿主面板底色自然透出，与主对话一致（原先自带 `rgba(23,23,25,.97)` 深灰，与主对话有色差）。
- 修复侧边栏底部（固定会话 `tfb-pinsec`）与空态文字看不清：`.tfb-pinsec`/`.tfb-pinsec *` 提升为 `--sb-fg` 主前景、`opacity:1`；`.tfb-empty` 提为 `--sb-fg2`、`opacity:1`（原被 `.9` 透明度压暗导致对比度不足）。

## 1.3.5
- 气泡提示改为**跟随浅色/深色两套主题**：用 `detectSystemDark()`（`prefers-color-scheme` + 宿主 `data-theme`/`class` 提示）判定——
  - 深色主题：不透明深底 `#1b2029` + 白字 + 边框 `#3a4353`；
  - 浅色主题：不透明白底 `#ffffff` + 深字 `#1b2029` + 边框 `#c8cfda`。
- 内联绘制与 CSS 规则同步；CSS 追加 `@media (prefers-color-scheme: light)` 覆盖，两套主题下均实色不发虚、字色对比清晰。

## 1.3.4
- 气泡提示彻底改为**完全不透明深色底 `#1b2029` + 纯白加粗 13px 字**：移除所有 alpha 透明度（原 `rgba(...,.96/.97)`）、移除 backdrop 模糊，`showSidebarHint()` 内联绘制与 CSS 规则一并统一。浅色/深色主题下均不发虚、清晰可读（用户明确"不建议透明"）。
- 气泡尺寸略放大：max-width 300px、内边距 9/14px、圆角 10px。

## 1.3.3
- 气泡提示（`.tfb-hint` / `.tfb-hint.tfb-float`）改为不透明深底 `#1f2430` + 纯白加粗 12px 字 + 更强边框与投影，浅色/深色主题下都清晰可读（原先取 `--ptx/--pbgA` 令牌，浅色主题下对比度不足）。
- 侧边栏整体字号放大一号：容器正文 12.5→13.5px、列表文本 12.5→13.5px、标题 13→14px、计数/序号 11.5→12.5px。
- 左键点胶囊的气泡提醒改为以「侧边栏真实存在」(`paneReallyVisible()`) 为准，不再依赖 mode 标志——任何情况下侧边栏在屏时点胶囊都只弹气泡提醒、不展开。

## 1.3.2
- 修复「胶囊（悬浮球/胶囊）完全展不开」根本问题：`forceFoldPopover()` 合住面板时写了内联 `display:none`，而 `show()` 展开时从不清除该内联值。内联 `display:none` 优先级高于 `.tfb-panel.tfb-open{display:block}`，导致第一次合住后面板被永久钉死。
  - `forceFoldPopover()` 不再写内联 `display:none`（改由 CSS `.tfb-panel{display:none}` + 移除 `tfb-open` 类负责收起）。
  - `show()` 展开前显式 `ui.panel.style.display = ""` 清除任何历史内联 display。
- 移除上一版临时诊断埋点 `window.__tfbDiag`。

# Changelog

## 1.3.1
- 修 1.3.0 回归「胶囊完全展不开」：show() 守卫与 renderSidebar 不变量原本只看 sbMounted / displayMode 这两个可能卡死的标志位，现改为 paneReallyVisible()（真实检测侧边栏 DOM 节点是否已挂载且有尺寸）。侧边栏不在时胶囊正常展开，只有在侧边栏真的显示时才拦/合。
## 1.3.0
- 单一收口 forceFoldPopover()：强制清 expanded + 去 .tfb-open + 内联 display:none + 校验，绕过「已隐藏/残留类」的软判断；openSidebarPane、sidebarMount 两处、renderSidebar 每次重绘、show() 守卫全部改走它。
- show() 守卫改为「sbMounted 就拒绝并强制合住」，不再只看 displayMode，杜绝任何路径在侧边栏挂着时展开面板。
- renderSidebar 每次重绘加硬不变量：只要 pane 挂载且面板仍开着，立刻 forceFold —— 保证侧边栏显示期间胶囊面板绝不同屏。

## 1.2.9
- 真根因修复：endDrag 里左键「通用 toggle 展开」跑在「侧边栏是否占用界面」判断之前，导致侧边栏开着时左键先展开面板（两套列表同屏、也就不需要气泡），随后判断再把面板关掉。调换顺序：侧边栏占用界面时左键只提示、绝不展开。
- 气泡显示时同时内联刷写样式并置 opacity:1，保证一定可见；1.8s 后内联 opacity:0 隐藏并移除节点。

## 1.2.7
- 气泡改挂到 <body> 顶层并全部内联样式，彻底不受 shadow root / overflow / 宿主 skin 影响，必显；
- 去掉「只提示一次」的门（hint-seen），每次尝试展开都提示，1.8s 后自动移除节点，不长驻。

## 1.2.6
- 修气泡「一直显示不关闭」：定时器真正清掉内联 opacity/transform 并加 .tfb-hint-off（!important opacity:0），并加兜底样式；同时气泡只在首次出现（写 hint-seen 标记），之后不再打扰。

## 1.2.5
- 气泡提醒改为「按需创建」：侧边栏开着时左键点胶囊，若模板里的 .tfb-hint 节点不存在就即时 new 一个并定位到胶囊上方，彻底修好「气泡改了几次都不出现」。
- 侧边栏展开时胶囊只允许「合并条/隐藏」两态，任何入口都不展开面板；胶囊展开时无论走眼睛按钮还是从侧边栏列表点待办打开侧边栏，胶囊都先合住（openSidebarPane 与 sidebarMount 双双兜底 hide）。

## 1.2.4
- 侧边栏展开时胶囊面板绝不允许展开（show() 加硬门）：侧边栏占用界面时，胶囊只能是「合并条」或「隐藏」两种状态，不能展开成面板，彻底消除「待办清单 + 胶囊面板」同屏两套列表。
- 去掉面板里「进行中」任务行的左侧蓝色光条（inset box-shadow 与旋转 conic 边缘光），行背景交给斑马纹；悬浮球本体（orb 的 rim/ring 光圈）不受影响。

## 1.2.3
- 侧边栏开着时左键点胶囊：现在真的会弹出「先关掉侧边栏才能展开胶囊面板」气泡提醒（此前 showSidebarHint 在 shadow root 内取不到 hint 元素而静默失败）。
- 侧边栏眼睛按钮（显示/隐藏胶囊）改为按意图位判断，不再读像素，第一次点击就能正确显示胶囊。
- 胶囊已展开时从侧边栏打开或点待办清单：先收起胶囊面板，保证同一时刻只有一个界面（不再出现两套列表）。
- 修复侧边栏里任务状态图标（对勾 ✓ / 圆圈 ○）不显示的问题：之前被 `.tfb-side .tfb-ico{display:none}` 误隐藏，现已恢复并按状态着色。

## 1.2.2 (2026-12-04) — 侧边栏视觉精简 + 修「X 掉侧边栏胶囊不回来」

### 一句话
按用户要求精简侧边栏列表外观（去光效、去左侧图标、改斑马纹），并修掉一个真 bug：在侧边栏里用眼睛按钮隐藏胶囊后，X 掉侧边栏胶囊不回来——现在保证**任一时刻必显示一种且只显示一种**（胶囊或侧边栏）。

### 改动
- **A 去蓝色光效**：侧边栏进行中行去掉 `box-shadow:inset 2px 0 0` 左侧色条与脉动动画，行背景交给斑马纹。
- **B 去左侧图标**：`.tfb-side .tfb-ico{display:none!important}`，侧边栏列表行不再显示 ✓/○/旋转圈。
- **C 斑马纹**：奇数行 `var(--sb-row)`、偶数行透明，按位置交替，不再额外加背景块。
- **D 修 bug（必显示一种）**：`sidebarUnmount` 清 `BALL_HIDDEN_BY_PANE`、置 `BALL_FORCED=true`、写 `BALL_VIS_KEY=1`、形态落回 ball；`applyBallVisibility` 新增硬不变量 `if(!paneOwnsSurface) ballShow=true`（侧边栏没挂载时胶囊必显示）；胶囊标签显隐改跟 `ballShow`（原来跟 `bw`，隐藏后标签不恢复）；删掉会误判的 `providerGone` 兜底。

### 验证
- harness 探针新增「6b 侧边栏内隐藏胶囊 → 6c X 掉侧边栏」两步实测：6b `visKey=0/ballDisplay=none`（隐藏成功），6c `mode=ball/visKey=1/ballDisplay=auto`（胶囊回来），规则 1/2/3/4 全绿。
- `node --check` 通过；部署 SHA256 与源码一致（`67024E5E…803B00`），无 BOM。

## 1.2.1 (2026-12-04) — 四态互切按用户规则重做（实测全绿）

### 一句话
用户给出四条互切规则（胶囊↔侧边栏），1.2.0 的实现与规则不符；本版按规则逐条重做，并用离线 harness 探针把每一步的「胶囊是否显示 / 面板是否展开」实测出来，八步全绿。

### 规则（用户原话归纳）
1. 从胶囊点「显示到侧边栏」→ 跳转侧边栏，胶囊自动消失。
2. 关掉侧边栏（X）→ 胶囊自动弹回；此时侧边栏已关，胶囊面板可正常展开。
3. 从胶囊跳侧边栏后，可用侧边栏里的按钮把胶囊显示/隐藏。
4. 胶囊被显示出来时**不能展开面板**：左键点胶囊只提示「先关掉侧边栏」，右键仍可变形。

### 修复
- **胶囊一直不显示（真根因）**：`applyBallVisibility()` 用 `document.querySelector("#dsh-tfb-root")` 找球，但球在 Shadow DOM 里，永远返回 null → 整条可见性管线是死代码。改为 `ui.ball → ui.root.querySelector → document.querySelector` 三级兜底。
- **规则 3**：胶囊标签显隐去掉 `!paneOwnsSurface` 条件，侧边栏开着也能显示胶囊；pane 规则改为每次求值、不再自我解除（原版会把 `BALL_HIDDEN_BY_PANE` 复位，导致下一次 render/轮询又把球显示回来）。
- **规则 3 按钮判据**：眼睛按钮改用意图位 `!BALL_HIDDEN_BY_PANE && ballVisible()` 判断当前是否显示（原读 `ui.ball.style.display` 不可靠，首次点击总走「隐藏」分支）。
- **规则 4**：`endDrag` 左键分支在 `displayMode()==="sidebar" && sbMounted` 时只 `showSidebarHint()` 提示、不展开面板；右键走 `contextmenu` 通道不受影响。
- **规则 2**：`sidebarUnmount` 清 `BALL_HIDDEN_BY_PANE`、把存储形态落回 `ball`、`restoreCapsule()` + `applyBallVisibility()` + `render()`，胶囊自动弹回。

### 验证
- 离线 harness 探针（`_preview/harness.mjs` 的 RULES PROBE 段）八步实测：init→胶囊→侧边栏→眼睛显示/隐藏/再显示→左键点胶囊（popoverOpen 恒 false，仅提示）→关闭侧边栏（mode 落回 ball、胶囊回来），全部符合规则。
- `node --check` 通过；部署到 desktop 实装后 SHA256 与源码一致（`F72CEE83…ED6DBA`），无 BOM。


## 1.2.0 (2026-12-04) — 侧边栏形态定版收尾

### 一句话
1.1.0 把侧边栏形态立起来，1.2.0 把它**收干净**：配色彻底与悬浮球皮肤解耦（只跟系统深浅）、隐藏官方原生 todo 面板、修掉计数/归档边界两处会让人误判进度的 bug、补上两种形态互切时的四个交互漏洞。

### 修复
- **计数口径**：侧边栏页头「待办 x/y」原先 `countsOf(currentList())` 会把历史折叠 + 已抛弃归档行算进分母（出现过 `47/86` 这类偏大数字）；改为与悬浮球面板/进度环同一口径 `countsOf(snapshotList())`。已用 `git` 实证：v1.0.0 无侧边栏代码、可见计数一直是 `snapshotList`，此偏差**由 1.1.0 引入**，非历史遗留。
- **快照边界冻结（PLAN-A10）**：`setSessionTodos` 原先把「新到行的边界」冻结成上一帧的值，导致新 `todo_write` 写入的行落进历史折叠区（看上去「任务还在转」却不在进行中）。改为授权帧推进边界 `snapLen = min(norm.length, merged.length)`。
- **存档回放（PLAN-A11）**：`restorePersisted` 原先照搬 localStorage 里旧的 `snapLen`，刷新后边界仍是错的；改为仅当 `rec.planKey === planKey(norm)`（同一计划）才沿用，否则 `norm.length`，并在持久化时写入 `planKey`。
- **归档行不再旋转**：历史区与已抛弃区的 `in_progress` 行原先沿用进行中脉动动画，视觉上与「真的在跑」无法区分；现按 `__archived` 标记渲染为灰勾静态、`opacity:.62`、`animation:none`。
- **切回悬浮球后侧边栏没关**：`toBall` 由「只切模式」改为 `hide() → closeSidebarPane() → setDisplayMode("ball")`；`setDisplayMode("ball")` 追加硬兜底（宿主未提供任何关闭 API 时直接 `sidebarUnmount` 收掉 DOM），不会再留一份清单在屏幕上。
- **页签被关掉后按钮叫不回来**：`toSidebar` 由「只切模式」改为**无条件** `openSidebarPane()`，不依赖 `tabs.register` 是否已就绪。
- **侧边栏模式下点悬浮球**：原先会展开第二份同一清单；现在直接隐藏悬浮球本身（写 `BALL_VIS_KEY=0`），清单只留在侧边栏一处。

### 配色（定版）
- 侧边栏配色**只跟随系统深色/浅色**（`prefers-color-scheme` 优先，宿主 `data-theme`/`class` 兜底，并监听 `change` 实时切换），**与悬浮球皮肤彻底解耦**：无论悬浮球用哪款皮肤，侧边栏都按系统主题出「深底白字 / 浅底黑字」两套高对比调色板。
- 深色：正文与标题 `#ffffff`、已完成对勾 `#3ddc84`、进行中 `#f0b96b`、待办 `#b9bec5`、底 `rgba(23,23,25,.97)` 实色 + 1px 描边 + 8px 圆角（去渐变、去蓝光）；浅色：正文 `#000000`、已完成 `#12934a`。
- 状态色只作用于图标（勾/点），文字始终走正文前景色 —— 不再出现「一个亮一个暗」。

### 新增
- **隐藏官方原生 todo 面板**：向 `document.head` 注入 `#dsh-tfb-hide-official` 样式，隐藏 `[data-testid="todo-panel"]`（官方那条「任务 N 已完成」折叠条），避免与插件自己的清单重复；`display:none` 不影响插件读取官方面板作数据兜底。
- **两种形态**：`悬浮球`（原样保留）/ `右侧边栏`（与官方时间线同一位置）。选择记在 `dsh-todo-float-ball-mode`，重启后保持；进侧边栏形态自动隐藏悬浮球与胶囊，切回自动恢复。
- **切换入口**：球面板顶部按钮组新增「侧边栏」按钮（`data-act="toSidebar"`，排在「切换布局」之后）；侧边栏页头有「回到悬浮球」按钮（`data-act="toBall"`）。
- **注册方式**（与官方内核契约一致，不依赖任何第三方 sidebar 插件）：`inject` 增加 `slots`/`sidebarRight`/`sidebarRightTabs`；`sidebarRightTabs.register({id, kind, priority:"builtin", title, guide})` 注册页签；`slots.inject("sidebar.right.pane.tab", …)` + `slots.register({name, key})` 提供内容；打开用 `sidebarRight.openTab(kind, {})`。guide 图标自绘 SVG（吃 `{size}`、`currentColor`）。
- **功能完全一致**：侧边栏复用同一份数据层与渲染函数（`historySectionHtml` / `pinnedHtml`），点击回放走**同一个**动作分发器 `ROOT_CLICK` —— 勾选、复制、隐藏、历史折叠、清空历史、恢复已隐藏、固定多会话、检查更新全部与悬浮球面板等价，不存在两套逻辑。
- **安全网**：`sbMounted` 卸载钩子 —— 页签被关掉/布局切换/热重载时自动把悬浮球放回来，绝不会「两个入口都消失」。

### 实现要点
- 页签**不重写业务逻辑**：React 组件只建一个独立 shadow root 当容器，内部由现有命令式渲染器绘制；样式复用同一份 `cssText()` + 追加侧边栏覆盖，130 款皮肤在侧边栏里同样生效且不污染宿主。
- 单一渲染入口：`render()` 末尾统一驱动 `renderSidebar(false)`，两处数字不可能分叉；`document.hidden` 时跳过重绘（沿用 1.0.1 性能门控）。
- 窄宽度适配：标题行 `flex-wrap:nowrap` + 文本省略、按钮固定 22×22，320px 宽不折行不横滚。
- 已知降级：侧边栏内不提供「重命名固定会话」（该编辑器为球面板专有）；客户端拿不到 React 时拒绝切侧边栏并回退悬浮球。
## 1.1.0 (2026-12-04) — 新增「右侧边栏形态」

### 一句话
原来只有一个悬浮球形态，展开面板会浮在对话框上；现在多一个**官方右侧边栏页签**形态（和官方时间线 dsh-timeline 同一处位置），展开时完全不遮挡对话区，并且随时可以一键切回悬浮球。

### 修复
- **侧边栏页头计数与悬浮球口径不一致**：侧边栏页头「待办 x/y」原先用 `countsOf(currentList())`（含历史折叠 + 已抛弃的归档行），会显示成 `47/86` 这类偏大的数字；现改为与悬浮球面板/进度环同一口径 `countsOf(snapshotList())`（只统计当前最新快照，历史与已抛弃仅作归档展示、不计入）。两处数字从此永远一致。
### 配色（跟随系统深色/浅色，与悬浮球皮肤解耦）
- 侧边栏配色**只跟随系统深色/浅色**（`prefers-color-scheme` + 宿主 `data-theme`/`class` 兜底，并监听 `change` 实时切换），**与悬浮球皮肤完全解耦**：无论悬浮球用哪款皮肤，侧边栏都按系统主题给「深底浅字 / 浅底深字」两套高对比调色板，状态色（完成/待办/进行中）各自适配；不再出现深底深字看不清、或与悬浮球面板一明一暗的问题。
### 新增
- **两种形态**：`悬浮球`（原样保留）/ `右侧边栏`。选择记在 `dsh-todo-float-ball-mode`，重启后保持；进侧边栏形态时自动隐藏悬浮球，切回时自动恢复。
- **切到侧边栏**：面板顶部按钮组新增「侧边栏」图标按钮（`data-act="toSidebar"`，排在「切换布局」之后），点一下即开右侧栏页签。
- **切回悬浮球**：侧边栏页签顶部右侧的「回到悬浮球」图标按钮（`data-act="toBall"`）；面板顶部按钮组里也有同名按钮。
- **注册方式**（与官方内核契约一致，不依赖任何第三方 sidebar 插件）：`exports.inject` 增加 `slots`/`sidebarRight`/`sidebarRightTabs`；`ctx.sidebarRightTabs.register({id, kind, priority:"builtin", title, guide})` 注册页签；`ctx.slots.inject("sidebar.right.pane.tab", …)` + `ctx.slots.register({name:"sidebar.right.pane.tab", key})` 提供页签内容；打开用 `ctx.sidebarRight.openTab(kind, {})`（放在点击回调里调用）。页签 guide 图标为自绘 SVG（吃 `{size}`、`currentColor`），不留方块占位符。
- **功能完全一致**：侧边栏复用同一份数据层与同一个渲染函数（`historySectionHtml` / `pinnedHtml`），点击事件通过回放走**同一个**动作分发器 `ROOT_CLICK`，所以勾选样式、📋复制、✕隐藏、历史折叠、清空历史、恢复已隐藏、固定多会话、检查更新全部与悬浮球面板行为一致，不存在两套逻辑走偏。

### 实现要点
- 侧边栏页签 **不重写业务逻辑**：React 组件只负责建一个独立 shadow root 当容器，内部由现有命令式渲染器绘制；样式复用同一份 `cssText()` 皮肤表 + 追加侧边栏布局覆盖，所以 130 款皮肤在侧边栏里同样生效，且不会污染宿主界面。
- 单一渲染入口：`render()` 末尾统一驱动 `renderSidebar(false)`，两处数字不可能分叉；`document.hidden` 时直接跳过重绘（沿用 1.0.1 的性能门控）。
- 侧边栏窄宽度适配：标题行 `flex-wrap:nowrap` + 文本 `ellipsis`，按钮固定 22×22，320px 宽不折行、不横滚；颜色全部走 `--edge` / `--chipBg` / `--ptx` 等皮肤变量，无裸 hex。
- 降级：客户端拿不到 React 时拒绝切换并留在悬浮球形态（不会出现空白页签）；侧边栏内不提供「重命名固定会话」（该行内编辑器为悬浮球面板专有，故按钮一并隐藏，不留死按钮）。

### 一并包含
- 1.0.1 的性能补丁：悬浮球可见性看门狗在 `document.hidden` 时跳过（后台标签页不再空转）。

## 1.0.0 (2026-11-25) — 稳定版

### 适配最新内核 0.2.3 + 与官方「时间线」插件互斥让位

- **内核适配声明**：`engines.dsh` / `peerDependencies` / `devDependencies` 的 dsh 下限从 `>=0.1.7-rc.1` 提高到 `>=0.2.3-0`（开放上限，不精确钉版）；README 注明适配内核 0.2.3+。
- **冲突根因**：官方 `@deepseek-ai/dsh-timeline`（0.2.3-alpha.1 起）默认开启「Replace Todo tools」（`allowTodo:false`），对每个 agent 执行 `tools.restrict({ deny:["todo_write"] })` 并用 guard 拦截返回 `TIMELINE_TOOL_UNAVAILABLE`；本插件 v0.13.0 起的 `tools/pre-execute` 硬门强制每轮首调 todo_write —— 两者同开会死锁。
- **让位机制（运行时自动）**：宿主端用与 timeline 官方同款的 `ctx.get("loader").entries()` 检测 `@deepseek-ai/dsh-timeline` / `@magolor/dsh-timeline` 是否启用。检测到则：①不注册 todo 纪律注入段落；②不注册 todo_write 硬门；③已注册的硬门在每次 dispatch 前动态复查，timeline 一旦接管立即放行（应对加载时序）。悬浮球 title 追加「已让位给官方时间线」提示，健康路由 `/dsh-todo-float-ball/health` 暴露 `timelineYielded` 状态。
- **为什么是稳定版**：核心显示/皮肤/持久化/多会话能力已在 0.14.x 长期稳定，本次仅做内核适配与互斥让位，无功能删减，标记 1.0.0 稳定版。

## 0.14.12 (2026-11-16)

### 图标配色：写死品牌色，深色主题下不再看不清

- 根因：原 `icon.svg` 用 `stroke="currentColor"`，而 DSH 以 `<img>` / CSS `background-image`（data-URI）方式渲染插件图标，SVG 作为独立文档时 `currentColor` 取初始值黑色 —— 深色主题深底上几乎不可见。
- 改法：`currentColor` → 写死品牌色 `#4C7DFF`；几何、`viewBox`、线宽一律不变；浅色（#F2F3F5）与深色（#212227）两种底色实测均清晰。
## 0.14.11

### 文档补全（功能一致性审计）
- 皮肤数量改正：**130 款 8 组**（官方主题 / 浓郁深底 / 尘埃灰调 / 招牌特效 / 浅色纸面 / 柔光深底 / 中性点缀 / 克制精选），原写「三组」。
- 新增「## 版本提醒」：v0.14.8 检查更新按钮、v0.14.9 行内浮标（不弹框）、v0.14.10 有新版本标红 `#ff4d4f`。
- 快速上手补第 8 条：有新版会标红，点一下即装，装完彻底退出 DSH。

## 0.14.10
- v0.14.10：有新版本标记改为红色。

## 0.14.9
- v0.14.9：更新提示改为行内浮标，不再弹系统对话框。

## 0.14.8
- v0.14.8：面板头部按钮行加「检查更新」按钮（↑）。

## 0.14.7 — 2026-10-29

### ✨ 新增

- **官方主题皮肤（129 官方深色 / 130 官方浅色）**：与 DSH 界面同色系，选到即由皮肤强制决定字色，按钮呈锁定态——官方皮肤本身自带正确对比度，不允许也不需要用 ◐ 手动覆盖。
- **0 · 随系统 · 深/浅自动**：跟随 `prefers-color-scheme`，系统切深浅色时球和面板实时跟着切（解析到官方深色或官方浅色）。
- **三球皮肤同步开关**：皮肤菜单首行。**勾选 = 跟随全局皮肤**（三球同款，改一个三个一起变）；**不勾 = 本球独立皮肤**，全局换肤不动它。经典（旧版）皮肤改为各球独立开关，不再写全局键。
- **强制字色（◐ 自动 → 黑 → 白）**：作用于面板内外所有文字（球面标签、任务行、折叠行、提示语），解决浅色皮肤白字看不清 / 深色皮肤黑字看不清。
- **设置页「悬浮球导航」分区**（由姊妹插件 `dsh-skill-browser` 注册的共用分区）：三球显隐、皮肤下拉、◎ 回到右下角、作者插件清单。
- **标题栏按钮全部改为黑白线性 SVG 图标**（`stroke: currentColor` 跟随字色，不再用 emoji）：布局切换 / 固定会话 / 归位 / 皮肤 / 字色 / 折叠 / Star。

### 🔴 修复

- **拖到屏幕顶部就点不动**：球、面板、皮肤菜单统一补 `app-region: no-drag`。DSH 桌面端窗口顶部约 40px 是 Electron 拖拽带，落在上面的球会被窗口拖拽逻辑吃掉全部鼠标事件——看着在、实际已经"死"了。
- 修复皮肤计数与实际目录不一致（`128` → 实测 `130`：官方主题 2 + 招牌特效 20 + 克制精选 8 + 100 款公式配色）。
- 修复「经典（旧版）皮肤」误写全局 `dsh-ball-skin` 键导致另两个球被关联解析成官方皮肤的问题；旧数据自动迁移。

### 📝 文档

- README 全中文重写（`README.md` 为主文档，`README-en.md` 英文版），新增「适配版本」节：DSH 内核 0.2.1-rc.3 / 桌面端 2.0.20-next 实测通过。
- 效果图整体替换为 3 张新图（皮肤菜单 + 悬浮球 / 胶囊态 + 面板展开 / 设置页悬浮球导航），删除 4 张过期旧图。
- npm 包体排除 `lib/*.bak-*` 开发备份（原会带入 40 个文件约 7MB）。
## 0.14.6 — 2026-10-19

### 🔴 修复：悬浮球进度与官方 todo 面板不一致（球显示 9/18，官方只有 6 条 / 0 完成）

**症状**：官方面板显示 6 条任务（1 进行中 · 5 待处理，0 完成），悬浮球却显示 `9/18`；
完成数与总数双双偏大，且越用越离谱，重启也不恢复。

**根因**（`lib/client.js` 快照边界 `snapLen`）：
2026-09-28 为避免球在 `0/1 -> 7/9 -> 0/1` 之间闪烁，把 `snapLen` 改成了
单调递增的高水位 `Math.min(Math.max(prevSnap, norm.length), merged.length)`。
它只增不减：一旦被某一轮长计划顶到 18，后续每一轮都把旧计划的行走当成
live 任务统计 —— `todos.slice(0, snapLen)` 里混进了上一轮 font-enhancer 的 12 条历史任务。

**修复**：权威通道的一帧就是当前计划的全部（`todo_write` 是整表替换），
因此 `snapLen = norm.length`，其后的合并项即为历史。DOM fallback 仍然不抬高边界，
且服务端已给出边界时不再用它。

当年那个闪烁的**真实来源**已被别处掐断：`readOfficialPanel()` 现在一开头就用
`hasPrimaryData()` 检查，权威通道已发声的会话直接 return，不会再往这里写一行的「plan」。

**验证**（真机探针，日志 `[tfb3]`）：
```
FRAME norm=6 prevSnap=18 merged=100 snapLen=6 fallback=false
FINAL snapLen=6 merged=100 ball={"cls":"tfb-active","label":"0/6"}
official="1 进行中 · 5 待处理" -> done=0 total=6
MATCH=true
```
修复前同一探针输出为 `label:"9/18"`、`MATCH=false`。

> 顺带记录一次走错的路：第一版修复用「本帧内容是否为旧窗口的子集」判定计划是否更替。
> 该判据在**追加式合并**的数据结构上恒为真（旧窗口本已含有本帧的行），
> 实测完全无法收缩边界。已回退。

### 🔴 修复：热重载后新实例画不出 UI，屏幕上是已死实例留下的旧数字

**症状**：`snapLen` 修好、数据层实测 `ballState()` 已返回 `7/12`（与官方 12 条完全一致），
但屏幕上那个胶囊仍然显示 `11/18`，反复硬重载也不变。

**根因**（`lib/client.js` 的 `buildUI()`）：
```js
if (document.getElementById(BALL_ID)) return;   // ← 旧守卫
```
热重载（`Ctrl+Shift+R`）不会卸载上一次实例创建的那个 `#dsh-tfb-root` shadow host。
新实例进 `buildUI()` 时发现 id 已存在就直接 `return`，于是：

- `ui.ball` 恒为 `null`；
- `renderBall()` 第一行 `if (!ui.ball) return;` 使每次渲染都是空操作；
- 屏幕上留下的是**上一个已死实例**算出来的数字，而那个实例的数据早已不再更新。

实测取证（日志 `[tfb13]` / `[tfb12]`）：

```
[tfb13] APPLY#1 at ...
[tfb13] inst1 t5  ballState=7/12  snapshotList=12  ballLabel=11/18  renderCalls=0  lastSig=null
[tfb12] HOSTS=1  [h0] label='11/18' cls='tfb-ball tfb-active tfb-capsule'
```

`renderCalls=0` 是最硬的证据：新实例一次都没画过，屏幕上的数字必然属于别人。
这与 `dsh-font-enhancer` 的 `#dsh-fe-root` 是同一类 bug（同源：`buildUI` 开头用
「id 已存在就跳过」来防重复建 UI，但没分清那个元素是不是自己的）。

**修复**：把「跳过」改成**归属判定** —— 只有当现存 host 的 shadow root 恰好是
本实例持有的 `ui.shadow` 时才短路；否则视为上一代残留，`remove()` 后重建、
并同步清空 `ui` 与 `lastBallSig`（否则重建后第一帧会被 `sig` 缓存判为「没变化」而跳过）。

**验证**（真机探针，日志 `[tfb14]`，修复后）：

```
[tfb14] t5 hosts=1 ballState=5/10 snapshot=10 ballLabel=5/10
[tfb14] t5 OFFICIAL='任务5 已完成 · 1 进行中 · 4 待处理'
[tfb14] t5 dividers=1 divTxt='当前进度 · 5/10 完成'
```

`ballLabel` 与 `ballState` 终于一致；球数字 = 官方 10 条（5 完成 + 1 进行中 + 4 待处理）。

### ✨ 新增：展开清单里「历史」与「当前进度」之间的分界线

按「球上的数字只反映当前这一轮；展开的清单里既要有历史贡献、也要有官方最新清单，
两段之间要有明显且美观的分界」的要求，`historySectionHtml()` 现在按此顺序渲染：

```
▾ 已完成历史 N 条      （可折叠，带 🧹）
▸ 被抛弃的历史任务 N 条 （可折叠，带 🧹）
───────── 当前进度 · 5/10 完成 ─────────   ← 新增分界线
· 当前轮任务 1
· 当前轮任务 2
🧹 一键清理全部历史
♻️ 一键恢复全部隐藏的历史
```

分界线由三段组成（`.tfb-divider` / `.tfb-divider-line` / `.tfb-divider-txt`）：
两侧是两端渐隐的 1px 细线，中间是圆角小胶囊标签，两套皮肤各自配色；
`pointer-events:none` 保证它不会挡住列表项点击。

### 修复：`primary` 未持久化 + 同签名帧不修正边界

两个配套缺陷，都会让「权威通道已生效」这件事在刷新后被忘掉：

1. `persistSoon()` 存 `{todos, sig, at, snapLen}` 时漏了 `primary`，
   `restorePersisted()` 恢复时也不设它 → 页面一刷新 `primary` 恒 `undefined`
   → `hasPrimaryData()`（要求 `!!rec.primary`）恒 `false`
   → **DOM fallback 的闸门永久敞开**，面板文本又会跨界污染快照。
2. `setSessionTodos()` 的签名去重分支 `if (b && b.sig === sig) { b.stale = false; return false; }`
   直接 early return，**不更新 `snapLen`** —— 被旧帧膨胀过的边界就此冻结，
   即使之后每帧都是正确的权威数据也修不回来。

现在：持久化与恢复都带 `primary`；同签名帧只要发现 `snapLen` 或 `primary` 不对，
就地修正并重绘。

### 文档：修正与实际功能不一致的描述

- 皮肤数 `120` → **`128`**（实跑皮肤目录 IIFE：`ALL.length = 128`，另加「经典（旧版）」分组 6 款）
- 纪律注入 `约 340 字 / 5 条` → **实测 498 字符 / 6 条规则**（`order=190` 不变）
- 健康路由示例 `127.0.0.1:43120` → 改为「填你自己的端口」，并说明桌面端默认 `port: 0`
  每次重启换端口、该路由只接受渲染进程请求（`curl` 会得到 `403 Browser access is disabled`）
- 「watchdog 10 分钟后停止」补全主语：停的是**球的复活看门狗**（300 × 2s），
  皮肤/可见性轮询刻意常驻

## 0.14.5 — 2026-10-18

### 修复：首工具判定 gate 的三处缺陷（合并社区 PR #1，作者 @WanchengWildMan）

本次为**宿主侧纯 bug 修复**，客户端 `lib/client.js` 与上一版逐字节一致（悬浮球与数据同步逻辑未变）。

- **缺陷① 计数卡死导致整个 turn 死锁（最严重）**
  旧判据 `toolCallsThisTurn === 1` 命中即 `deny`，而被基准拒绝的调用**不会**回写事件流，计数永久停在 1 → 本 turn 之后**每一个**工具调用都被拒。社区实测被拒 74 次，只能新开一轮才能恢复。
  修复：改用 `dispatchedThisTurn > 1`（只统计**已实际发出**的调用），并在检测到 `todo_write` 后立即置 `hasTodoWriteThisTurn`，补写 todo 后立刻放行。

- **缺陷② `run_code` 包装调用无法识别**
  旧代码只认 `exec.name === "todo_write"`。当 `todo_write` 被 `run_code` 包裹执行时，`exec.name` 是 `run_code`，判定必然失败。
  修复：新增 `callArgs.indexOf("todo_write") !== -1` 兜底，脚本内调用 `todo_write` 也能识别。

- **缺陷③ 并行批次时序不保证**
  旧判据依赖"本 turn 已有几个 `tool/call`"的顺序，并行批次的事件到达顺序不受保证。
  修复：判定改为"已发出 > 1 且见过工具名 且 未见 todo_write"，不再依赖到达顺序。

- **新增 fail-open 保护**：本 turn 有调用但一个 `name` 都读不到（宿主事件结构变更）时**放行**，宁可漏拦也不阻塞会话。

### 实测验证（2026-10-18）

`~/.dsh/logs/desktop-next.log` 中本次运行仅出现 **1 次** deny，补写 `todo_write` 后全部后续调用正常执行；旧版为"永久卡死"。

### Fix: three defects in the first-tool gate (merges community PR #1 by @WanchengWildMan)

Host-half bug fix only — `lib/client.js` is byte-identical to the previous version.

- **Defect 1 — counter deadlock (most severe)**: `toolCallsThisTurn === 1` denied a call that never got appended back, freezing the counter at 1 and rejecting every following call in the turn (74 rejections in the reported case). Now `dispatchedThisTurn > 1` counts only calls already dispatched, and `hasTodoWriteThisTurn` unblocks as soon as a `todo_write` appears.
- **Defect 2 — `run_code` wrapper not recognised**: only `exec.name === "todo_write"` was matched, so a wrapped call never qualified. Now `callArgs.indexOf("todo_write") !== -1` is checked as a fallback.
- **Defect 3 — parallel batch ordering**: the old rule depended on arrival order of `tool/call` events, which parallel batches do not guarantee. The new rule is order-independent.
- **Fail-open guard added**: when a turn has calls but no readable `name` (host event shape changed), the gate allows the call instead of blocking the session.

## 0.14.4 — 2026-10-14

### 合规性改进（无功能改动）

本次为**纯元数据与文档改动，未触碰任何运行代码**（`lib/*.js` 与上一版逐字节一致）：

- **包元数据**：`engines.node` 对齐 DSH 运行时（`^22.19.0 || >=24.0.0`）；补 `packageManager`；`files` 白名单补上裸目录 `lib`、`locale/*.json`、`icon.svg` 与多语言 README；`exports` 补 `./locale/*.json` 与 `./icon`。
- **交付元数据**（官方插件契约要求）：新增 `locale/en.json` 与 `locale/zh.json`（含 `meta.title` / `meta.description`），新增 `icon.svg`（插件管理器显示用图标，不再显示裸 id）。
- **多语言文档**：新增 `README-zh.md` 中文说明；`README-es/pt/hi.md` 标题与主 README 对齐。

以上改动使插件通过官方 `dsh-plugin-dev check` 全部检查项（`P=12 F=0 W=0`）。

### Compliance improvements (no functional changes)

This release is **metadata and documentation only — no runtime code was touched** (`lib/*.js` is byte-identical to the previous version):

- **Package metadata**: `engines.node` aligned with the DSH runtime (`^22.19.0 || >=24.0.0`); `packageManager` added; `files` allowlist now includes the bare `lib` directory, `locale/*.json`, `icon.svg` and the multi-language READMEs; `exports` gained `./locale/*.json` and `./icon`.
- **Display metadata** (required by the official plugin contract): added `locale/en.json` and `locale/zh.json` with `meta.title` / `meta.description`, plus `icon.svg` so the plugin manager shows a real name and icon instead of a bare id.
- **Multi-language docs**: added `README-zh.md`; `README-es/pt/hi.md` headings aligned with the main README.

With these changes the packages pass every official `dsh-plugin-dev check` item (`P=12 F=0 W=0`).

---

## 0.14.3 - 官方 DSH 兼容声明与引擎版本口径修正

依照 DeepSeek Harness **官方规范**（`packages/boot/app-boot/README.md`）修正兼容性声明。

- **新增官方 DSH 兼容声明**：内核检查的是 `peerDependencies` 中的
  `@deepseek-ai/dsh` / `@deepseek-ai/dsh-*` 范围，**不读取 `engines.dsh`**。
  现已在 `peerDependencies` 与 `devDependencies` 同范围声明：
  `@deepseek-ai/cordis` `^4.0.2`、`@deepseek-ai/dsh` `>=0.1.7-rc.1`。
- **引擎口径修正为内核版本**：此前 `engines` 只写 `node`，未声明 DSH 内核要求；
  现补 `engines.dsh = >=0.1.7-rc.1`（内核版本口径，非客户端/外壳版本）。
- 说明：`^0.1.7` **不匹配**预发布内核 `0.1.7-rc.2`，故范围使用显式预发布下限。

无功能变更。


All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## v0.14.2（2026-09-29）— README 功能简介重写（安装前就能看懂它是干什么的）

- ✍️ **两份 README 顶部新增三段「说清楚」的内容**（中英对称）：
  - **一句话说明** —— 用一张「你遇到的痛点 → 这个插件怎么解决」对照表，
    把 7 个真实场景讲透：计划条随对话滚走、要知道几项做完、不知道当前在忙
    哪一项、多会话来回切、完成状态分不清、想回看旧任务、球挡住视线。
  - **为什么值得装** —— 6 条价值点：专治长任务失联、多会话并行可见、
    与姊妹球共用 120 皮肤保持统一、双端同码、零侵入零配置（Shadow DOM
    隔离）、双通道数据可靠（官方面板折叠时仍有完整清单）。
  - **基本用法** —— 单击/再点/Esc/右键/拖拽/颜色含义，一眼可操作。
- 🔧 **修正原有结构问题**：截图章节与其后标题之间缺空行（渲染时会粘连）；
  英文版原有的 "What is this?" 与新简介内容重复，已改写为聚焦操作的
  "Basic usage"，不再重复痛点描述。
- ➕ **顶部加 3 个徽章**（npm / license / DSH 版本要求），安装前可快速判断
  兼容性与来源。
- 📦 同步发布到 npm，确保 npm 页面的 README 与 GitHub 完全一致
  （v0.14.0 发布时 README 尚未更新，故递增补发）。
## v0.14.0（2026-09-29）— 效果宣传图 + README 展示 + npm 包纳入图片

- ✨ **新增 4 张效果宣传图**（`docs/images/`），并在中英双语 README 顶部
  新增「效果展示 / Screenshots」章节逐一说明：
  - `preview-pinned-sessions.jpg` / `preview-pinned-sessions-2.jpg`
    —— **固定标签 · 双对话任务进度**：固定两个会话后，面板并排显示两栏
    任务进度，并行任务无需切换会话即可同时盯住。
  - `preview-capsule.jpg` —— **胶囊模式**：右键收起为细长胶囊，只显示当前
    进行中任务与 `已完成/总数`。
  - `preview-skins.png` —— **皮肤清单（120 种）**：与姊妹插件
    skill-browser / font-enhancer 共用同一套皮肤目录，三球外观统一。
- 🔧 **修正 `package.json` 的 `files` 白名单**：原先只声明 `docs/*.md`，
  **不含 `docs/images/*`**，导致 npm 包里不会带上任何截图（GitHub 能看到、
  npm 用户看不到）。现已加入 `docs/images/*`，确保两个渠道内容一致。
- 🧹 **清理 2 个从未被引用的孤儿截图**（`todo-float-ball-collapsed.png`、
  `todo-float-ball-expanded.png`，合计约 308 KB）—— 它们既未被任何 README
  引用，也不在白名单内，属于仓库冗余。
- 🖼 **图片体积优化**：原图合计 498.6 KB → **287.6 KB（降 42%）**。
  思路是按内容选格式：照片型截图用高质量 JPEG（`-q:v 3`，实测平均每通道
  偏差 1.4~2.0/255，视觉无损）；皮肤清单因是大量小色块罗列（JPEG 最不擅长
  的场景，偏差达 2.98/255），**保留为无损 PNG**。
## v0.13.7（2026-09-28）— 统一皮肤补上「呼吸」动效（此前只有经典皮肤有）

- 🔴 **现象**：换成 128 套统一皮肤后，球体不再有呼吸感，看起来是静止的。
- 🔴 **根因（一直如此，非回归）**：呼吸动效 `tfbBreathe` 只写在
  `legacyCssText()` 里 —— 也就是**只服务于 3 套经典皮肤**
  （nebula / nebB / nebC）。而统一皮肤走 `skinCssText()`，那条路径**从未
  输出过** `tfbBreathe`，它只继承各皮肤 `rim` / `band` / `extra` 字段声明的
  动效（实测主要是边框的 `dshSkinSpin` 旋转）。
  实测确认：`animation:tfbBreathe` 全文 3 次出现，**全部位于
  `legacyCssText` 内**；`SK.fx()` 也只为拼接 `rim`/`band`/`extra` 而存在，
  自身不产生任何动画。因此从经典皮肤切到任意统一皮肤 = 呼吸动效消失。
- ✅ **修复｜为统一皮肤注入呼吸动效**：在 `skinCssText()` 中补齐
  `@keyframes tfbBreathe`（3.2s，与经典皮肤同节奏）与
  `@keyframes tfbBreatheSoft`（4.2s，idle 态更柔和），由各皮肤既有的
  CSS 变量驱动配色。同时保证：
  - **完成态（tfb-done）关闭动画** —— 任务全部完成时不该继续"呼吸"。
  - **尊重 `prefers-reduced-motion`** —— 系统要求减弱动效时自动关闭。
  - **皮肤的个性化动效仍优先**：`s.extra` / `s.rim` 在呼吸规则之后注入，
    按源码顺序覆盖。
- ⚠️ **过程中发现并规避的一个真实冲突（重要）**：最初实现让呼吸动画驱动
  `transform`，而球体的悬停/按下反馈正是
  `.tfb-ball:hover{transform:scale(1.08)}` 与 `:active{transform:scale(.95)}`。
  运行中的动画对**同属性**的优先级高于非 `!important` 声明，因此那版实现会
  **静默吃掉鼠标悬停与按下的缩放反馈**。已改为呼吸只动
  `filter`（brightness/saturate），**完全不碰 transform**，悬停/按下反馈
  完整保留。（经典皮肤当年同样存在这个隐患，本版一并规避。）
- 🧪 **验证（真行为测试）**：12/12 通过 —— **真实执行 `skinCssText()` 并检查
  其产出的 CSS**（非字符串比对）：呼吸关键帧存在、球体正确引用、idle 态柔和版
  存在、**呼吸不使用 transform**（逐帧确认只含 filter）、完成态关闭、
  reduced-motion 生效、既有的 `dshSkinSpin` / `tfb-pulse` 未被破坏、
  经典皮肤定义未受影响。
  其余五轮 55 项继续全绿 —— **累计 67/67**。
  `node --check` 通过；三处副本 SHA256 一致。
  回滚锚点：`~/.dsh/backups/todo-client.js.*.bak-breathe-*`
## v0.13.6（2026-09-28）— 皮肤切换真正修好：改用直存引用，不再靠 DOM 遍历

- 🔴 **背景**：v0.13.5 尝试用 `ui.root.getRootNode()` 定位样式表。方向对，但仍
  **依赖 DOM 遍历语义**（getRootNode 的返回值随层级/挂载方式而变），不是可靠
  保证。用户实测反馈："三球皮肤不统一，别的插件都变，只有 todo 不变。"
- 🔴 **为什么偏偏 todo 不变（架构差异，实测确认）**：
  - `dsh-skill-browser` / `dsh-font-enhancer`：样式表放在 **`document.head`**，
    用 `getElementById(SKIN_STYLE_ID)` **精确取回** —— 从不遍历查找，所以一直正常。
  - `dsh-todo-float-ball`：使用 **Shadow DOM**（`host.attachShadow`），样式表挂在
    **shadowRoot 直属**，与 `ui.root`（`.tfb-root`）是**兄弟节点**。
    而更新皮肤的代码是 `ui.root.querySelector("style")` —— `querySelector`
    **只搜子树**，因此**永远返回 null**，赋值分支从未执行。
  - 结论：三球共用同一套皮肤目录、同一套 `dsh-ball-skin-change` 事件，但只有
    todo 走了一条失效的定位路径，所以表现为"别的球变、todo 不变"。
- ✅ **修复｜保存直接引用，彻底取消查找**：`buildUI()` 在创建样式表时就把它和
  shadow root 存进 `ui`：
  ```js
  ui.styleEl = style;    // 样式表本体
  ui.shadow  = shadow;   // 其所属 shadow root
  ```
  `refreshStyleSheet()` 按可靠性依次取用：
  1. `ui.styleEl`（直存，零遍历 —— 主路径）
  2. `ui.shadow.querySelector("style")`
  3. `ui.root.getRootNode().querySelector("style")`
  4. `ui.root.querySelector("style")`（旧写法，仅兜底）
  同时把 `ui` 的两处重置点（初始声明 + `refreshPlugin()`）都补上 `styleEl`／
  `shadow`，避免重建后引用丢失。
- 🧪 **验证（真行为测试，执行真实代码而非比对字符串）**：8/8 通过 ——
  标准 shadow 结构切皮肤生效、连续切换生效、`styleEl` 缺失时 `getRootNode`
  回退可用、`ui` 为空不抛异常、样式表若在 root 内部时子树兜底仍可用；
  并含**对照组**：在同样的 shadow 结构上，旧写法 `root.querySelector("style")`
  返回 `null` 且样式未被改动，直接证明根因。
  其余四轮 47 项（动效 force 10 + 闪烁 15 + 布局 15 + rc.2 主会话 7）继续全绿，
  **累计 55/55**。`node --check` 通过；三处副本 SHA256 一致。
  回滚锚点：`~/.dsh/backups/todo-client.js.*.bak-skin2-*`
## v0.13.5（2026-09-28）— 修复「更换皮肤不生效」（潜伏已久的选择器错误）

- 🔴 **症状**：在设置里点皮肤不换样子；展开/收起面板后也不刷新皮肤。
- 🔴 **真根因（自 v0.9 起潜伏，与内核升级无关）**：`buildUI()` 构建 shadow
  树时，样式表是挂在 **shadowRoot 直属**的：
  ```
  shadow.appendChild(style);     // <style> 在这里
  shadow.appendChild(root);      // root === ui.root (".tfb-root")
  ```
  即 `<style>` 是 `ui.root` 的**兄弟节点**。而更新皮肤的代码写的是
  ```js
  var st = ui.root.querySelector("style");
  if (st) st.textContent = cssText();
  ```
  `querySelector` **只在子树内查找**（不含自身与兄弟），因此这里**每次都
  返回 null**，赋值分支从未执行过。
- 🔴 **为什么以前"看起来能用"**：`hide()` 收起面板时会
  `setTimeout(refreshPlugin, 120)`，而 `refreshPlugin()` 会
  **拆掉并重建整个 DOM**，新建的 `<style>` 在创建时就带上了当前的
  `cssText()`。于是换皮肤真正生效的路径一直是**"收起面板->重建"**，
  而不是那个失效的赋值 —— 一个潜伏的 no-op 被 DOM 重建掩盖了。
- 🔴 **为什么现在暴露**：v0.13.3 为修「两侧布局在折叠后丢失」，
  移除了 `hide()` 里的无条件 `refreshPlugin()`（否则重建的面板会丢掉
  `tfb-hz`）。掩体一撤，失效的赋值就露出来了 —— 换皮肤随之彻底不工作。
- ✅ **修复｜新增 `refreshStyleSheet()` 作为样式表唯一写入点**：
  用 `ui.root.getRootNode()` 上升到所属 shadowRoot 再找 `<style>`，
  对任意层级都成立；子树内查找保留为兜底。`applyThemeNow()` 与
  面板内主题菜单（原先各自内联同一段错误代码）**统一改为调用它**。
- 🧪 **验证**：新增 6 项行为回归 —— 其中**对照组直接证明根因**：
  在同样的 shadow 结构上，旧写法 `root.querySelector("style")` 返回
  `null` 且样式未被更新；新写法成功更新且连续切换均生效。
  前四轮 47 项（rc.2 主会话 7 + 闪烁 15 + 布局 15 + 动效 force 10）
  **继续全绿**，五个修复同时成立 —— 累计 **53/53**。
  `node --check` 通过；无 BOM；括号配平；三处副本 SHA256 一致。
  回滚锚点：`~/.dsh/backups/todo-client.js.*.bak-skinfix-*`
## v0.13.4（2026-09-28）— 修复「动画特效停止、切换皮肤失效」（v0.13.2 守卫拦得过宽）

- 🔴 **症状**：悬浮球的呼吸/旋转/发光等动效不再动了；在设置里切换皮肤也
  像是没生效（球不换样子、动画不重启）。
- 🔴 **根因（由 v0.13.2 的防闪守卫引入）**：v0.13.2 为消除闪烁，在
  `renderBall()` 开头加了「签名未变则直接 return」的守卫。但
  `renderBall()` 里的
  `ui.ball.className = "tfb-ball " + st.cls + ...`
  **不只是写文本**：重写 `className` 会让引擎重新计算该元素的样式，
  从而**重新武装 CSS 动画**，也是状态类（`tfb-active` / `tfb-done` /
  `tfb-pending`）唯一的落点 —— 而所有动效（`tfbBreathe` 呼吸、
  `tfbRimSpin` 边框旋转、`tfbGlow` 文字辉光、`tfb-pulse`、
  `dshSkinSpin` 等 27 条 `animation:` 规则）全都挂在由它驱动的
  `.tfb-ball` / `.tfb-orb-rim` / `.tfb-label` 上。
  皮肤切换走 `applyThemeNow()`：替换 `<style>` 后调 `render()` —— 此时
  可见数字往往没变，守卫直接 return，**新皮肤 CSS 注入成功但球从未被重新
  装饰**，于是动画停在半途、换皮肤看起来毫无反应。
- ✅ **修复｜给守卫加 `force` 旁路**：`renderBall(force)` / `render(force)`
  在 `force` 为真时**跳过签名比对**，强制重写 `className` 与文本。
  - **强制（re-decoration，必须写 DOM）**：`applyThemeNow()`（皮肤/主题
    应用 → `render(true)`）、`buildUI()` 末尾的首次渲染（元素全新，
    绝不能因上一个 DOM 的缓存签名而跳过）。
  - **保持去抖（数据驱动，防闪）**：`syncFromSessions()` 的
    `if (changed) render()`、2s 看门狗轮询 —— 都走普通 `render()`，
    v0.13.2 的闪烁修复**完全保留**。
- 🧪 **验证**：本轮新增 10 项回归（结构 6 项 + 行为 4 项：状态未变不重写 /
  皮肤切换强制生效 / DOM 重建后首次必然装饰 / 状态变化正常更新）全绿。
  前三轮 37 项（rc.2 主会话 7 项 + 闪烁 15 项 + 布局 15 项）**继续全绿**，
  四个修复同时成立 —— 累计 **47/47**。
  另做**逐项功能核对**（对原始 v0.13.0）：15 个功能面 / 68 个标记
  （动画关键帧与挂载点、皮肤系统与切换通道、胶囊跑马灯、进度环、
  面板折叠、固定会话、隐藏条目、持久化、数据双通道、内联重命名、拖动、
  健康路由、布局切换）**丢失项 0**。
  `node --check` 通过；无 BOM；括号配平；三处副本 SHA256 一致。
  回滚锚点：`~/.dsh/backups/todo-client.js.*.bak-animfix-*`
## v0.13.3（2026-09-28）— 修复「两侧显示」布局在折叠/展开后丢失

- 🔴 **症状**：在设置里开启「两侧显示」（左右分栏）后，**收起面板再展开，
  分栏就没了**，退回上下堆叠；必须重新点一次按钮才能恢复。而设置里明明
  还显示是开启状态 —— 显示与设置不一致。
- 🔴 **根因**：布局类 `tfb-hz` 只在**一个地方**被应用过 —— `apply()` 引导期
  （`if (ui.panel && layoutHz) ...`）。但收起面板时 `hide()` 会在 120ms 后
  调 `refreshPlugin()`，它把整个 UI 拆掉并 `buildUI()` **重建面板 DOM**；
  新元素自然没有 `tfb-hz`，而没有任何代码把它加回来。于是
  `localStorage` 仍是 `1`（设置没丢）、面板却已无该 class（显示丢了）。
- ✅ **修复 1｜面板构建即恢复布局**：`buildUI()` 在取到 `ui.panel` 后立即按
  持久化状态恢复 `tfb-hz` —— 与紧邻下方的**位置恢复（POS_KEY）**
  同一范式。这样**任何**面板实例（折叠重建、皮肤重载、异常重建）都会
  自动带上正确布局，持久化值成为唯一权威。
- ✅ **修复 2｜收起不再无谓重建 DOM**：`hide()` 原先无条件
  `refreshPlugin()`，既丢布局，也顺手扔掉了面板的活动状态（展开的折叠区、
  行内重命名编辑器、滚动位置）—— 用户只是收起了个浮层，没有任何结构性变化。
  改为**就地重刷主题**（`applyThemeNow()` 自身会替换 `<style>` 并 `render()`，
  不依赖重建 DOM），另补一次 `tfb-hz` 兜底。`refreshPlugin()` 仍保留给
  真正的结构性重载（设置区的皮肤/结构切换），且因为修复 1，那条路径也安全了。
- 🧪 **验证**：15 项运行时回归全绿 —— 覆盖折叠后保持、**再展开保持（本次
  目标）**、反复折叠展开、`refreshPlugin` 重建后保持、只有按钮能关闭、
  关闭态不会被自动开启、重载后按已存设置恢复（开/关两种态）。前两轮修复
  的 22 项回归（rc.2 主会话判定 7 项 + 闪烁修复 15 项）**继续全绿，无回归**；
  `node --check` 通过；无 BOM；括号配平；三处副本 SHA256 一致。
  回滚锚点：`~/.dsh/backups/todo-client.js.*.bak-layoutfix-*`
## v0.13.2（2026-09-28）— 修复任务执行中进度数字不停闪烁（0/1 ↔ 7/9）

- 🔴 **症状**：长任务执行过程中，球面进度在两套数字之间**来回跳**
  （例如 `0/1` ↔ `7/9`），同一批任务总量忽大忽小，看似"任务在重算"。
- 🔴 **根因一｜快照边界跟着本帧条数走**：`todo_write` 是**整表覆盖**，
  但模型有时只重写刚动过的那一条。旧代码把 `snapLen` 赋成
  `norm.length`（**本帧**条数），于是某一个"只写 1 条"的碎帧会把
  "当前快照区"压塌成 1 行 → 球面立刻显示 `0/1`；下一帧模型又给回完整表
  → 变回 `7/9`。任务从未变化，读数却在跳。
  **修复**：快照边界是**高水位线**而非每帧值 —— `snapLen` 现在**单调不减**
  （`max(上次, 本帧)`，并以合并后总长封顶），碎帧再也无法把实时计划缩回一行。
- 🔴 **根因二｜两个数据通道互相打架**：sessions 服务（权威投影：整表 +
  历史合并 + 粘性边界）与官方 DOM 面板（React 当下画了什么：可能是折叠条、
  渲染中间态、或子代理的行）是**同一份数据的两种视图**。旧代码让面板
  **无条件**写入，于是两者每隔一个观察周期就互相覆盖一次，
  读数在 `7/9`（服务）与 `0/1`（面板）之间翻转。
  **修复**：DOM 面板降级为**纯回退通道** —— 仅当权威通道尚未为该会话
  产出数据时才接管（`hasPrimaryData()` 守卫）。新增 `primary` 标记：
  只有权威通道会置位，面板既不置位也不清除它（服务一旦发过声，
  它对该会话就保持权威）。
- 🟡 **根因三｜球面每轮无条件重绘**：`renderBall()` 在每次 `render()` 与
  每 2s 看门狗里都直接写 `textContent`/`className`/CSS 变量，即使值完全
  相同也会触发合成层重绘，视觉上就是一记闪烁。
  **修复**：记录上次绘制的签名 `lastBallSig`，**内容未变则完全跳过 DOM**。
  `refreshPlugin()`（重建 DOM）会一并清空该缓存，避免"元素已换新却被判为
  无变化"而漏绘。
- 🧪 **验证**：新增 15 项运行时回归（碎帧不压塌计数 / 碎帧不回退 /
  双通道守卫拦截 / 兜底仍可独立工作 / 兜底不清除 primary /
  兜底不抬升 snapLen / null·空·非法输入·非法状态均不抛）**全绿**；
  上一轮 rc.2 的 7 项回归继续全绿；`node --check` 通过；无 BOM；
  loader id 仍为 `dsh-todo-float-ball`；括号配平；三处副本 SHA256 一致。
  回滚锚点：`~/.dsh/backups/todo-client.js.*.bak-flickerfix-*`
## v0.13.1（2026-09-28）— 修复 DSH 0.1.7-rc.2 内核升级后悬浮球不显示内容

- 🔴 **根因（内核契约变更，非插件自身 bug）**：`0.1.7-rc.2` 把 `sessions.list`
  快照里的 `current` 字段**彻底移除**，该快照现在只有
  `{ ids, byId, phase, projectionsBySession }` 四个字段（见
  `dsh-api-session-controller/lib/types/client/sessions/service.js`）。
  "哪个会话是主会话"改由**逐行 retain 计数**判定：
  `sessions.retainInfo(id).getSnapshot().retainedBy.mainView > 0`
  （官方参考实现：`dsh-client-ui-session` 的 `publishMain()`）。
- 🔴 **症状**：`syncFromSessions()` 读 `snap.current` 恒为 `undefined`
  → `currentSid` 永远停在 `null` → 所有 todo 记录被写进字面量桶
  `"current"`，而渲染时按**真实 sessionId** 取值 → 取不到 →
  **悬浮球有数据但渲染为空**。官方 todo 面板走
  `useProjection("todos")`，不经过这条链路，所以**原生进度条一直正常**
  —— 这正是"内核自带的正常、悬浮球空白"的原因。
- ✅ **修复 1｜主会话判定兼容双内核**：新增 `resolveMainSessionId()`，
  优先沿用旧内核的 `snapshot.current`，在新内核上按官方规则
  `retainedBy.mainView` 判定；再回退到"唯一携带 todos 的行"
  （避免 rc.2 的 subagent 行干扰）。另加 `matchLegacyCurrent()`
  作为 `retainInfo` 途径的防御性兜底。
- ✅ **修复 2｜历史数据重定向**：`currentSid` 首次确定时，把误存于
  `"current"` 桶的记录迁移到真实 sessionId，否则修复后的**首帧仍为空**。
- ✅ **修复 3｜DOM 兜底通道常开**：原先 `if (!hasSessionsSvc)
  installPanelObserver()` 意味着"只要 sessions 服务在就永不装兜底"，
  于是主通道静默失效时**完全无感知**（本次事故即如此）。现改为**始终安装**
  —— `readOfficialPanel()` 本身已有"绝不覆盖真实记录、仅在当前会话无数据时
  建骨架"的保护，常开零成本，让此类内核漂移**自愈而非隐形**。看门狗轮询
  也补了一条 `!currentSid` 时读官方面板的保险。
- 🧪 **验证**：7/7 运行时回归通过（rc.2 判定 / 旧内核兼容 / 不抖动 /
  无 retainedBy 回退 / 空快照 / byId 缺失均不抛异常）；`node --check`
  语法通过；无 BOM；`__ModuleLoader__.load` 的 id 仍为
  `dsh-todo-float-ball`（与 package.json、cordis.patch.yml 三处一致）；
  括号配平；三处副本 SHA256 完全一致。
  回滚锚点：`~/.dsh/backups/todo-float-ball-client.js.*.bak-rc2fix-*`
## v0.13.0（2026-09-17）— 硬约束：每轮首个工具调用必须是 todo_write

- 🔴 **新增硬门（`lib/index.js` host half）**：`ctx.on("tools/pre-execute")` 拦截 —— **每个回复 turn 的第一个工具调用若不等于 `todo_write`，直接返回 `{kind:"deny", reason:"…"}`**，模型读到拒绝原因后会立即补写 todo 清单。
  - **为什么**：注入的纪律文本（v0.9.0 起）只是"建议"，实测在长任务/自动续轮时会漏写（作者本人 2026-09-17 连续多轮只顾查进度忘了刷新 todo，悬浮球停留在旧清单）→ **文本管不住，改由工具调度层强制执行**。
  - **判定原理**：`dsh-agent-loop` 先 append 持久事件 `tool/call`，再进入 `dsh-tools` 的 dispatch（`tools/pre-execute`）；因此门内看到「当前 turn 内 `tool/call` 恰好 1 个」= 本次即该 turn 首个工具调用。
  - **安全设计**：整段 try/catch，取不到 `exec.agent.session.snapshotEvents()` 等任何异常形态一律 `next()` 放行 —— 判定失效只会"门不生效"，**不会拦正常工作**。
  - **开关**：插件 config `enforceFirstTodoWrite: false` 可关闭（默认开启）。
- 🔴 **修复：package.json 中文编码损坏**。上一版（0.12.1）用 PowerShell `Get-Content -Raw`（按 GBK 解码）+ `WriteAllText`（UTF-8 写）改版本号 → 中文 description 全变乱码且引号被截断 → **JSON 非法、`node --check` 报 `ERR_INVALID_PACKAGE_CONFIG`**。已从 `package.json.bak-20260914` 恢复并用 **Python `json`（UTF-8 显式）** 重写（现 1506 B，合法）。损坏副本留存 `package.json.broken-20260917` 供对照。
  - **教训（通用）**：改含中文的 JSON/配置文件**一律用 Python `io.open(..., encoding="utf-8")` + `json`**，**禁止** PowerShell `Get-Content -Raw` + `WriteAllText` 组合阅读写回（编码不一致必坏）。
- 备份：`lib/index.js.bak-20260917-todogate`。
- 生效：host half 改动需**重启 DSH** 后加载。

## v0.12.1（2026-09-17）— 胶囊展开不再只有数字

- 🔴 **修复：胶囊（capsule）模式在无「进行中」任务时只显示裸数字**（用户实测反馈："展开的胶囊不显示待办的具体事项内容只有数字"，表现为 `待办 4/5`）。根因：`lib/client.js` 胶囊 sub 文本三级逻辑只认 `in_progress`（运行中任务），当清单为「全部 completed + 部分 pending」时取不到运行任务 → 回退成 `待办 N/M`。
- 修复：新增 **pending 兜底**——胶囊文本三级优先：①有进行中 → `▶ 任务文本`；②无进行中但有 pending → `○ 首个待办文本`；③全部完成 → `✓ 全部完成 N/N`。数字仍保留在胶囊左侧 label（`4/5`），不再出现"只有数字没有内容"。
- 备份：`lib/client.js.bak-20260917-capsule415`。验证：`node --check` 通过 + 复现脚本三例通过（`repro-415.js`）。
- 生效：client-plugin HMR（需 `pnpm run dev:web` 在跑）或刷新/重启 DSH。

## [Unreleased] - 2026-09-17（本地改动，未发布）

- 🔴 注入纪律新增第 6 条「正文待办必入清单」（用户强制）：回复正文出现「待办／待审批／还没弄的／未完成／后续要」事项，必须同轮同步追加进 todo 清单，禁止只写正文不进清单；正文待办与 todo 清单必须一致。背景：2026-09-17 实测正文列 3 项待办未入清单（agent 执行疏漏）→ 用户要求强化到插件本体而非技能层。
- 备份：`lib/index.js.bak-20260917-todo6`。

## v0.12.0（2026-09-14）— 三球统一 128 皮肤系统

- 新增共享皮肤目录 `window.__DSH_BALL_SKINS`（与 dsh-skill-browser / dsh-font-enhancer 同一份目录）：128 款皮肤 = 审定方案 01-128（20 招牌特效 + 8 克制精选 + 100 中国传统色单色相）。
- 🎨 皮肤菜单重构：按 分组（招牌特效/克制精选/浓郁深底/尘埃灰调/柔光深底/中性点缀/浅色纸面/经典）分组展示，带色点预览，可滚动。
- 三球同步：共享 localStorage 键 `dsh-ball-skin`，任一处切换（Todo 面板 🎨 / 技能球面板设置 / 字体球面板 / DSH 设置页「悬浮球导航」下拉）三球+面板 UI 颜色一起换。
- 面板全面皮肤化：背景/边框/文字/状态色/进度点/皮肤菜单全部跟随当前皮肤（旧 6 皮肤保留在「经典」分组，选经典时本球回到旧版外观）。
- 兼容：旧 `dsh-tfb-theme` 键保留；`data-tfb-theme` 委托同时接受经典与 128 皮肤 id；轮询安全网同时盯共享键。
- 原版保留：Todo 球 6 款旧皮肤在 🎨 菜单「经典」分组；技能球（原版星云紫）与字体球（原版暖极光）各加「原版（仅本球）」选项——选中回到原始外观，切任意 128 皮肤即恢复三球统一；在 DSH 设置页全局换肤会自动清除原版标记。

## [0.11.1] - 2026-09-13

> Maintenance release: typography cleanup only. No behaviour, API or UI change
> of any kind — the shipped `lib/client.js` is the same program with the
> whitespace residue of the 0.11.0 scripted edits taken out.

### Fixed

- **Header comment reported the wrong version** (`lib/client.js`, top-of-file
  banner). The banner still said `v0.9.1` after the package had moved through
  0.10.0 and 0.11.0; it now reads `v0.11.1`. Comment text only — nothing here
  is read at runtime.

### Changed

- **Blank-line residue compressed** (`lib/client.js`). The scripted edits that
  produced 0.11.0 (Plan-A9 / A10 / A11) left 47 stray blank lines behind: 43
  inside `renderList()` — one between every statement, and even between the
  continuation lines of a shared comment — 2 whitespace-only lines inside the
  `buildUI()` panel-markup concatenation, and 2 extras in a triple blank run
  between `renderList()` and `renderPinned()`. Blank lines 104 → 57,
  trailing whitespace 2 → 0, and no blank run longer than a single line is left.
  The surviving blank lines are the 57 that separate top-level declarations and
  the comment-led groups inside `buildUI()` — the file's original style.
- **Two-statement lines split** (`lib/client.js`). Three lines each carried two
  statements: `ui.ctitle.textContent = …` followed by the `ui.capCur` caption
  update (Plan-A11), `ui.pinSec = …` followed by `ui.capCur = …`, and
  `e.stopPropagation();` followed by `var li = …`. Every statement now owns
  its line.
- **Leftover empty CSS element removed** (`lib/client.js`, `cssText()`). The
  column-caption edit left an `""` element in the shared CSS rule array, which
  joined into a stray empty line in the generated stylesheet. The element line
  is gone; the surrounding rules are byte-identical.
- **Zero semantic change, verified mechanically.** A whitespace-insensitive
  token comparison of `lib/client.js` before and after (code tokens, string
  literals and comments kept separately) shows exactly two differences: the
  header version text and the deleted `""` CSS element. `node --check` passes,
  and both regression harnesses are unchanged — `dev-verify-refresh.cjs`
  14/14 and `dev-verify-merge.cjs` 59/59.

## [0.11.0] - 2026-09-13

> Client-half release. Pinned (📌) sessions now render exactly like the current
> view — one shared history renderer, per-session fold state, per-session
> controls — and the panel gained a two-column layout switch with captions.

### Fixed

- **One shared history renderer for current and pinned lists**
  (`lib/client.js`, `historySectionHtml(sid, list)`, Plan-A9). Pinned sessions
  used to carry their own copy of the fold logic (Plan-A8) which had no
  `🧹 Clear all history` row and no `♻️ Restore all hidden history` row. Both
  list kinds are now produced by the same function, so the pinned panel and
  the current panel are the same experience by construction, not by
  duplication.
- **Snapshot / history split ignores the hidden filter**
  (`lib/client.js`, `snapshotRowsOf()` + `historySectionHtml()`). The split
  was taken on the already filtered list, so hiding one snapshot row pulled an
  archived row up into the flat area and shifted every fold boundary. The raw
  (unfiltered) list is now cut at `snapLen` first and each part is filtered
  afterwards — fold counts and boundaries are stable while you hide rows.
- **Fold state is per session** (`lib/client.js`, `historyOpen` /
  `historyOpenOpen` became sid-keyed maps). Expanding "已完成历史" in one
  conversation no longer expands it in every other one; the pinned panels and
  the current panel now share the same per-sid buckets (the Plan-A8
  `pinnedHistOpen` / `pinnedOpenHistOpen` maps are gone).
- **Fold / 🧹 / ♻️ controls carry the session they belong to**
  (`lib/client.js`, `actionSid()` + `data-ownsid`). Now that one renderer serves
  both list kinds, every action row is tagged with the sid it was rendered for
  and the dispatcher resolves it (`data-ownsid` → legacy `data-sid` → the
  current session as the last fallback), so a control inside a pinned panel can
  never act on the current list. `ACT_ALIAS` maps the legacy Plan-A8 action
  names onto the unified ones, so nothing that used to work stops working.
- **Pinned header counts report the current plan only**
  (`lib/client.js`, `countsOf(snapshotRowsOf(sid))`). The pinned row's
  done/total previously folded archived history into the numbers, breaking the
  statistics rule established in 0.10.0.

### Added

- **Panel layout switch (⇄)** (`lib/client.js`, Plan-A10). A new ⇄ button in
  the panel header toggles between the stacked layout (current list above,
  pinned sessions below) and a side-by-side layout (left column = current
  list, right column = pinned sessions). The choice is persisted in
  `localStorage["dsh-todo-float-ball-layout"]`, restored on load, and the
  panel repositions itself after the switch.
- **Column captions in the side-by-side layout** (`lib/client.js`, Plan-A11).
  Each column gets a caption line: the left one shows the current
  conversation title (`▸ <title>`, kept in sync with the header title), the
  right one shows `📌 固定会话`. In the stacked layout the captions are hidden,
  so nothing changes there.

### Changed

- `package.json` version 0.10.0 → 0.11.0.
- Client-half changes only; the host half (`lib/index.js`,
  `cordis.patch.yml`, discipline injection, health routes) is unchanged.
- `lib/client.js` is stored with LF line endings from this release (it matches
  the byte-for-byte copy that actually runs here); no content change beyond
  the fixes above.
- Internal cleanup: the click dispatcher no longer carries an empty duplicate
  `copyItem` branch that appeared while this batch was in flight (it never
  shipped in a release; no user-visible effect).
- The `lib/client.js` header comment still reads `v0.9.1` (cosmetic drift; the
  authoritative version is `package.json`, and this file is published exactly
  as deployed).
- Regression baseline at release time: `node --check` clean, the local
  DOM-stub probes passed 14/14 (refresh) and 59/59 (history merge / fold /
  cleanup / restore) checks.

## [0.10.0] - 2026-09-13

> Local-only release. A major client-half UX overhaul around session history:
> merged snapshots no longer wipe older todos, the ball's counters now mean
> "the current plan", and everything older is an archived, foldable,
> cleanable, restorable, copyable layer that never leaks into the numbers.

### Fixed

- **History merge — old tasks no longer disappear** (`lib/client.js`,
  `setSessionTodos`). Snapshots were merged into history by replacing the
  per-session bucket with the newest snapshot wholesale, so any task absent
  from the new snapshot vanished from the panel. A snapshot is now stored as
  the leading `snapLen` items of the bucket and previous records whose items
  are not contained in the new snapshot are appended after it — the current
  plan always renders first and intact, older items survive as archive rows
  and are never resurrected into the live counts. This also root-fixes the
  user-reported regression introduced by the 0.9.1 removal of the
  monotonic-progress guard (a legitimate "fewer done items" snapshot used to
  erase history; it now simply re-defines the snapshot prefix).
- **Statistics — the ball counts only the current plan** (`lib/client.js`,
  `snapshotList()` + all render paths). Ball-face `done/total`, the progress
  ring, the header summary, and the "N items left" notice all previously
  counted merged history rows, so finished archive entries inflated the
  numbers and the ring never returned to 0/0 after a plan was replaced. All
  four now read exclusively the latest snapshot; history is a pure archive
  with no effect on any counter.
- **2s safety-net poll no longer undoes user hides** (`lib/client.js`).
  Signature dedup moved ahead of the visibility filter application, so the
  periodic `syncFromSessions()` refresh can no longer resurrect rows the
  user hid a second earlier.
- Removed the panel-footer recommendation line for the third-party plugin
  `dsh-client-auto-continue` (user request: no third-party plugin ads).

### Added

- **Per-row hide (✕)** (`lib/client.js`, `HIDE_KEY`). Every history row gets
  an ✕ button (shown on hover) that hides it at the display layer only.
  Hidden ids are stored per session in
  `localStorage["dsh-todo-float-ball-hidden-v1"]`; the data layer, the
  signature and the merge logic see zero difference.
- **Independent history fold rows** (`lib/client.js`, Plan-A3/A3.1). Two
  separate collapse rows — `▾ Completed history (N)` and
  `▸ Abandoned history tasks (M)` — each counted from its own status set and
  collapsed by default; the latest snapshot always renders fully expanded.
  The per-session bucket gained a `snapLen` field to mark the snapshot
  prefix (also used by the statistics fix above).
- **Batch cleanup (🧹)** (`lib/client.js`, Plan-A5). Each fold row carries a
  🧹 button that hides everything in that fold, plus a
  `🧹 Clear all history (X)` row that hides both folds at once.
- **Row copy button (📋)** (`lib/client.js`, Plan-A6). Every row gets a 📋
  button that copies the full task text from a `data-copy` attribute — not
  the 80-char display truncation — via `execCommand('copy')` first with a
  clipboard-API fallback, and gives a real ✓/⚠ feedback.
- **One-click restore (♻️)** (`lib/client.js`, Plan-A7). A
  `♻️ Restore all hidden history (X)` row appears only while at least one
  row of the session is hidden and unhides everything at once (the inverse
  of ✕/🧹).
- **Pinned sessions: per-row hide without cross-session leaks**
  (`lib/client.js`, Plan-A2.2). Rows inside a pinned (📌) session list can be
  hidden independently: pinned `<ul>`s carry a `data-ownsid` attribute and
  `sessionTodosVisible()` filters per owning session, so a hidden id stored
  under session A can never hide a row rendered for session B.

### Changed

- `package.json` version 0.9.1 → 0.10.0.
- Client-half changes only; the host half (`lib/index.js`,
  `cordis.patch.yml`, discipline injection, health routes) is unchanged.
- The `lib/client.js` header comment still reads `v0.9.1` (cosmetic drift;
  the authoritative version is `package.json`).

## [0.9.1] - 2026-09-12

> Local-only release. Fixes the two ways the ball could sit on stale todo data,
> and makes the plugin usable straight after install with no configuration step.

### Fixed

- **Refresh defect 1 — the progress-regression guard is gone**
  (`lib/client.js`, `setSessionTodos`). `todo_write` is a whole-list
  replacement, so a fresh snapshot may legitimately carry FEWER completed items
  than the previously rendered one (list re-organised, a status re-adjusted, an
  item re-opened, a round rewriting the plan). The old plan-aware monotonic
  guard compared done-counts within an identical content set and silently
  discarded those snapshots as "stale", which is exactly why the ball kept
  showing outdated progress. A new snapshot now always wins; the existing
  signature (`status|content` join) check remains the only dedupe, so an
  unchanged payload still costs nothing.
- **Refresh defect 2 — the 2s watcher now pulls todo data**
  (`lib/client.js`, `watchBallVisibility`). The interval only refreshed ball
  visibility and the theme, never the todos: if the
  `ctx.sessions.list.subscribe()` callback stopped firing (shell re-render,
  dropped projection frame, remount), the ball stayed on stale data until a
  manual page reload. `syncFromSessions()` is now called from that tick as a
  safety net. It stays cheap by construction: `setSessionTodos()` returns early
  on an identical signature and `syncFromSessions()` only re-renders when
  something actually moved (`setSessionTodos` now reports whether it accepted a
  snapshot).

### Added

- **Install-and-go defaults** (`lib/client.js`: `DEFAULTS` + `getCfg` /
  `peekCfg` / `ensureDefaultCfg`). Preferences live in `localStorage`, which is
  per-origin — a fresh install, a new profile, a cleared browser profile, or a
  changed port all start empty and used to require re-configuring by hand. Every
  switch now carries a code default, seeded into `localStorage` once on first
  run so the value also stays visible and editable afterwards:

  | Key | Default |
  |---|---|
  | `dsh-tfb-ball-visible` | `1` (always visible) |
  | `dsh-tfb-theme` | `graphite` |
  | `dsh-todo-float-ball-capsule` | `0` (round ball, not pill) |
  | `dsh-todo-float-ball-pos` | bottom-right for the current viewport |

  `injectDiscipline` (host-side prompt section) already defaulted to `true` and
  is unchanged. Seeding only ever writes an ABSENT key — an existing user's
  stored choice is never overwritten (covered by a regression test). The seeded
  position is clamped into the viewport, and the restore path still falls back to
  the CSS default when a stored point no longer fits, so a stale seed cannot park
  the ball off-screen.

### Changed

- `lib/client.js` header comment `v0.3.0` → `v0.9.1` (it had drifted from
  `package.json` while the data layer was rebuilt on the official `sessions`
  service; the historical `v0.3.0 —` note below it is kept intentionally).
- Theme handling collapsed onto one `isTheme()` predicate and `getCfg`, replacing
  three copies of the same skin whitelist (`loadTheme`, `setTheme`,
  `applyThemeNow`).
- `package.json` version 0.9.0 → 0.9.1.

### Verified

- `node --check lib/client.js` passes; the file stays UTF-8 **without BOM**
  (BOM is what makes DSH report `Unexpected token 'ï¿½'`).
- New `dev-verify-refresh.cjs` (run: `node dev-verify-refresh.cjs lib/client.js`)
  drives the real browser bundle through its `__ModuleLoader__` factory under a
  DOM/localStorage stub: 14/14 checks pass on 0.9.1, while the same probe on the
  pre-0.9.1 build fails exactly on the two refresh defects and the missing seeds
  (7/14) — so the tests demonstrably detect the bugs they fix. It also asserts
  that stored preferences are never overwritten by the seeding.
- `injectDiscipline` (host prompt section) is unchanged and still `true` in
  `cordis.patch.yml`.

### Notes

- Client-half changes only (`lib/client.js`); the host half (`lib/index.js`,
  the discipline prompt section and the loopback health routes) is untouched.
- `syncFromSessions()` gained a `currentSessions` null-guard, because the 2s
  watcher now calls it unconditionally even when the sessions service is absent.


## [0.9.0] - 2026-09-10

> Local-only release (not published to npm yet). Adds an optional, ON-by-default
> system-prompt injection so the todo rules are resident in every session even
> when the `todo-show-discipline` skill is never loaded.

### Added

- **Host half now injects a "todo discipline" system-prompt section**
  (user request: the todo 铁律 kept failing because skills are loaded on demand —
  a session that never loads the skill never carries the rules). `lib/index.js`
  adds `systemPrompt` to `inject` and registers
  `ctx.systemPrompt.section({ name: "todo-discipline", order: 190, text })`,
  disposed through `ctx.effect(...)` exactly like `dsh-taskboard`'s protocol
  section (`order: 180`). Order 190 keeps the two work-discipline blocks
  adjacent inside the built-in policy band (`DEPLOYMENT_PERSONA=0` →
  `PLAN_POLICY=500`) and leaves 181..189 free for future sections.
  The injected text is 362 characters (187 CJK) and carries only the 5 hardest
  rules — the long-form rules stay in the `todo-show-discipline` skill.
  Works on both the desktop and the web profile, and across presets, because it
  is a plugin/host capability rather than a skill.
- **Config switch `injectDiscipline` (default `true`)**: set
  `config: { injectDiscipline: false }` on the plugin's bundle-patch row to skip
  the section entirely (no empty-text section is registered). Only an explicit
  boolean `false` disables it. Ships as `config: { injectDiscipline: true }` in
  `cordis.patch.yml`.
- `dev-verify-inject.cjs`: offline verifier that loads the real ESM host half and
  drives `apply()` with a fake cordis context — asserts exports, inject list,
  section name/order/text budget, the on/off switch behaviour, and that both
  loopback health routes still register and answer 200/403.

### Changed

- `package.json` version 0.8.0 → 0.9.0 (local build ahead of the published
  0.8.0, so a plugin-manager "update" cannot silently downgrade it).

### Unchanged (verified)

- `lib/client.js` display logic untouched; `/dsh-todo-float-ball/health` and
  `/dsh-todo-float-ball/client-alive` behaviour and the loopback-only guard
  unchanged.

## [0.8.0] - 2026-09-08

> Published: 2026-09-08. Repository first created 2026-09-06 (v0.1.0 skeleton); v0.8.0 ships six skins, multi-session monitoring, inline rename, capsule mode and durable persistence.

### Added

- **Nebula triple-variant** (user: 都保留 — keep all three texture
  proposals): the 🎨 picker now offers SIX skins —
  🌌 星云·流光 (A, current), 🌟 星云·宝石 (B, gemstone depth),
  🌙 星云·顶弧 (C, crescent top-glow), 💎 石墨版, 🔵 蓝宝石版,
  🧊 玻璃版. B/C keep the opaque-dark base (background-independent),
  rim flow, breathing, amber in-progress and per-status tints.

### Reverted

- Glass-panel experiment (user: text hard to read) — the expanded panel
  stays on the original dark translucent style.

## [0.7.7] - 2026-09-08

### Changed

- **Nebula skin now uses an OPAQUE dark base** (user request: 深浅背景观感
  一致): all four status gradients were semi-transparent and looked
  different on light vs dark backgrounds — they are now fully opaque
  (black base + teal/amber/mint/ice nebula tints), rendering identically
  on any background. The rim flow + breathing animations are unchanged.

## [0.7.6] - 2026-09-08

### Changed

- **Panel is now frosted-glass translucent** (user request: 字体背景透明):
  background 68% opacity + 28px backdrop blur with saturate boost — the
  DSH interface shows through softly in both dark and light themes.
- **Balls get a subtle outline** (1px translucent white): clean silhouette
  on any background; on dark it reads as a gem edge, on light it keeps
  the dark balls from looking like flat blobs.

## [0.7.5] - 2026-09-08

### Fixed (ecosystem compatibility hardening)

- **悬浮球导航 shows the SAME interface no matter which balls are
  installed** (ecosystem spec): the three visibility toggles are ALWAYS
  displayed; a ball that is not installed shows its toggle grayed-out
  with "（未安装）" instead of disappearing — installing a sibling later
  makes its toggle active automatically.
- **Uninstall safety net**: if dsh-skill-browser (the section provider)
  is removed while the Todo ball was hidden, the ball would be stuck
  invisible with no way back — `applyBallVisibility` now detects the
  provider is gone and shows the ball again.
- The shared section's 🎯 reset and rec-badge detection tolerate any
  install combination (null-guarded DOM probes; todo ball resets through
  its Shadow DOM).

## [0.7.4] - 2026-09-08

### Fixed

- **Ball size parity, take two**: the progress ring now uses the same
  1px outer overhang as the skill orb's rim (was 2px), so the visual
  diameter matches the skill-browser ball exactly at 46px+1.

### Changed (dsh-skill-browser shared section)

- 🎯 button text: "所有悬浮球回到右下角" (was 双球 wording).
- Usage notes updated: three-ball visibility control (skill / font /
  todo, all shown by default on fresh install); Todo skin switching
  happens inside the todo panel via 🎨 (星云 / 石墨 / 蓝宝石); reset
  returns ALL balls to the bottom-right.

## [0.7.3] - 2026-09-08

### Fixed

- **Ball visual size now matches the skill-browser orb**: the progress
  ring's `inset:-4px` overhang made the ball look ~54px despite the 46px
  body — ring now hugs the ball edge (inset:-2px).

### Added

- **Collapse refreshes the whole plugin UI** (font-enhancer pattern):
  folding the panel rebuilds the UI after 120ms, so theme/structure
  changes apply immediately on collapse — same behavior as the font
  plugin's reload-on-collapse.
- **Three-ball reset**: the shared settings section's 🎯 reset button now
  also returns the TODO ball to the bottom-right default (clears its
  position memory + DOM reposition, no restart) — skill + font + todo
  balls all reset together.

## [0.7.2] - 2026-09-08

### Changed

- **Ball size unified with the skill-browser orb**: 46px on all skins
  (was 52px nebula / 56px others).
- **Nebula skin motion fix** (user: the up/down flowing band covered the
  text): the band layer is removed; the rim light now circles the OUTER
  edge only (skill-orb style rimSpin, faster while in progress) — text
  stays clear. In-progress nebula tint is amber, matching the other
  skins.

### Added

- **🎯 一键归位** button in the panel footer: instantly moves the ball
  back to the bottom-right default corner and clears the saved position
  (no restart needed) — mirrors the skill-browser's reset button.

## [0.7.1] - 2026-09-08

### Changed

- **Ring skin removed** (user: it looked the same as graphite): the picker
  now offers three skins — 🌌 星云版 / 💎 石墨版 / 🔵 蓝宝石版; any
  previously-saved "ring" value falls back to graphite.

## [0.7.0] - 2026-09-08

### Added

- **Fourth skin: 🔵 蓝宝石版 (blue)** — deep-blue gem base with a blue
  glow and blue progress ring, the early blue version brought back as a
  first-class option. The 🎨 picker now lists four skins:
  🌌 星云版 / 💫 环版(粗环) / 💎 石墨版 / 🔵 蓝宝石版.

### Changed

- **Ring skin visually distinct from graphite** (user: they looked the
  same): the ring skin now shows a THICK (9px) glowing progress ring with
  a stronger drop-shadow, clearly different from the thin graphite ring.
  The skin renderer was refactored into per-skin rule blocks (kept the
  same public behavior; status variants + ring/band/rim per skin).
- **Open/close triggers a theme refresh** (mirrors the font plugin):
  expanding AND folding the panel re-applies the current skin, so any
  theme change is picked up on open/close instead of only on the 2s poll.

## [0.6.9] - 2026-09-07

### Changed

- **Skin picker is now an explicit menu** (user request instead of the
  invisible cycling): clicking 🎨 in the panel header opens a dropdown with
  the three skins (🌌 星云版 / 💫 环版 / 💎 石墨版), the current one marked
  with a ✓ highlight; picking one switches instantly and updates the
  highlight. Clear, visible feedback on every click.

## [0.6.8] - 2026-09-07

### Changed

- **Round ball shows only progress** (user requirement): the ball face is
  just `done/total` (or ✓ when all done) — the task-content sub-line is
  no longer rendered in round mode, since it never fit.
- **Capsule text scrolls**: overflowing task names in capsule mode
  ping-pong horizontally (measured marquee — the shift distance is
  computed from the actual overflow, capped by animation, static when it
  fits).

## [0.6.7] - 2026-09-07

### Changed

- **Skin switching moved into the ball's own panel** (user decision after
  the settings-slot buttons proved unreliable): the panel header now has a
  🎨 button between 📌 (pin) and ✕ (close) that cycles
  🌌 nebula → 💫 ring → 💎 graphite → 🌌, rebuilding the shadow stylesheet
  in place — 100% native events inside our own Shadow DOM, nothing can
  break it. The choice persists via the same `dsh-tfb-theme` key.
- The settings section keeps only the Todo promotion row in the shared
  "推荐插件" list (the unreliable in-settings skin buttons are removed).

## [0.6.6] - 2026-09-07

### Fixed

- **Skin switcher buttons now actually clickable** (second attempt, root
  cause confirmed): React synthetic events AND ref callbacks are both
  unreliable inside the settings section slot. The three skin buttons are
  now plain `data-tfb-theme` attribute buttons; the plugin delegates at
  the DOCUMENT capture phase (`installThemeDelegation`) — immune to any
  re-render, fires before anything can stopPropagation.

### Changed

- The Todo promotion + skin switcher moved INTO the shared "推荐插件"
  list (all four sibling plugins now listed together: font / skill
  browser / lightbox / todo ball) instead of a floating block.

## [0.6.5] - 2026-09-07

### Added

- **Third skin: 💫 环版 (ring)** — the 0.6.0 style restored as a first-class
  option: dark-gem base with a THICK glowing conic progress ring around the
  ball (done/total arc, amber while active, mint with strong glow when all
  done, ice-blue when pending-only). The switcher in the shared "悬浮球
  导航" section now offers all three skins:
  - 🌌 星云版 (nebula) — skill-orb clone, flowing bands + rotating rim;
  - 💫 环版 (ring) — dark gem + thick progress ring;
  - 💎 石墨版 (graphite) — v0.5.1 dark gem + thin progress ring.

## [0.6.4] - 2026-09-07

### Fixed

- **CRITICAL: newly assigned plans were silently rejected** (user bug
  report: "todo 显示均已完成，没有我安排的新增任务"):
  - the v0.6.1 monotonic guard compared raw completed counts, so a genuine
    NEW plan (whole-list replacement starting at 0 done) was misjudged as
    a stale snapshot and dropped — the ball stayed stuck on the old
    "all done" list;
  - the guard is now **plan-aware**: it only applies within the SAME plan
    (identical content set — progress within one plan must not regress);
    a different content set is a new/edited plan and is always accepted;
  - the persisted-record restore applies the same plan-aware rule (a
    different plan on disk never overrides the live one).

### Changed

- Skin buttons in the shared settings section now bind native click
  listeners via React refs (the slot's synthetic events were unreliable —
  user-reported "切换按钮点击不了").

## [0.6.3] - 2026-09-07

### Fixed

- **Skin switching now works reliably** (user-reported: buttons had no
  effect):
  - root cause 1: the visibility/theme watcher self-expired after ~20
    minutes (tries cap), so after that the localStorage key was written
    but never read again — the watcher is now permanent;
  - root cause 2: polling alone meant up to 2s latency; the plugin now
    exposes `window.__dshtfbApplyTheme()` and the shared settings buttons
    call it synchronously on click — the skin swaps instantly.

### Added

- **Dual skin with a switcher in the shared settings section** (user
  request: keep the previous skin too):
  - 🌌 **星云版 (nebula)** — the skill-orb clone from 0.6.2 (default);
  - 💎 **石墨版 (graphite)** — the v0.5.1 dark-gem style with the thin
    progress ring, preserved as a first-class option;
  - the switcher lives in the shared "悬浮球导航" section next to the Todo
    toggle (provided by dsh-skill-browser); picking a skin writes
    `dsh-tfb-theme` to localStorage and the ball hot-swaps within ~2s —
    the shadow stylesheet is rebuilt in place, no reload needed;
  - both skins keep the four status tints (teal idle / amber active /
    mint done / ice pending) and the per-status list text colors.

## [0.6.2] - 2026-09-07

### Changed

- **Orb visuals cloned from the skill-browser ball, hue-shifted to the
  todo teal identity** (user request: "和他一样呢换个颜色"):
  - nebula-body radial gradient (bright highlight → teal nebula → deep
    space rim) exactly mirroring the skill orb's structure;
  - flowing nebula bands (bandFlow) + rotating conic rim light (rimSpin,
    7s; amber status spins faster at 2.6s) + breathing pulse (orbBreathe)
    + glowing face text (dsbGlow-style keyframes) — the full five-piece
    skill-orb motion stack, now on the todo ball;
  - status variants are full nebula re-tints, not overlays: amber nebula
    + fast rim while work is in progress, mint nebula + extra glow when
    everything is done, ice-blue nebula for pending-only, teal at idle;
  - hover scale-up (1.08) like the sibling orbs. The thin progress ring
    from 0.6.0 is kept underneath the rim (done/total arc).

## [0.6.1] - 2026-09-07

### Fixed

- **Durable cross-update record survival (user clarification on "跨轮次")**:
  the checklist and its COMPLETED history now survive every kind of update,
  not just turn resets:
  - every accepted snapshot is persisted to localStorage per session
    (debounced 400ms);
  - on startup / page refresh the persisted record is restored, taking
    whichever side is strictly further along (progress score: done count →
    total → recency) — a page reload can no longer drop completed items;
  - a monotonic guard rejects incoming snapshots that would drag the
    record backward (fewer completed items with an equal-or-larger total,
    e.g. a stale polling snapshot), while still accepting genuine plan
    rewrites (tasks added or total shrunk).

## [0.6.0] - 2026-09-07

### Fixed

- **Sticky checklist (requirements 1/2/5)**: the host resets the todos
  projection to `null` at every `turn/start`, which previously wiped the
  ball the moment a new reply began. The last known list is now kept
  per-session until a real `todo_write` snapshot overwrites it — the
  checklist and progress never blink away mid-conversation, across turns,
  and completed items stay visible the whole time.

### Added

- **Progress ring + flow effects (requirement 7, skill-orb style)**:
  - a conic-gradient ring around the ball visualizing done/total (e.g.
    1/5 → 20% arc), rotating amber flow while work is in progress and a
    full mint ring with glow when everything is done;
  - the face label (1/5 or ✓) now carries a matching glow;
  - when items remain, the panel shows a hint pointing to
    `dsh-client-auto-continue` as the driver for continuous thinking (this
    plugin is a read-only monitor and never sends messages itself).

## [0.5.1] - 2026-09-07

### Changed

- **Settings centralized into the shared "悬浮球导航" section** (per user
  request): the ball's show/hide toggle now lives in the
  dsh-skill-browser-provided settings section (which already controlled the
  font ball the same way), alongside a promoted entry for this plugin with
  a Star link. This plugin no longer registers its own settings section;
  `exports.inject` is back to `["sessions"]` and `dsh.client.inject` back
  to just `@deepseek-ai/dsh-client-runtime` — **no host restart needed**
  when upgrading to 0.5.1 (a page refresh suffices).

### Fixed

- **Theme aligned with the sibling balls** (user request): the ball base is
  back to the same dark-gem gradient as font-enhancer / skill-browser;
  only the accent glow + ball-face text color differ (teal), with status
  colors amber (in progress, pulsing) / mint (done) / ice blue (pending).
  Per-status list TEXT colors are kept: amber semibold for in-progress,
  gray-green strikethrough for completed, light gray-blue for pending.

## [0.5.0] - 2026-09-07

### Added

- **DSH settings-page section (悬浮球设置)** — same official
  `settings.section` slot mechanism as the skill-browser and
  font-enhancer balls:
  - show/hide toggle for the ball (persists in localStorage; the panel can
    be re-enabled from settings if hidden);
  - a "floating-ball family" list promoting the four sibling plugins
    (font-enhancer / skill-browser / chat-image-lightbox / this one) with
    Star links;
  - registration follows the four verified requirements: official client
    dependencies declared in `dsh.client.inject` (requires a host restart
    when upgrading), pure-array `exports.inject`, no effect-wrapping, and
    a hooks-free React component.
- **New teal-gem theme** — distinct from the skill browser's blue-purple
  nebula orb and font-enhancer's graphite gem, same radial-gradient glass
  language:
  - ball states: teal (idle) / amber pulsing (in progress) / mint (all
    done) / ice blue (pending only), each with matching glow;
  - per-status TEXT colors in the list: in-progress = bright amber
    (semibold), completed = gray-green strikethrough, pending = light
    gray-blue — no more uniform white;
  - panel border/header rule tinted teal to match the ball.

## [0.4.0] - 2026-09-07

### Added

- **Inline conversation rename from the ball**:
  - click the conversation title in the panel header (or the ✏️ button on a
    pinned row) to edit its name in place — Enter commits, Esc cancels;
  - goes through the official session rename API (`session.rename` from
    `dsh-client-runtime`), so the change is the same as renaming the
    conversation in DSH itself: the sidebar, the projection store and the
    ball all update together;
  - works on the current session and on pinned sessions.

## [0.3.0] - 2026-09-07

### Fixed

- **Data layer rebuilt on the official `sessions` service** (the root fix):
  - previous versions tapped `window.fetch`/`WebSocket`, but DSH Desktop's
    connection runs through the shell's `__DSH_TRANSPORT__` (Electron
    `net.fetch` + renderer access header) — page-level taps never saw a
    single frame, so the ball only ever showed collapsed-panel skeleton
    placeholders and never followed session switches;
  - now the plugin injects the official `sessions` service (provided by
    `dsh-client-runtime`) and reads its list snapshot directly: every
    session's `projectionValues.todos` and `displayTitle`, plus the current
    session id and a subscribe() — zero interception, host-computed data;
  - session switching now follows instantly (the snapshot's `current` field
    is the authoritative active-session signal);
  - pinned conversations read real per-session projection data instead of
    guesses;
  - the DOM observer remains as a fallback only when the sessions service
    is unavailable; collapsed-count skeletons are now clearly marked and
    never overwrite real data.
- Requires `dsh.client.inject: ["@deepseek-ai/dsh-client-runtime"]` — a
  host restart is needed when upgrading from <= 0.2.0.

## [0.2.0] - 2026-09-07

### Added

- **Multi-session monitoring**:
  - the ball now follows the active conversation automatically — every
    projection frame carries `sessionId`, and the most recently seen session
    wins (title frames update session awareness too, so even conversations
    without todos reset the ball correctly);
  - conversations can be **pinned** from the panel (📌 button): pinned lists
    keep monitoring across session switches, are listed in a "pinned"
    section with live status dots (orange pulse = in progress, green = all
    done), expand inline to show the full list, and can be unpinned;
  - the pinned list persists in `localStorage`; conversation titles come
    from the `title` projection frames;
  - when the current session has no todos but a pinned one is running, the
    ball surfaces a "📌 in progress" hint instead of going fully idle.
- Panel header now shows the current conversation's title.

## [0.1.0] - 2026-09-06

### Added

- Persistent draggable floating ball showing the current session's `todo_write`
  progress (`done/total` + active task content).
- Click-to-toggle task panel with per-status colored items
  (✓ completed / ▶ in progress / ○ pending) and `Esc` to fold.
- Dual-channel data sync:
  - `MutationObserver` over the official todo panel (`[data-testid="todo-panel"]`),
    including localized count-label parsing for the collapsed state;
  - passive projection-frame inspection via wrapped `window.fetch` and
    `WebSocket.prototype.onmessage`.
- Shadow DOM style isolation (`all:initial`).
- Position persistence with viewport clamping; Electron-safe mount on `<html>`.
- Loopback-only host health route `/dsh-todo-float-ball/health`.
