---
title: 认证
description: 令牌、账号创建与邮箱验证的 API 细节。
source: https://surge.sh/docs/api/authentication
nav: 认证
---

# 认证

对 Surge API 的每个需认证请求都使用 **HTTP Basic 认证**。有两种凭据形式：

| 形式 | 用户名 | 密码 | 用于 |
|------|----------|----------|----------|
| 令牌 | 字面量字符串 `token` | 你的 API 令牌 | 日常一切操作 |
| 邮箱 + 密码 | 你的邮箱地址 | 你的密码 | 换取令牌 |

## 换取令牌

用邮箱 + 密码凭据调用 `POST /token` 会返回一个长期令牌：

```sh
curl -X POST https://surge.surge.sh/token -u you@example.com:password
```

```json
{
  "email": "you@example.com",
  "token": "6b1a5b7d0f8e4c…",
  "id": "tok-1a2b3c4d",
  "msg": null,
  "scope": [],
  "created_at": "2026-10-25T18:22:10.000Z"
}
```

响应状态为 `201`。令牌有效期为三年。后续所有请求都使用该令牌：

```sh
curl https://surge.surge.sh/account -u token:6b1a5b7d0f8e4c…
```

这就是 `surge login` 存入你 `~/.netrc` 的同一个令牌，也是 [`surge token`](/docs/cli/account) 打印的那个——因此针对 API 写脚本时，直接复用 CLI 的令牌即可。

启用了[双重认证](/docs/cli/account#mfa)的账号无法用密码换取令牌：每个密码认证的请求都会返回 `403`，并带 `details: { "mfa": "required" }`。请用 `surge login --browser` 登录，然后用令牌换取更多令牌，如下所示。

## 带标签与作用域的令牌 {#labelled-and-scoped-tokens}

`POST /token` 接受可选的 JSON 正文，并且除了密码也支持令牌凭据：

```sh
curl -X POST https://surge.surge.sh/token -u token:YOUR_TOKEN \
  -H "Content-Type: application/json" \
  -d '{ "msg": "ci", "scope": ["example.com"] }'
```

- `msg` 为令牌加标签（最多 140 个字符）。
- `scope` 把它限制在列出的域名上。受限令牌可以发布到这些域名并运行它们的项目调用（版本、设置、分析、拆除）；账号级路由以及域名的 DNS、协作者、套餐与证书变更会返回 `403`。把作用域设到账号无法发布的域名会以 `403` 拒绝。

令牌生命周期的其余部分：

| 方法与路径 | 说明 |
|---------------|-------------|
| `GET /tokens` | 账号的令牌：`id`、`msg`、`scope`、`uses`、`created_at`、`last_used_at`。绝不返回密钥本身。 |
| `DELETE /tokens/:id` | 按 `tok-` id 使令牌失效。返回 `204`。 |

## 账号创建

没有单独的注册端点。用一个尚无账号的邮箱地址认证，就会**用该邮箱和密码创建账号**。CLI 第一次运行 `surge` 时就是这样为你注册的，这同样适用于 `POST /token`：用全新的凭据换取令牌，你就创建了一个账号。新账号按网络限额——从一个 IP 一小时内超过 50 个后，创建会返回 `429` 并带 `retry-after`。

## 账号对象

`GET /account` 返回已认证的账号，包括套餐与卡片状态：

```json
{
  "email": "you@example.com",
  "email_verified_at": "2026-05-01T18:22:10.000Z",
  "created_at": "2024-01-15T09:30:00.000Z",
  "plan": { "name": "Free" },
  "card": null
}
```

这里的 `401` 表示令牌已过期或被移除——换一个新的。

## 邮箱验证

`POST /verification`（需认证）向账号邮箱发送验证链接：

- `200` `{ "verified": true }` —— 已验证，未发送任何内容。
- `201` `{ "verified": false, "sent": true }` —— 验证邮件已发送。
- `200` `{ "verified": false, "sent": false, "msg": "…" }` —— 过去五分钟内已发送过邮件。

尽早验证：未验证账号的发布速率限制只有通常的一半，而且新注册账号的 `surge.sh` 域名在最初 90 分钟后停止服务——`GET /:domain/status` 会把它们报告为 `ready`——直到邮箱通过验证。

## 密码重置

`POST /token/reset/:email`（无需认证）发送密码重置说明：

```sh
curl -X POST https://surge.surge.sh/token/reset/you@example.com
```

无论邮箱是否匹配账号，始终返回 `201`。
