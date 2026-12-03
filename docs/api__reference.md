---
title: 端点参考
description: 所有公开端点，按资源分组。
source: https://surge.sh/docs/api/reference
nav: 端点参考
---

# 端点参考

所有端点都相对于 `https://surge.surge.sh`，除特别说明外都需要[令牌认证](/docs/api/authentication)。错误大多使用[概览](/docs/api/)中描述的 `{ messages, details }` 结构。用 JavaScript 调用？[SDK 方法参考](/docs/sdk/reference)把每个端点映射到对应方法。

## 项目

| 方法与路径 | 说明 |
|---------------|-------------|
| `PUT /:domain` | 把 gzip tar 包部署到该域名。流式——见[部署](/docs/api/deploys)。 |
| `DELETE /:domain` | 拆除项目。`200` `{ "msg": "project removed" }`。 |
| `GET /list` | 账号上的所有项目。`{ domain, rev, timeAgoInWords, … }` 的数组。（`planName` 是遗留的按项目标签；请从 `GET /account` 读取套餐。） |
| `GET /:domain/metadata.json` | 当前版本的元数据：版本 id、部署消息、发布者邮箱、文件数、大小以及项目当前生效的配置。`GET /:domain/:rev/metadata.json` 针对特定版本。 |
| `GET /:domain/manifest.json` | 文件清单——路径到 `{ size, md5 }` 的映射。也可按版本获取。 |
| `DELETE /:domain/cache` | 清除项目在所有边缘节点上的缓存。`200` `{ "confirmed": [...], "unconfirmed": [...] }`。 |
| `POST /:domain/carry` | 上传去重：发送项目的文件列表与校验和，返回当前在线版本缺少的文件以及用于部署的 `carry-ticket`。可选——见[部署](/docs/api/deploys#request)。 |
| `GET /:domain/status` | 域名所处阶段：`{ status, action, https, reason, records }`。`status` 为 `waiting on dns`、`securing`、`ready`（新账号的 `surge.sh` 域名等待邮箱验证）或 `live`。 |

## 版本

版本 id 是毫秒时间戳（例如 `1719852000000`）。每个版本都有自己的预览 URL，每个域名保留最近 100 个。

| 方法与路径 | 说明 |
|---------------|-------------|
| `GET /:domain/list` | 项目的所有版本：`{ rev, friendlySize, timeAgoInWords, publicFileCount, … }`。没有版本时 `404`。 |
| `POST /:domain/rollback` | 把域名指向上一个版本。移动成功时 `201` `{ revision, former, instances }`，本来就在那里时 `200`。 |
| `POST /:domain/rollfore` | 把域名指向下一个版本。响应相同。 |
| `PUT /:domain/rev` | 切换到最新版本；`PUT /:domain/rev/:rev` 切换到指定版本。 |
| `DELETE /:domain/rev/:rev` | 从系统中丢弃某个版本。 |

## 证书

| 方法与路径 | 说明 |
|---------------|-------------|
| `GET /:domain/certs` | 域名的证书信息。 |
| `PUT /:domain/encrypt` | 签发托管证书。流式 NDJSON——见[部署](/docs/api/deploys#certificates-over-the-same-stream)。 |
| `PUT /:domain/ssl` | 上传自定义 PEM 包。`Content-Type: application/x-pem-file`。仅 Pro。始终 `200`；结果在最后一行 `msg` 的 `status` 中。 |

## DNS

DNS 端点适用于委派给 Surge 域名服务器的**顶级域名**；在其他域名上会返回 `405`。记录的形式为 `{ type, name, value, priority }`。

| 方法与路径 | 说明 |
|---------------|-------------|
| `GET /:domain/dns` | 你添加的自定义记录。 |
| `POST /:domain/dns` | 添加记录。校验失败时 `400`。 |
| `DELETE /:domain/dns/:id` | 删除记录。 |
| `GET /:domain/zone` | 完整区域，包括 Surge 自动管理的记录。 |
| `POST /:domain/zone` | 添加区域记录。 |
| `DELETE /:domain/zone/:id` | 删除区域记录。 |

## 协作者

| 方法与路径 | 说明 |
|---------------|-------------|
| `POST /:domain/collaborators` | 已关闭：现在通过组织共享域名。返回 `200`，每个邮箱为 `"status": "not sent"`，并说明应该怎么做；不会发送任何东西。 |
| `DELETE /:domain/collaborators` | 撤销组织出现之前邀请的协作者。正文 `{ "emails": [...] }`。`202` `{ "successes": [...], "fails": [...] }`。 |

## 设置与分析 {#settings-analytics}

| 方法与路径 | 说明 |
|---------------|-------------|
| `PUT /:domain/settings` | 更新域名的设置。正文是设置 → 值的映射——`force`（`http`/`https`）、`redirect`（一个域名）、`cors`（一个域名或 `*`）、`hsts`（秒）、`private`（`true`/`false`），任意项为 `null` 表示清除；响应回显结果配置。 |
| `GET /:domain/analytics` | 过去 14 天的聚合流量分析：访问、独立访客、连接、带宽、状态码、加密构成、来源以及各文件负载。缓存 15 分钟。 |
| `GET /:domain/usage` | 带宽用量——与分析相同的数据源。 |
| `GET /:domain/audit` | 项目在每个边缘节点上的状态，包括每节点实时 TLS 证书检查。 |

## 账号、令牌与账单

| 方法与路径 | 说明 |
|---------------|-------------|
| `POST /token` | 签发 API 令牌。可选正文 `{ msg, scope }`。`201` `{ email, token, id, msg, scope, created_at }`。见[认证](/docs/api/authentication#labelled-and-scoped-tokens)。 |
| `GET /tokens` | 账号的令牌，按 id 表示。 |
| `DELETE /tokens/:id` | 使令牌失效。`204`。 |
| `PUT /tokens/:id` | 把令牌交给账号所属的组织：`{ org }`。令牌的值不变。 |
| `POST /token/reset/:email` | 发送密码重置说明。无需认证。始终 `201`。 |
| `POST /verification` | 发送邮箱验证链接。 |
| `GET /account` | 账号对象，含套餐与卡片。 |
| `DELETE /account` | **永久删除账号。** 仍有项目存在或该账号是某组织的唯一管理员时返回 `409`。 |
| `GET /plans` | 可用套餐、当前套餐与卡片状态。 |
| `GET /subscription` | 账号当前的订阅。 |
| `PUT /plan` | 订阅或变更套餐。正文 `{ plan, token, timestamp }`。 |
| `PUT /card` | 更新支付卡。正文 `{ token }`（一个 Stripe 源令牌）。成功时 `201`。 |
| `POST /upgrade/link` | 生成浏览器结账 URL，有效期 48 小时。`201` `{ url }`。 |
| `POST /billing/link` | 生成浏览器账单门户 URL（卡片、发票、取消），有效期 48 小时。`201` `{ url }`。 |

## 组织

`:org` 是组织的 slug 或 id。非成员会得到 `404`，与组织不存在时相同。见 [`surge orgs`](/docs/cli/orgs)。

| 方法与路径 | 说明 |
|---------------|-------------|
| `GET /orgs` | 账号所属的组织，以及在其中扮演的角色。 |
| `POST /orgs` | 创建组织：`{ slug, name }`。调用者成为其管理员。需要已验证的邮箱。 |
| `GET /orgs/:org` | 组织及其成员。仅成员。 |
| `PUT /orgs/:org` | 修改 `slug` 和/或 `name`。任何成员。 |
| `DELETE /orgs/:org` | 移除组织。仅管理员；持有域名时会被拒绝（请先转移或拆除）。 |
| `GET /orgs/:org/members` | 成员与待接受的邀请。待接受的邀请没有邮箱：以 `hint`（其码的第一个词）列出。 |
| `GET /orgs/:org/members/:email` | 单个成员。 |
| `POST /orgs/:org/invites` | 生成邀请：`201` `{ code, hint, role, expires_at }`。不会发送邮件。一次性，有效期 7 天，每个组织最多 10 个待使用。可选 `{ role }`：`member`（默认）或 `admin`。任何成员；邀请管理员仅限管理员。 |
| `PUT /orgs/:org/members/:email` | 把 `{ role }` 设为 `admin` 或 `member`。任何涉及管理员身份的变更仅限管理员。 |
| `DELETE /orgs/:org/members/:email` | 移除成员。任何成员；移除管理员仅限管理员；自己移除自己不受限。 |
| `POST /orgs/:org/join` | 用 `{ code }` 以当前登录账号加入。等同于带邀请码的 `POST /claim`。 |
| `GET /orgs/:org/tokens` | 组织的令牌，按 id 表示：作用域、消息、`created_by`、使用次数、最后使用时间。绝不返回密钥。任何成员。 |
| `POST /orgs/:org/tokens` | 添加组织令牌：`{ msg, scope }`。`201` `{ org, token, id, msg, scope, created_by, created_at }`；令牌只显示一次。任何已验证并本人登录的成员；每个组织最多 10 个。 |
| `DELETE /orgs/:org/tokens/:id` | 使组织令牌失效。`204`。任何成员。 |

组织令牌以组织身份行事。它可以发布组织的域名（新域名归组织所有）、回滚、切换、拆除，并读取 `/list`、版本、状态与证书。其他所有端点都返回 `403`。它比添加它的人活得更久。

## 转移

域名可以被移入你所属的组织、移出到你自己的账号，或通过转移码交给任何人。服务方式不变。见[移动域名](/docs/cli/orgs#moving-a-domain)。

| 方法与路径 | 说明 |
|---------------|-------------|
| `GET /:domain/owner` | 域名归谁所有，面向任何持有它的人：`{ owner: { account } }`、`{ owner: { org: { slug, name } } }` 或 `"someone else"`。 |
| `PUT /:domain/owner` | 移动它：`{ to }` 是你所属组织的 slug，或你自己的邮箱。所有者账号或拥有组织的任何成员。返回 `{ domain, owner, from, collaborators }`。 |
| `POST /:domain/owner/code` | 生成转移码：`201` `{ code, expires_at }`，有效期 7 天。新码会取消上一个。 |
| `POST /claim` | 用 `{ code }` 领取。转移码：域名会一次性归当前登录账号所有（`{ domain, owner, orgs }`），且仅在域名仍处于生成该码时的所有者名下时有效。邀请码：账号加入组织（`{ org: { slug, name }, role, already }`）。带 `{ code, check: true }` 时不执行任何操作，只描述该码：`{ check, kind: "transfer", domain, from, by, expires_at, yours }` 或 `{ check, kind: "invite", org, role, by, expires_at, member }`。一小时内每个账号或 IP 有 10 个未成功的码之后，返回 `429`。 |
| `POST /scrap` | 取消 `{ code }`：邀请码由其组织的任何成员取消（`{ scrapped: "invite", org }`），转移码由可以为该域名生成码的人取消（`{ scrapped: "transfer", domain }`）。 |

限定到域名的令牌可以读取其所有者，但不能移动域名或生成码。

## 登录会话

这些支撑 `surge login --browser` 与 `surge mfa`；多数工具永远不需要它们。

| 方法与路径 | 说明 |
|---------------|-------------|
| `POST /login/session` | 开始浏览器登录。无需认证。`{ uuid, url, code, poll, interval, expires_in }`。 |
| `POST /login/session/:uuid/poll` | 用 `{ poll }` 轮询：`status` 为 `pending`、`approved`（带 `email` 和 `token`，仅一次）或 `gone`。 |
| `POST /mfa/session` | 为账号打开双重认证设置页。`{ url }`。 |

## 订阅源与平台统计

| 方法与路径 | 说明 |
|---------------|-------------|
| `GET /stats` | 公开、无需认证的平台统计——部署次数、发布字节数、项目总数。已启用 CORS。 |
| `GET /pulse` | 公开的已完成发布服务器推送事件流，已匿名化。已启用 CORS。 |
| `GET /activity` | 账号域名上所有变更的服务器推送事件流。需认证。 |
