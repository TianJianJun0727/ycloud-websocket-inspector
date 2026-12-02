# YCloud WebSocket 调试器

在浏览器中查看网页、Web Worker 和 SharedWorker 的 WebSocket 消息。你可以按连接查看收发记录、搜索消息正文、导出 JSON，也可以在指定连接上模拟消息，观察应用如何响应。

## 安装

**Edge / Chrome**：如果使用本地扩展包，先解压。打开 `edge://extensions` 或 `chrome://extensions`，启用「开发者模式」，点击「加载解压缩的扩展」，选择包含 `manifest.json` 的目录。从源码安装时，先运行 `bun install` 和 `bun run build`，再选择 `.output/chrome-mv3`。

### Firefox 本地验证版

Firefox 桌面版需要 140 或更高版本。打开 `about:debugging#/runtime/this-firefox`，点击「临时载入附加组件」，选择 Firefox 扩展包中的 `manifest.json`。从源码安装时，先运行 `bun install` 和 `bun run build:firefox`，再选择 `.output/firefox-mv3/manifest.json`。临时载入的扩展在重启 Firefox 后需要重新载入。

## 查看连接和消息

1. 打开要调试的网页，点击浏览器工具栏中的扩展图标，打开 Inspector。在 Firefox 中，首次使用时按提示允许访问当前站点。
2. 在网页中执行会触发 WebSocket 通信的操作。从 Inspector 左侧选择一条连接。来源标签会标明「页面」「Web Worker」或「SharedWorker」。同一地址重连后会出现一条新记录。
3. 在右侧按发送或接收方向筛选，输入关键词或 `/正则表达式/` 搜索。点击消息可查看详情并复制正文。点击「导出当前连接」可将符合当前筛选条件的消息保存为 JSON。

**暂停记录**只影响调试器，应用仍能正常收发消息。要保存本次抓包，请在刷新或重新打开 Inspector 前导出。

### Firefox 抓包范围

Firefox 可记录当前标签页新建连接的文本消息，以及调试期间启动、从同源 HTTP(S) 地址加载脚本的 Dedicated Worker 和 SharedWorker 的文本消息。多个标签页共用一个 SharedWorker 时，同一条连接只显示一次。

如果列表里看不到已有连接，先打开 Inspector，再让页面重新建连。其他标签页可能仍在使用原来的 SharedWorker，此时刷新单个页面不会重启它。当前 Firefox 版尚不支持 Blob Worker、二进制帧或接入已经运行且未被监听的 Worker。跨源或命中浏览器缓存的 Worker 脚本也可能漏抓。

## 模拟消息和事件

选择一条仍然打开的连接，点击「模拟消息」。Firefox 中的模拟操作需要 HTTPS 或 localhost 等安全上下文。

| 操作                               | 实际效果                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| 向服务器发送消息                   | 通过所选连接真实发送，服务器会收到消息。                                       |
| 模拟接收消息                       | 把输入的内容交给页面或 Worker 的消息监听器，适合观察应用收到某种消息时的表现。 |
| 关闭客户端连接                     | 发起真实的关闭握手，应用可能按自身逻辑重连。                                   |
| 模拟服务端关闭、客户端或服务端错误 | 向应用分发对应事件，底层连接可以继续通信。                                     |

## 语言和隐私

在「显示设置 → 语言」中可切换简体中文、繁体中文、英语、日语、韩语、西班牙语、巴西葡萄牙语、法语和德语。默认跟随浏览器语言，手动切换会保留当前连接、抓包记录和模拟输入。

抓包记录保存在本机。Edge / Chrome 使用扩展自己的 IndexedDB。Firefox 将记录保存在当前 Inspector 会话的内存中，最多保留 10,000 条消息、约 32 MiB 正文，达到上限后淘汰最早的记录。

[隐私政策](PRIVACY.md) · [中文更新日志](CHANGELOG.zh-CN.md) · [English changelog](CHANGELOG.md)
