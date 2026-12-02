# YCloud WebSocket 调试器

用于本地监听普通页面、Web Worker 与 SharedWorker WebSocket 消息的 Chrome 扩展。调试期间在目标运行环境登记连接实例，供抓包记录与模拟操作对应。抓包不改变业务消息传递或业务页面存储，捕获记录只保存在扩展自身的 IndexedDB。

[中文更新日志](CHANGELOG.zh-CN.md) · [English changelog](CHANGELOG.md)

## 本地安装

1. 打开 Chrome 的扩展程序页面：chrome://extensions。
2. 打开右上角的“开发者模式”。
3. 点击“加载已解压的扩展程序”。
4. 选择 `bun run build` 生成的 `.output/chrome-mv3` 目录。
5. 打开使用 WebSocket 的业务页面，再点击工具栏中的扩展图标。

Chrome 会显示调试器相关提示，这是 chrome.debugger 权限的正常安全提示。关闭
Inspector 页面约 5 秒后，扩展会主动断开全部调试目标；重新打开页面会再次扫描。

## Firefox 本地验证版

运行 `bun run build:firefox`，在 Firefox 140 或更高版本的 `about:debugging#/runtime/this-firefox` 页面点击「临时载入附加组件」，选择 `.output/firefox-mv3/manifest.json`。在要调试的标签页点击工具栏图标，允许访问该站点，再在业务页面建立或重建连接。关闭 Inspector 即结束监听。

Firefox 版展示当前标签页的新 WebSocket，以及调试期间从同源 HTTP(S) JavaScript 响应启动的 Dedicated Worker 和 SharedWorker 的文本收发。SharedWorker 可以有多个标签页客户端，按实际连接实例显示一次。模拟面板支持真实发送、真实关闭和向应用监听器分发接收、错误、关闭事件。模拟需要 HTTPS 或 localhost 等安全上下文。

已运行但未登记的连接和 Worker、Blob Worker、二进制消息均不在本版的覆盖范围内。模块依赖在其 JavaScript 响应可过滤时也能捕获。浏览器缓存、跨源脚本及无法安全插入钩子的入口可能漏抓。只刷新一个标签页时，其他客户端仍可能持有原 SharedWorker。

Firefox 的帧在 Inspector 会话内保存在内存中，最多保留 10,000 条、约 32 MiB 正文；达到上限时淘汰最早记录。数据不会上传。以下针对 CDP、IndexedDB 与容量的说明适用于 Chromium 版。

## 使用

- Inspector 默认按浏览器的首选语言列表匹配，支持简体中文、繁体中文、英语、日语、韩语、西班牙语、葡萄牙语（巴西）、法语和德语。没有匹配时使用英语。
- 在右上角“显示设置”里的“语言”可立即切换。选择保存在本机，切换时保留当前连接、抓包内容和模拟输入。

- 插件自动扫描普通页面、Dedicated Web Worker 与 SharedWorker 调试目标，并统一捕获其中的 WebSocket。
- 连接列表通过“页面”“Web Worker”“SharedWorker”徽标区分连接来源。
- 左侧选择某一次 WebSocket 连接，右侧只展示该连接的时间、方向、大小和消息预览，避免依赖
  YCloud 业务事件格式。
- 每个 request ID 对应一次独立连接和独立消息缓存；方向、文本筛选、清空和导出都只作用于当前连接。
- 当前连接的搜索、方向、清空和导出集中在右侧连接工具区；顶部只保留重新扫描和主题等全局操作。
- 列表默认按捕获时间正序展示，上行和下行按真实时间交错；点击“时间”表头可切换倒序。
- 主题入口位于顶部全局工具区，以图标切换跟随系统、亮色和暗色，选择结果保存在扩展自身的本地存储中。
- 文本筛选支持普通包含匹配，也支持 `/pattern/flags` 形式的正则表达式。普通文本会匹配当前连接的 URL、运行环境 URL 和消息正文；正则只匹配消息正文，flags 按输入原样生效。
- 连接列表显示连接开始时间、结束时间或“至今”，以及连接中/记录中/暂停/关闭状态。
- 左侧连接区宽度和下方消息详情区高度可通过分隔条拖拽调整；消息表格使用固定列宽。
- “连接概览”是只读汇总，不参与筛选；可在这里暂停或开始全部记录。每个连接也可独立控制，暂停只影响插件记录，不会暂停或断开业务 WebSocket。
- 时间使用本地时区的 `YYYY-MM-DD HH:mm:ss.SSS` 格式，跨天查看时不会混淆。
- “跟随最新”开启时会在新批次到达后自动滚动到消息列表底部。
- “清空当前”只清除当前连接的缓存，不影响其他连接；由于监听仍在继续，新消息会立即开始累计。
- 如果插件在 WebSocket 已经建立之后才连接，仍可能捕获后续帧，但 URL 可能要等业务
  WebSocket 重连后才能从 webSocketCreated 事件中识别。插件会先通过 Runtime
  查询现存 WebSocket 对象；仅在一个未知连接能与一个现存对象唯一对应时补全真实 URL，
  无法唯一对应时使用运行环境地址和 request ID 作为稳定标识，不猜测 URL。
