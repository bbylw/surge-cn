---
title: 部署
description: 上传格式、部署头、限制以及 NDJSON 事件流。
source: https://surge.sh/docs/api/deploys
nav: 部署
---

# 部署

一次部署就是对项目域名发出一个 `PUT` 请求，项目以 gzip 压缩的 tar 包放在请求体中。响应是一条按行分隔 JSON 的实时流，描述发布过程：上传、传播到 CDN、证书工作以及最终结果。

```
PUT /:domain
```

## 请求 {#request}

```
PUT /my-project.surge.sh HTTP/1.1
Host: surge.surge.sh
Authorization: Basic dG9rZW46…
Content-Type: application/gzip
Accept: application/x-ndjson
Transfer-Encoding: chunked
version: 1.0.0
file-count: 42
project-size: 123456
```

请求体是项目目录的 **gzip 压缩 tar 归档**。关于官方客户端所生成格式的说明：

- 条目以一个顶层目录作为前缀（服务器解包时会去掉第一段路径），因此 `project/index.html` 会变成 `/index.html`。
- 匹配默认忽略规则（`.git`、点文件、`*.*~` 备份、`node_modules`、`bower_components`）以及项目 `.surgeignore` 的文件会在打包前被排除。
- 单个 `.html` 文件可以作为 `index.html` 单独打包发布。
- 官方客户端会先调用 `POST /:domain/carry` 询问当前在线版本已有哪些文件，然后只打包其余部分（`carry-ticket` 头把两个请求关联起来）。这是优化；完整 tar 包始终可用。

### 部署头 {#deploy-headers}

部署的元数据通过请求头传递：

| 头 | 说明 |
|--------|-------------|
| `version` | 你的客户端版本字符串。 |
| `file-count` | 归档中的文件数——用于进度总量与限制。 |
| `project-size` | 总字节数——用于进度与限制。 |
| `message` | 部署消息，显示在版本列表中（`surge <domain> revs`）。 |
| `stage` | 设置后使这次部署成为预览：上传并获得版本预览 URL，但不切换到生产。 |
| `add` / `rem` | 逗号分隔的邮箱。`rem` 移除组织出现之前邀请的协作者；`add` 现在不会邀请任何人，`info` 行会说明这一点。 |
| `argv` | 客户端解析后参数的 JSON。域名设置由此传递并在发布时应用——`{ "force": "https" }`、`{ "private": true }`——键与 [`PUT /:domain/settings`](/docs/api/reference#settings-analytics) 相同。 |

## 响应流 {#the-response-stream}

服务器以 `200` 响应并开始流式输出 JSON 对象，每行一个。每个对象都有一个 `type`。在一次典型的成功部署中，你会依次看到：

```json
{ "type": "progress", "id": "upload", "written": 51200, "total": 123456 }
{ "type": "progress", "id": "cdn", "written": 12, "total": 42, "file": "index.html" }
{ "type": "cert", "data": { "issuer": "Let's Encrypt", "altnames": ["my-project.surge.sh"], "expiresInWords": "89 days" } }
{ "type": "subscription", "data": null }
{ "type": "info", "urls": [...], "instances": [...], "metadata": {...}, "config": {...} }
```

| 类型 | 含义 |
|------|---------|
| `progress` | 某个阶段的进度。`id` 为 `upload`、`cdn` 或 `encrypt`；阶段的最后一条消息带 `"end": true`。 |
| `cert` | 证书详情，当部署期间需要处理证书时出现。 |
| `subscription` | 项目所在的套餐（如果有）。 |
| `collect` | 需要付费——携带 `plan`、`perks`、`stripe_pk` 和 `checkout_url`。在账号订阅之前部署不会完成。 |
| `msg` | 面向人的服务器消息：`{ payload: { msg, status } }`。 |
| `error` | 部署在流中途被拒绝：`{ error: { message } }`——项目超出大小限制、`AUTH` 文件需要 Pro、CDN 故障。什么都没有发布。 |
| `info` | **成功标记。** 包含部署结果：`urls`（项目可访问的地址，包括版本预览 URL）、`instances`（为其提供服务的边缘节点）、`metadata`（版本 id、消息、文件数、大小；`metadata.preview` 是预览主机），以及 `cta`（服务器希望展示的一行文案，如果有）。 |

没有 `info` 行就结束的流意味着部署没有成功。注意，拒绝可能*在* `200` 流*内部*以 `error` 行到达——仅凭状态码并不代表成功。

### 失败 {#failures}

流开始之前的失败以普通 HTTP 错误返回：

| 状态码 | 原因 |
|--------|--------|
| `401` | 令牌无效或已过期。说明在 JSON 正文中。 |
| `403` | 无权发布到该域名（可能时 `reason` 头会说明原因）、令牌作用域在别处，或者项目声明的 `file-count`/`project-size` 超出限制（10,100 个文件 / 450 MB；`reason: Unable to publish. Application too large`）。仅在上传过程中超限的项目会改为以流内 `error` 行中止。 |
| `422` | 域名无效。 |
| `429` | 触发速率限制。每 15 分钟：每个域名 30 次、每个账号 60 次、每个 IP 240 次。每 24 小时：每个域名 200 次、每个账号 500 次。未验证账号减半。正文 `{ "message": "…" }`。`retry-after` 头给出窗口允许下一次部署还需等待的秒数；被拒绝的尝试也计入窗口，因此请等满时间而不是重试。参见[发布限制](/docs/cli/publishing#publishing-limits)。 |

## 版本与预览

每次部署都会创建一个**版本**，由毫秒时间戳标识，每个版本都有自己的预览 URL——`surge.sh` 子域名是 `<rev>-example.surge.sh`，自定义域名是 `<rev>--example-com.surge.sh`。Surge 为每个域名保留最近 100 个版本。普通部署会立即切换到生产；带 `stage` 头的部署在上传后停止，生产保持原样，直到你切换它。

版本由一小组端点管理——列出、回滚、前滚、切换、丢弃——记录在[端点参考](/docs/api/reference)中，并直接对应 [CLI 的版本命令](/docs/cli/revisions)。

## 同一流上的证书 {#certificates-over-the-same-stream}

还有两个端点使用相同的 NDJSON 协议：

- `PUT /:domain/encrypt` —— 为自定义域名签发托管 SSL 证书。无请求体。流式输出 `progress`（id 为 `encrypt`）并且总以 `info` 结束，其中的 `certs` 列出该域名的有效证书——空列表表示没有签发。
- `PUT /:domain/ssl` —— 上传自定义 PEM 包（`Content-Type: application/x-pem-file`，原始正文）。需要 Pro。响应始终为 `200`，且不带 `info` 行；结果由最后一行 `msg` 表示：`{ "type": "msg", "payload": { "msg": "the pem file has been applied", "status": "ok" } }`，包被拒绝时 `"status": "error"`。
