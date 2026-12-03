---
title: 方法参考
description: surge-sdk 的每个方法、签名与错误结构。
source: https://surge.sh/docs/sdk/reference
nav: 方法参考
---

# 方法参考

每个 JSON 方法都遵循 Node 的回调约定——最后一个参数始终是 `function(err, data)`。标记为*可选*（方括号中）的参数可以完全省略；其余参数会左移。`creds` 是[客户端与认证](/docs/sdk/client)中描述的凭据对象。

流式方法（`publish`、`encrypt`、`ssl`）返回 `EventEmitter`，见[发布与流](/docs/sdk/publishing)。每个端点的请求与响应正文见 [API 端点参考](/docs/api/reference)；本页把方法映射到它们。

## 账号与令牌

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `token(creds, [args], cb)` | `POST /token` | 用邮箱 + 密码（或令牌）换取令牌。产出 `{ user: "token", pass: "…" }`，可直接作为 `creds`。`args` 接受 `{ msg, scope }`。 |
| `tokenAdd([args], creds, cb)` | `POST /token` | 签发带标签、可选作用域的令牌：`{ msg, scope: [domains] }`。产出完整记录 `{ email, token, id, msg, scope, created_at }`。 |
| `tokens(creds, cb)` | `GET /tokens` | 账号的令牌，按 id：作用域、消息、使用次数、创建与最后使用时间。绝不返回密钥。 |
| `tokenRem(id, creds, cb)` | `DELETE /tokens/:id` | 按 `tok-` id 使令牌失效。 |
| `tokenTransfer(id, org, creds, cb)` | `PUT /tokens/:id` | 把令牌交给你所属的组织，值不变。 |
| `reset(email, cb)` | `POST /token/reset/:email` | 发送密码重置邮件。无需认证。 |
| `account(creds, cb)` | `GET /account` | 获取账号：邮箱、验证状态、套餐、卡片。 |
| `verification(creds, cb)` | `POST /verification` | 发送邮箱验证链接。已验证时产出 `{ verified: true }`，发送时 `{ sent: true }`，五分钟重发窗口内则为 `{ sent: false, msg }`。 |
| `loginSession(host, cb)` | `POST /login/session` | 开始浏览器登录。产出 `{ uuid, url, code, poll, interval, expires_in }`。无需认证。 |
| `loginPoll(uuid, poll, cb)` | `POST /login/session/:uuid/poll` | 轮询浏览器登录：`status` 为 `pending`、`approved`（带 `email` 和 `token`，仅一次）或 `gone`。 |
| `mfaSession(creds, cb)` | `POST /mfa/session` | 打开设置或管理双重认证的浏览器页面。产出其 `url`。 |
| `nuke(creds, cb)` | `DELETE /account` | **永久删除账号。** 仍有项目存在或账号是某组织唯一管理员时以 409 失败。 |
| `stats(cb)` | `GET /stats` | 公开的平台统计。无需认证。 |

## 组织

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `orgs(creds, cb)` | `GET /orgs` | 账号所属的每个组织及其角色。 |
| `org(org, creds, cb)` | `GET /orgs/:org` | 单个组织及其成员。 |
| `orgCreate({ slug, name }, creds, cb)` | `POST /orgs` | 创建组织；调用者成为其管理员。 |
| `orgRename(org, { slug, name }, creds, cb)` | `PUT /orgs/:org` | 修改 slug、名称或两者。任何成员。 |
| `orgRemove(org, creds, cb)` | `DELETE /orgs/:org` | 移除组织。持有域名时会被拒绝。 |
| `orgMembers(org, creds, cb)` | `GET /orgs/:org/members` | 成员与待接受的邀请（`pending: true`，以 `hint` 列出）。 |
| `orgMember(org, email, creds, cb)` | `GET /orgs/:org/members/:email` | 单个成员。 |
| `orgInvite(org, [role], creds, cb)` | `POST /orgs/:org/invites` | 生成一次性邀请码 `{ code, hint, role, expires_at }`，由你自行发送。`role` 为 `"member"`（默认）或 `"admin"`。任何成员；邀请管理员仅限管理员。 |
| `orgRole(org, email, role, creds, cb)` | `PUT /orgs/:org/members/:email` | 把 `role` 设为 `"admin"` 或 `"member"`。任何涉及管理员身份的变更仅限管理员。 |
| `orgRevoke(org, email, creds, cb)` | `DELETE /orgs/:org/members/:email` | 移除成员（任何人都可以移除自己）。 |
| `orgJoin(org, code, creds, cb)` | `POST /orgs/:org/join` | 以当前登录账号用邀请码加入。 |
| `orgTokens(org, creds, cb)` | `GET /orgs/:org/tokens` | 组织的令牌，按 id，含添加者。绝不返回密钥。 |
| `orgTokenAdd(org, { msg, scope }, creds, cb)` | `POST /orgs/:org/tokens` | 添加以组织身份行事的令牌；密钥只返回一次。 |
| `orgTokenRem(org, id, creds, cb)` | `DELETE /orgs/:org/tokens/:id` | 使组织令牌失效。 |

## 转移

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `owner(domain, creds, cb)` | `GET /:domain/owner` | 域名归谁所有：`{ owner: { account } }`、`{ owner: { org: { slug, name } } }` 或 `"someone else"`。 |
| `transfer(domain, to, creds, cb)` | `PUT /:domain/owner` | 把域名移入你所属的组织（`to` 是其 slug），或移到你自己的账号（`to` 是你的邮箱）。 |
| `transferCode(domain, creds, cb)` | `POST /:domain/owner/code` | 生成一个码，领取者凭它取得域名：`{ code, expires_at }`。新码会取消上一个。 |
| `claim(code, [{ check }], creds, cb)` | `POST /claim` | 任意码：加入邀请对应的组织，或把转移码所指的域名收入当前登录账号。`{ check: true }` 只描述该码的作用，不执行任何操作。 |
| `scrap(code, creds, cb)` | `POST /scrap` | 取消邀请码或转移码。 |

