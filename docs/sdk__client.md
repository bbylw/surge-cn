---
title: 客户端与认证
description: 创建 surge-sdk 客户端并获取令牌。
source: https://surge.sh/docs/sdk/client
nav: 客户端与认证
---

# 客户端与认证

## 创建客户端

`surge-sdk` 导出一个工厂函数。用配置对象调用它，可选地传入 `surge-stream` 模块：

```js
var surgeSDK    = require("surge-sdk")
var surgeStream = require("surge-stream")

var sdk = surgeSDK({
  endpoint: "https://surge.surge.sh"
}, surgeStream)
```

### 配置项

| 选项 | 类型 | 说明 |
|--------|------|-------------|
| `endpoint` | string，必填 | Surge API 的基础 URL。公共平台使用 `https://surge.surge.sh`。 |
| `defaults` | object，可选 | HTTP 状态码 → 处理函数的映射，在收到该状态的响应时调用。见下方[状态处理器](#status-handlers)。 |

第二个参数 `surgeStream` 是 `surge-stream` 模块本身——不是实例。传入它时，SDK 会接上三个流式方法（`publish`、`encrypt`、`ssl`）。省略它时，这三个方法变成只打印 `` `surge-stream` not found `` 的空操作，因此只要打算部署就请传入它。

## 提供凭据

SDK 是无状态的：每个方法都接受凭据参数，调用之间不持久化任何内容。凭据可以是这些形式之一：

```js
// 令牌（最常见）
{ user: "token", pass: "6b1a5b7d…" }

// 裸令牌字符串是同义的简写
"6b1a5b7d…"

// 邮箱和密码（只在换取令牌时需要）
{ user: "you@example.com", pass: "your-password" }
```

底层以 HTTP Basic 认证发送。`username`/`password` 键可作为 `user`/`pass` 的别名。

## 获取令牌

用 `sdk.token(creds, [args], callback)` 把邮箱和密码换成长期令牌。这是唯一需要密码的调用——之后一切都使用令牌：

```js
sdk.token({ user: "you@example.com", pass: password }, function(err, creds){
  if (err) return console.error(err)   // err.status === 401 → 凭据错误

  // creds 可以直接传给其他任何方法：
  // { user: "token", pass: "6b1a5b7d…" }

  sdk.account(creds, function(err, account){
    console.log("Logged in as " + account.email)
  })
})
```

用一个还没有账号的邮箱地址登录会**创建账号**——与 CLI 中 `surge login` 的行为相同。没有单独的注册调用。（新账号按网络限额：从一个 IP 一小时内超过 50 个后，创建会返回 `429`。）

有两种情况会拒绝密码：

- **双重认证。** 启用了[双重认证](/docs/cli/account#mfa)的账号无法用密码换取令牌——每个密码认证的调用都会返回 `403`，带 `details: { mfa: "required" }`。这类账号的令牌来自浏览器登录（`surge login --browser`）或 `surge tokens add`。
- **凭据错误。** `401`，原因在 JSON 正文中。

### 带标签与作用域的令牌

`sdk.tokenAdd(args, creds, callback)` 用已有令牌或密码签发新令牌，可带标签与可选作用域——与 [`surge tokens add`](/docs/cli/account#tokens) 相同：

```js
sdk.tokenAdd({ msg: "ci", scope: ["example.com"] }, creds, function(err, record){
  // record: { email, token, id, msg, scope, created_at }
  console.log(record.id + " " + record.token)   // tok-1a2b3c4d 6b1a5b7d…
})
```

受限令牌可以发布到它的域名并运行其项目调用，账号级操作则不行。`sdk.tokens(creds, cb)` 列出账号的令牌（按 id——绝不返回密钥），`sdk.tokenRem(id, creds, cb)` 使其中一个失效。

令牌存放在哪里由你的应用决定。Surge CLI 会写入用户的 `~/.netrc` 文件（以 API 主机为键，权限 `0600`），这是命令行工具的好约定。对 CI 和服务器环境而言，环境变量是常见做法。

要发送密码重置邮件，使用 `sdk.reset(email, callback)`——无需认证。

## 验证账号

`sdk.account(creds, callback)` 返回账号对象：

```json
{
  "email": "you@example.com",
  "email_verified_at": "2026-05-01T18:22:10.000Z",
  "role": 4,
  "plan": { "name": "Free" },
  "card": null
}
```

在启动时用它验证已保存的令牌：`401` 表示令牌已过期或被移除（`surge tokens rem`），你应重新执行令牌流程。

## 状态处理器 {#status-handlers}

`defaults` 选项让你为特定 HTTP 状态码注册横切处理器——适合在一处处理授权失败，而不是在每个回调里处理：

```js
var sdk = surgeSDK({
  endpoint: "https://surge.surge.sh",
  defaults: {
    403: function(err, response, body){
      console.error("Unauthorized.")
      process.exit(1)
    }
  }
})
```

处理器接收 `(error, response, body)`，并在方法自身的回调之前运行。SDK 本身从不写标准输出，而且无论是否注册了处理器，错误总会到达回调。
