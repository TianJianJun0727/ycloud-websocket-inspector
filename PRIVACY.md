# Privacy Policy / 隐私政策

Last updated: December 2, 2026

## English

### Overview

YCloud WebSocket Debugger is a developer tool that captures, displays, filters, exports, and locally simulates WebSocket activity when the user explicitly opens the debugger.

### Data accessed

To provide these features, the extension may access WebSocket connection metadata, including URLs, domains, tab identifiers, connection types, connection status, and timestamps. It may also access WebSocket message payloads, which can contain website content or personal communications depending on the website being debugged.

### How data is used

The accessed data is used only to provide the extension's user-facing debugging features. The extension does not use the data for advertising, profiling, credit decisions, or any purpose unrelated to WebSocket debugging.

### Storage and transmission

Captured connections, messages, and user preferences are stored locally in the user's browser. The extension does not transmit this data to the developer or to third-party servers, and it does not sell or share user data.

Users can clear captured messages from the debugger. Removing the extension or clearing its browser storage removes locally stored extension data.

### Permissions

On both browsers, the `storage` permission saves preferences such as language, theme, and filters in local extension storage.

On Chromium, the `debugger` permission connects to eligible debugging targets and the `tabs` permission associates connections with their tabs and domains.

On Firefox, clicking the toolbar action requests access to the selected site. While the Inspector is open, scripting and web request permissions let it observe the selected document and instrument eligible same-origin Worker scripts. Captured text and connection metadata are held in session memory. Choosing Send or Close in the simulator acts on the selected WebSocket and its original server.

### Remote code

The extension does not load or execute remotely hosted code.

### Changes

This policy may be updated when the extension's data practices or functionality change. The latest version will be published at the privacy policy URL shown in the Microsoft Edge Add-ons listing.

## 简体中文

### 概述

YCloud WebSocket 调试器是一款开发者工具。仅当用户主动打开调试器时，扩展才会捕获、展示、筛选、导出和在本地模拟 WebSocket 活动。

### 访问的数据

为提供上述功能，扩展可能访问 WebSocket 连接元数据，包括 URL、域名、标签页标识、连接类型、连接状态和时间戳。扩展还可能访问 WebSocket 消息内容；根据被调试网站的不同，这些内容可能包含网站内容或个人通信。

### 数据用途

访问的数据仅用于提供扩展面向用户的 WebSocket 调试功能。扩展不会将数据用于广告、用户画像、信用决策或任何与 WebSocket 调试无关的用途。

### 存储与传输

捕获的连接、消息和用户偏好仅保存在用户浏览器本地。扩展不会将这些数据传输给开发者或第三方服务器，也不会出售或共享用户数据。

用户可以在调试器中清除已捕获的消息。移除扩展或清除其浏览器存储后，本地保存的扩展数据也会被删除。

### 权限

两个浏览器版本都使用 `storage` 权限，将语言、主题、筛选等偏好保存在扩展的本地存储中。

Chromium 版使用 `debugger` 权限连接调试目标，并通过 `tabs` 权限将连接与所属标签页和域名关联。

在 Firefox 中，点击工具栏图标时会请求访问所选站点。Inspector 打开期间，扩展使用脚本和网络请求权限监听所选页面，并在符合条件的同源 Worker 脚本中加入本地监听代码。文本消息和连接信息保存在会话内存中。模拟面板中的真实发送和关闭操作会作用于所选连接及其原始服务器。

### 远程代码

扩展不会加载或执行远程托管的代码。

### 变更

当扩展的数据处理方式或功能发生变化时，本政策可能更新。最新版本将发布在 Microsoft Edge 加载项商店详情页所示的隐私政策链接中。
