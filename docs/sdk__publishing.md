---
title: 发布与流
description: 部署目录并通过事件跟踪进度。
source: https://surge.sh/docs/sdk/publishing
nav: 发布与流
---

# 发布与流

流式方法——`publish` 与 `encrypt`——返回 Node.js 的 `EventEmitter`，而不是接受回调。Surge API 对这些操作以按行分隔 JSON 的实时流响应，SDK 把每条消息作为事件重新发出，因此你的工具可以在工作发生时展示真实进度。

这些方法仅在客户端用 `surge-stream` 模块构建时可用——见[客户端与认证](/docs/sdk/client)。

## 发布项目

```js
sdk.publish(projectPath, domain, creds, headers, argv)
```

| 参数 | 说明 |
|----------|-------------|
| `projectPath` | 要部署的目录——或单个 `.html` 文件，作为域名的 `index.html` 发布。文件会被递归收集，按 Surge 的默认忽略规则以及存在时的 `.surgeignore` 过滤，然后打包成 gzip tar 包并流式发送到 API。 |
| `domain` | 目标域名，例如 `"my-project.surge.sh"`。 |
| `creds` | 凭据——通常是 `{ user: "token", pass: token }`。 |
| `headers` | 可选，额外 HTTP 头的对象。部署元数据就是这样传递的：`version`（你的客户端版本）、`message`、`stage` 等——见[部署头](/docs/api/deploys#deploy-headers)。省略时 `file-count` 与 `project-size` 会从项目自动填入。 |
| `argv` | 可选，解析后的参数对象；会被序列化到 `argv` 头中传给服务器。 |

一个完整示例，仿照 CLI 自身的部署方式：

```js
sdk.publish("./my-project", "my-project.surge.sh",
  { user: "token", pass: token },
  {
    "version":   "1.0.0",           // 你的工具版本
    "timestamp": new Date().toJSON()
  }
)
.on("progress", function(p){
  // p.id 是阶段："upload"、"cdn" 或 "encrypt"
  // p.written / p.total 跟踪完成度；p.file 是当前文件
})
.on("info", function(info){
  // 部署结果：info.urls、info.instances、info.metadata
})
.on("error",   function(e){ console.error(e.error ? e.error.message : e) })
.on("success", function(){ console.log("Published!") })
.on("fail",    function(){ console.error("Deploy failed") })
```

对于超过 1 MB 的项目，`publish` 会先询问域名当前在线版本已有哪些文件，并只上传其余部分；`carry` 事件报告 `{ carried, sent }`。结果没有任何不同。

## 流事件

来自服务器的每条 JSON 消息都会发出两次：一次作为通用的 `data` 事件，携带完整对象；一次以消息 `type` 字段命名的事件（`progress`、`info`、`users`、`cert`、`subscription`、`collect`、`msg`、`error`）。消息类型及其载荷就是线协议，统一记录在[部署：响应流](/docs/api/deploys#the-response-stream)中。

在此之上，客户端还会发出自己的生命周期事件：

| 事件 | 含义 |
|-------|---------|
| `success` | 在收到 `info` 消息之后流结束。部署已上线。 |
| `fail` | 流在没有 `info` 消息的情况下结束，或请求彻底失败。 |
| `error` | 部署在流中途被拒绝——服务器的 `{ error: { message } }` 行（项目过大、`AUTH` 文件需要 Pro、CDN 故障）、SDK 无法发布的单个文件，或传输错误。始终挂一个监听器：未处理的 `error` 事件会抛出。 |
| `unauthorized` | HTTP 401——令牌无效或已过期。 |
| `forbidden` | HTTP 403——已认证但无权限（无域名访问权、令牌作用域、项目过大）。服务器发送时载荷为 `reason` 头。 |
| `invalid` | HTTP 422——域名无效。 |
| `ratelimited` | HTTP 429——窗口内发布过多（[限制](/docs/cli/publishing#publishing-limits)）。载荷为原因字符串，包含何时重试。 |
| `response` | 任何正文之前的原始 HTTP 响应——状态码与响应头。 |
| `single` | 正在发布单个文件：`{ file, as, local }`，其中 `local` 列出页面引用了但会被留下的文件。 |
| `skipped` | 因没有内容而被跳过的路径（悬空或循环的符号链接、套接字）。 |
| `carry` | 上传去重：`{ carried, sent }`。 |

把 `success`/`fail` 视为权威结果；`info` 只携带结果载荷。

## 签发证书

`encrypt` 要求平台为自定义域名签发免费 SSL 证书。相同的事件模型，无请求体：

```js
sdk.encrypt("example.com", { user: "token", pass: token }, { version: "1.0.0" })
  .on("info",    function(info){ console.log(info.certs.length + " valid certificate(s)") })
  .on("success", function(){ console.log("Request finished") })
```

流总以 `info` 行结束，因此 `success` 意味着请求已执行——而并不意味着证书已签发。请读取 `info.certs`（尝试完成后域名的有效证书），或事后用 `sdk.certs()` 或 `sdk.status()` 查询。
