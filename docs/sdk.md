---
title: Surge SDK
description: surge-sdk：CLI 背后的 JavaScript 库——把发布能力加到自己工具中。
source: https://surge.sh/docs/sdk/
nav: SDK 概览
---

# Surge SDK

`surge-sdk` 是 [Surge CLI](/docs/cli/)所基于的 JavaScript 库。如果你正在构建部署工具、带"发布"按钮的静态站点生成器，或自己的 CI 工具，SDK 会以库的形式提供与官方 CLI 相同的发布机制。

它由两个 npm 包组成，版本同步发布：

| 包 | 用途 |
|---------|---------|
| `surge-sdk` | Surge API 的 JSON 客户端——账号、令牌、项目、版本、DNS、套餐与分析。 |
| `surge-stream` | 流式上传器，把目录打包成 gzip 压缩的 tar 包并发布，过程中报告进度。同时负责 SSL 证书签发。 |

只有当你需要发布或管理证书时才需要 `surge-stream`。其他一切——列出项目、管理 DNS 记录、回滚版本——只用 `surge-sdk` 就够了。

## 安装

```sh
npm install surge-sdk surge-stream
```

## 初尝

```js
var surgeSDK    = require("surge-sdk")
var surgeStream = require("surge-stream")

var sdk = surgeSDK({ endpoint: "https://surge.surge.sh" }, surgeStream)

sdk.publish("./my-project", "my-project.surge.sh", { user: "token", pass: token })
  .on("progress", function(p){ process.stdout.write(".") })
  .on("success",  function(){ console.log("\nPublished!") })
  .on("fail",     function(){ console.error("\nDeploy failed") })
```

## 各部分的协作方式

SDK 是 [Surge API](/docs/api/)之上的一个轻量、无状态客户端：

- **JSON 方法**（`list`、`teardown`、`rollback`、`dns` 等）遵循 Node 的回调约定：`sdk.method(args, creds, function(err, data){ … })`。
- **流式方法**（`publish`、`encrypt`、`ssl`）返回 `EventEmitter`，在工作进行时转发来自服务器的实时进度事件。
- **每次调用都传入凭据。** SDK 不在磁盘上保存任何内容——令牌存储、提示输入与登录流程都由调用方负责。（例如 CLI 会把令牌保存在 `~/.netrc` 中。）

## 接下来

- [客户端与认证](/docs/sdk/client)——创建客户端并获取令牌。
- [发布与流](/docs/sdk/publishing)——部署目录并跟踪进度事件。
- [方法参考](/docs/sdk/reference)——所有方法，包含签名与错误结构。