## 项目与版本

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `list(creds, cb)` | `GET /list` | 账号上的所有项目。 |
| `list(domain, creds, cb)` | `GET /:domain/list` | 项目的版本（最近 100 个）。 |
| `teardown(domain, creds, cb)` | `DELETE /:domain` | 下线并移除项目。 |
| `rollback(domain, creds, cb)` | `POST /:domain/rollback` | 把域名指向上一个版本。 |
| `rollfore(domain, creds, cb)` | `POST /:domain/rollfore` | 把域名指向下一个版本。 |
| `cutover(domain, [rev], creds, cb)` | `PUT /:domain/rev/:rev` | 把某个版本提升为在线（省略 `rev` 时为 `PUT /:domain/rev`，即最新版本）。 |
| `discard(domain, rev, creds, cb)` | `DELETE /:domain/rev/:rev` | 从系统中删除某个版本。 |
| `bust(domain, creds, cb)` | `DELETE /:domain/cache` | 清除项目在所有边缘节点上的缓存。 |
| `metadata(domain, [rev], creds, cb)` | `GET /:domain/metadata.json` | 当前版本的部署元数据，或指定版本时 `GET /:domain/:rev/metadata.json`。 |
| `manifest(domain, [rev], creds, cb)` | `GET /:domain/manifest.json` | 文件清单——路径 → 大小与校验和的映射。带 rev 时为 `GET /:domain/:rev/manifest.json`。 |

## 域名、DNS 与证书

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `status(domain, creds, cb)` | `GET /:domain/status` | 域名所处阶段：`{ status, action, https, reason, records }`，`status` 为 `waiting on dns`、`securing`、`ready` 或 `live`。 |
| `certs(domain, creds, cb)` | `GET /:domain/certs` | 域名的证书信息。 |
| `dns(domain, creds, cb)` | `GET /:domain/dns` | 列出域名的 DNS 记录。 |
| `dnsAdd(domain, record, creds, cb)` | `POST /:domain/dns` | 添加 DNS 记录，例如 `{ type: "MX", name: "@", priority: "10", value: "mail.example.com" }`。 |
| `dnsRem(domain, id, creds, cb)` | `DELETE /:domain/dns/:id` | 按 id 删除 DNS 记录。 |
| `zone(domain, creds, cb)` | `GET /:domain/zone` | 完整区域，包括 Surge 替你管理的记录。 |
| `zoneAdd(domain, record, creds, cb)` | `POST /:domain/zone` | 添加区域记录。 |
| `zoneRem(domain, id, creds, cb)` | `DELETE /:domain/zone/:id` | 按 id 删除区域记录。 |

DNS 方法仅适用于你已指向 Surge 域名服务器的顶级域名——见[自定义域名](/docs/platform/custom-domains)。

## 协作者

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `invite(domain, { emails }, creds, cb)` | `POST /:domain/collaborators` | 已关闭：每个邮箱都返回 `"not sent"`。现在通过组织共享域名。 |
| `revoke([domain, ...emails], creds, cb)` | `DELETE /:domain/collaborators` | 撤销组织出现之前邀请的协作者。接受一个混合了域名与要移除邮箱的数组。 |

## 设置与分析

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `settings(domain, props, creds, cb)` | `PUT /:domain/settings` | 更新域名的设置：`force`、`redirect`、`cors`、`hsts`、`private`。 |
| `analytics(domain, creds, cb)` | `GET /:domain/analytics` | 过去 14 天的流量分析。 |
| `usage(domain, creds, cb)` | `GET /:domain/usage` | 带宽用量数据。 |
| `audit(domain, creds, cb)` | `GET /:domain/audit` | 项目在每个边缘节点上的状态，包括实时证书检查。 |

## 账单与套餐

| 方法 | 调用 | 说明 |
|--------|-------|-------------|
| `plans(headers, creds, cb)` | `GET /plans` | 可用套餐、当前套餐与卡片状态。 |
| `plan(args, creds, cb)` | `PUT /plan` | 订阅或变更套餐：`{ plan, token, timestamp }`。 |
| `subscription(creds, cb)` | `GET /subscription` | 账号当前的订阅。 |
| `card({ token }, creds, cb)` | `PUT /card` | 用 Stripe 源令牌更新支付卡。 |
| `upgradeLink([plan], creds, cb)` | `POST /upgrade/link` | 生成浏览器结账 URL（有效期 48 小时）。 |
| `billingLink(creds, cb)` | `POST /billing/link` | 生成浏览器账单门户 URL（有效期 48 小时）。 |

## 错误处理

成功时回调收到 `(null, data)`，其中 `data` 是解析后的响应正文。失败时，错误作为**第一个也是唯一**的参数到达。其结构取决于端点：

```js
// 常见结构——响应正文，附带 status
{ messages: ["domain must be valid."], details: { domain: "must be valid." }, status: 422 }

// 某些端点使用单条消息（速率限制等）
{ message: "Rate limited. (domain). Try again in 9 hours.", status: 429 }

// 没有 JSON 正文的失败——根据状态码描述
{ messages: ["request failed (502)"], details: { request: "request failed (502)" }, status: 502 }

// 网络失败——请求从未完成（没有 status）
{ messages: ["request did not complete"], errors: ["request did not complete"], details: { request: "did not complete" } }
```

检查 `err.status` 获取 HTTP 状态码，展示失败信息时依次回退到 `err.messages`、`err.message` 和 `err.errors`——CLI 正是这样做的。
