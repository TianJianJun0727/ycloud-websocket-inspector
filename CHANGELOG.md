# Changelog

[简体中文](CHANGELOG.zh-CN.md)

Dates refer to commits in this repository. The extension version was reset from 0.6.6 to 0.0.1 on September 3, 2026. Tags for the earlier series use the `legacy/` prefix.

## Unreleased

- Firefox now starts the page listener when the inspected tab begins loading. A local Deno echo page exercises connections opened during reload alongside Dedicated Worker and SharedWorker traffic.

- Added a Firefox desktop build. Open the Inspector from the toolbar to grant access to the current site and inspect text messages on new page, Dedicated Worker and SharedWorker connections. The simulator can send a real message, close a real connection, or dispatch a receive, error or close event to application listeners.
- Firefox capture runs in session memory. A Worker must load an eligible same-origin HTTP(S) script during the session. Existing uninstrumented Workers, Blob Workers and binary frames are outside this version’s coverage. [Firefox setup and capture limits](README.md#firefox-本地验证版)

## 0.0.4 · 2026-12-02

- Added English, Simplified Chinese, Traditional Chinese, Japanese, Korean, Spanish, Brazilian Portuguese, French and German across the Inspector. It follows the browser’s language preference and lets you switch languages while keeping the current connection, captured frames and simulator input.
- Moved extension metadata and UI translations into a shared `@wxt-dev/i18n` catalog. [Version commit](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/c85ff1bffd895f959e745c2bb1acf8c27fe1cb03)

## 0.0.3 · 2026-12-02

- Improved stability when multiple tabs refresh or reconnect with the Inspector open. New sockets are registered as they are created, avoiding a heap scan on each connection. Closing a socket releases its runtime reference.
- Improved Worker target identification and retained real connections that had exchanged no frames when their targets detached. [Version commit](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/a7e3d259833edd9160bd02b2e5364277c987ccc6)

## 0.0.2 · 2026-09-07

- Improved concurrent debugger sessions. The Inspector waits for an explicit connection selection before showing its messages or enabling simulation.
- Refined the simulator and seasonal themes, enlarged the toolbar icon and added English and Chinese store metadata.
- The build now takes the manifest version from `package.json`. The tag points to the first commit that builds a 0.0.2 manifest. [Version commit](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/26d094a73c3235079c89a414a06e428da13f960b)

## 0.0.1 · 2026-09-03

- Reset the version number and carried forward the WXT and React Inspector. It captures WebSocket traffic across pages, Dedicated Workers and SharedWorkers, and supports message simulation on a selected connection.
- Added connection filters, sorting, tab identifiers and configurable target scans. [Version commit](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/b9c4aa72369ab754c533d27b09d558b90bb98a90)

## Earlier development versions

### 0.6.6 · 2026-09-02

- Added local capture persistence and a virtualized frame table for browsing large captures. [Version commit](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/1a4e9a5a3fb74627d20c2e480b13ae04ec62bd10)

### 0.5.6 · 2026-09-02

- Improved the visibility of connections in the light theme. [Version commit](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/6a8b43861a43693df6bbab9babd966dc75fab9d7)

### 0.5.5 · 2026-09-01

- Introduced the Chromium SharedWorker WebSocket Inspector with a connection list and per-connection message inspection. [Version commit](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/0a3d8cba60c0004f7e56696da3d67f4e6ef1311e)