- 调试期间不要同时为同一个页面或 Worker 打开 DevTools，它们会竞争同一调试目标。

## 数据与容量边界

- 数据按 WebSocket 连接实例分别保存在扩展自身的 IndexedDB；不写业务页面存储，也不上传。刷新或重新打开 Inspector 会开始新的监听会话，同时清空上一会话的消息、连接实例、诊断和暂停状态；不会中断业务 WebSocket。
- 全局最多保留 10,000,000 条，超过后从最早消息开始淘汰。
- 单个 WebSocket 最多保留 1,000,000 条，避免一个高流量连接挤掉其他连接的全部记录。
- 不再设置应用内 payload 总字节上限；实际容量仍受 Chrome 为扩展分配的 IndexedDB 配额和设备可用内存限制。
- 单条 payload 最多保留 1 MB，超出部分标记为截断。
- 页面表格通过固定行高虚拟化展示当前连接的全部保留记录；左侧数量与未筛选表格总数一致，DOM 只保留可视行和少量缓冲行。
- “清空当前连接”会同时删除该连接在内存和扩展 IndexedDB 中的记录。卸载扩展也会删除扩展存储。
- 后台以最多 64 条或 70ms 为一个批次向 React UI 传输，降低高流量时的扩展消息与
  重渲染开销。
- 顶部“存储异常”仅表示扩展 IndexedDB 初始化或写入失败；页面或 Worker 调试连接、扫描
  或 WebSocket frame 错误短时显示为“监听异常”，连接/帧恢复或 10 秒后自动消失，悬停可查看原始错误信息。

## 多语言开发

翻译统一放在 `src/locales`。WXT 的 `@wxt-dev/i18n/module` 根据这些文件生成类型和浏览器的 `_locales` 资源，扩展信息与 Inspector 共用这份来源。界面通过 `#i18n` 使用浏览器语言；手动切换语言和独立演示页读取构建后的对应语言包。新增文案时，在所有语言文件中使用相同的键和参数名。

## 本地验证

运行：

    bun test tests/*.test.mjs

从仓库根目录启动 Deno 回显服务：

    deno run --allow-net=127.0.0.1:52564 --allow-read=tests/deno tests/deno/server.js

打开 [本地 WebSocket 测试页](http://127.0.0.1:52564/)，先从工具栏打开 Inspector，再点击「建立三类连接」。向三个连接发送同一条消息，可以在页面和 Inspector 中核对回显。模拟接收只应出现在应用侧，真实发送应出现在[服务端记录](http://127.0.0.1:52564/events)中。在六个标签页中分别建立连接后轮流刷新，每次刷新会得到新的页面和 Dedicated Worker 连接 ID，共享的连接 ID 应保持一致。

也可以通过 inspector.html?demo=1 打开不连接调试器的 UI 演示模式。演示模式只用于
视觉验证；实际捕获能力必须在加载扩展后，以真实页面或 Worker WebSocket 进行验证。

## UI 开发

项目使用 WXT、React、TypeScript 和 TailwindCSS v4。首次开发先运行 `bun install`，启动开发模式：

    bun run dev

生产构建运行 `bun run build`，然后在 Chrome 中加载 `.output/chrome-mv3`。Inspector 入口位于
`src/entrypoints/inspector`，后台入口位于 `src/entrypoints/background.ts`。

## 设计参考

高流量批处理、按连接管理和可调整详情面板参考了开源项目
[websocket-devtools](https://github.com/law-chain-hot/websocket-devtools) 的设计思路。
本工具通过 Chrome 调试目标提供显式消息模拟，不采用消息阻断、自动去重或高流量自动停监控能力，避免静默改变或丢弃用于一致性验证的原始 WebSocket 消息。
