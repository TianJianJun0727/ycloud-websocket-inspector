# 更新日志

[English](CHANGELOG.md)

日期取自对应版本的 Git 提交。2026 年 9 月 3 日，扩展版本号从 0.6.6 重置为 0.0.1。重置前的开发版本使用带 `legacy/` 前缀的标签。

## 尚未发布

- Firefox 在被调试标签页开始加载时安装页面监听，改善刷新期间的早期建连抓包。新增 Deno 回显测试页，可同时检查页面、Dedicated Worker 与 SharedWorker 的收发和重连。

- 新增 Firefox 桌面版。在业务标签页点击工具栏图标，授权当前站点后，可查看页面、Dedicated Worker 和 SharedWorker 新连接的双向文本消息。模拟面板支持真实发送、真实关闭，以及向应用监听器分发接收、错误和关闭事件。
- Firefox 抓包数据保存在会话内存中。Worker 需要在调试期间加载可监听的同源 HTTP(S) 脚本。当前覆盖范围不含已经运行且未安装监听的 Worker、Blob Worker 和二进制帧。[Firefox 安装与抓包范围](README.md#firefox-本地验证版)

## 0.0.4 · 2026-12-02

- Inspector 支持英语、简体中文、繁体中文、日语、韩语、西班牙语、巴西葡萄牙语、法语和德语。默认跟随浏览器语言，也可在显示设置中即时切换，并保留已选连接、抓包记录和模拟输入。
- 扩展元信息与界面翻译统一由 `@wxt-dev/i18n` 管理。[版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/c85ff1bffd895f959e745c2bb1acf8c27fe1cb03)

## 0.0.3 · 2026-12-02

- 改善 Inspector 打开时多个标签页反复刷新、重连的稳定性。新连接在创建时登记，省去每次建连的堆扫描，关闭连接时释放运行时引用。
- 改进 Worker 类型识别。目标分离时，尚未收发过消息的真实连接也会保留在列表中。[版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/a7e3d259833edd9160bd02b2e5364277c987ccc6)

## 0.0.2 · 2026-09-07

- 改进多个调试会话并行工作时的处理。Inspector 在用户明确选择连接后才展示消息并启用模拟。
- 改进模拟面板与四季主题，放大工具栏图标，并补充中英文商店元信息。
- 构建时从 `package.json` 读取扩展版本号。标签指向首个能生成 0.0.2 清单的提交。[版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/26d094a73c3235079c89a414a06e428da13f960b)

## 0.0.1 · 2026-09-03

- 重置版本号，沿用基于 WXT 和 React 的 Inspector。可抓取普通页面、Dedicated Worker 和 SharedWorker 中的 WebSocket 消息，并对选中的连接执行模拟。
- 增加连接筛选、排序、标签页标识和可配置的目标扫描间隔。[版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/b9c4aa72369ab754c533d27b09d558b90bb98a90)

## 早期开发版本

### 0.6.6 · 2026-09-02

- 增加本地抓包记录持久化和虚拟化消息表格，便于查看大量消息。[版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/1a4e9a5a3fb74627d20c2e480b13ae04ec62bd10)

### 0.5.6 · 2026-09-02

- 改善浅色主题下连接列表的可读性。[版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/6a8b43861a43693df6bbab9babd966dc75fab9d7)

### 0.5.5 · 2026-09-01

- 初版 Chromium SharedWorker WebSocket 调试器，提供连接列表和按连接查看消息的功能。[版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/0a3d8cba60c0004f7e56696da3d67f4e6ef1311e)
