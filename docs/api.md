---
title: Surge API
description: CLI 与 SDK 所依赖的 HTTP 接口：令牌、部署、版本、DNS 以及所有端点。
source: https://surge.sh/docs/api/
nav: API 概览
---

# Surge API

Surge API 是 [CLI](/docs/cli/)与 [SDK](/docs/sdk/)共同构建于其上的 HTTP 接口。CLI 能做的任何事——发布、回滚、管理 DNS、读取分析数据——都通过这些端点完成，因此 CLI 能做的事，你自己的工具也能做。

如果你使用 JavaScript，请使用 [SDK](/docs/sdk/)而不是直接调用这些端点；它会替你处理认证、上传流与响应解析。本部分为其他语言的使用者记录原始 HTTP 接口。

## 基础 URL

```
https://surge.surge.sh
```

没有基于路径的版本控制。客户端通过携带自身发布号的 `version` 头标识自己。

## 约定

**认证**在每个需要认证的端点上使用 HTTP Basic。通常用户名是字面量 `token`，密码是你的 API 令牌——参见[认证](/docs/api/authentication)。

**响应**是 JSON。大多数错误使用这种结构：

```json
{
  "messages": ["domain must be valid."],
  "details": { "domain": "must be valid." }
}
```

少数不是：触发速率限制时返回 `{ "message": "…" }`，缺失版本列表时返回 `{ "error": "…" }`，某些拒绝会返回空的 `{}` 并把说明放在 `reason` 头里。读取顺序是 `messages`、`message`、`error`，最后是 `reason` 头。

**域名就是资源路径。** 项目通过其域名寻址：`DELETE /example.surge.sh` 拆除该项目，`GET /example.surge.sh/list` 列出它的版本。

**长时间运行的操作以流式返回。** 部署、证书与自定义 SSL 端点以按行分隔的 JSON 响应（`Accept: application/x-ndjson`）：每行一个 JSON 对象，随着工作推进逐条发出。带有 `"type": "info"` 的行表示成功。参见[部署](/docs/api/deploys)。

## 常见状态码

| 状态码 | 含义 |
|------|---------|
| `200` / `201` / `202` | 成功。 |
| `401` | 凭据缺失或无效。JSON 正文会说明原因。 |
| `403` | 已认证但不被允许——对该域名无权限、令牌作用域不覆盖该请求、项目超出大小限制，或在启用双重认证的账号上使用了密码（`details.mfa: "required"`）。 |
| `404` | 项目、版本或账号不存在。 |
| `405` | 该域名不支持此操作（例如在非顶级域名上管理 DNS）。 |
| `409` | 冲突——例如删除仍有项目的账号。 |
| `422` | 域名无效。 |
| `429` | 触发速率限制。发布时 `reason` 头会指明限制类型，`retry-after` 给出需要等待的秒数——参见[部署](/docs/api/deploys#failures)。账号创建也按网络限额（每小时 50 个）。 |

## 快速浏览

```sh
# 用邮箱和密码换取令牌
curl -X POST https://surge.surge.sh/token -u you@example.com:password

# 列出你的项目
curl https://surge.surge.sh/list -u token:YOUR_TOKEN

# 部署一个 tar 包
tar czf - -C ./my-project . | curl -X PUT https://surge.surge.sh/my-project.surge.sh \
  -u token:YOUR_TOKEN \
  -H "Content-Type: application/gzip" \
  -H "Accept: application/x-ndjson" \
  --data-binary @-

# 删除它
curl -X DELETE https://surge.surge.sh/my-project.surge.sh -u token:YOUR_TOKEN
```

## 本部分内容

- [认证](/docs/api/authentication)——令牌、账号创建与验证。
- [部署](/docs/api/deploys)——上传格式、部署头、限制以及事件流。
- [端点参考](/docs/api/reference)——所有公开端点。
