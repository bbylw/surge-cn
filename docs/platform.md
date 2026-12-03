---
title: Surge 平台
description: 托管服务本身：自定义域名、SSL、简洁 URL、客户端路由、重定向与 CDN。
source: https://surge.sh/docs/platform/
nav: 平台概览
---

# Surge 平台

Surge 是为前端开发者构建的网页发布平台。你把一个包含 HTML、CSS 和 JavaScript 的目录交给它；它还给你一个位于全球 CDN 上的可用域名。[CLI](/docs/cli/)是你驱动它的方式——本部分记录项目上线之后平台本身会做什么。

## 每个项目都能得到什么

以免费方式把任何内容发布到 Surge，都会自带：

- **全球边缘网络。** 发布*期间*你的文件就会传播到[全球十个地区](/docs/platform/cdn)——在 CLI 显示 `Success!` 之前每个节点都已确认——访客由最近的节点提供服务，并自动应用[激进但正确的缓存策略](/docs/platform/cdn#lucid-caching)。
- **[自定义域名支持](/docs/platform/custom-domains)。** 免费发布到你自己的域名，DNS 可由 Surge 管理，也可继续使用你现有的服务商。
- **[SSL](/docs/platform/ssl)。** 每个 `surge.sh` 子域名开箱即用 HTTPS；自定义域名会免费获得托管证书，并自动签发。
- **[简洁 URL](/docs/platform/clean-urls)。** `/about` 会提供 `about.html`，规范化重定向自动处理，`www` 会自动折叠到根域名。
- **[版本](/docs/cli/revisions)。** 保留最近 100 次发布，每个都可以预览并瞬时恢复。
- **单页应用的[客户端路由](/docs/platform/spa-routing)**，以及[自定义 404 页面](/docs/platform/custom-404)。
- **Gzip、ETag 与长期缓存**——自动应用，无需配置。

## 配置就是项目里的文件

平台的约定遵循同一个理念：你的项目目录就是配置。行为由随代码一起发布的文件控制：

| 文件 | 用途 |
|------|---------|
| `CNAME` | 设置项目的域名。 |
| `.surgeignore` | 排除不发布的文件。 |
| `200.html` | 为未匹配的 URL 提供应用外壳（[SPA 路由](/docs/platform/spa-routing)）。 |
| `404.html` | 未找到页面（[自定义 404](/docs/platform/custom-404)）。 |
| `robots.txt` | 爬虫规则，在自定义域名上生效。`surge.sh` 子域名[不会被索引](/docs/platform/search-indexing)。 |
| `ROUTER` | 重定向规则（[重定向](/docs/platform/redirects)）。 |
| `AUTH` | [密码保护与受保护路径](/docs/platform/auth)——整个项目设置密码，或对特定路径启用 Google 登录。 |
| `CORS` | 跨源访问（[CORS](/docs/platform/cors)）。 |

由于这些文件随每次发布一同传递，每个[版本](/docs/cli/revisions)都携带自己完整的配置——回滚代码也就回滚了行为。这些控制文件本身（`ROUTER`、`AUTH`、`CORS`）永远不会提供给访客。

## 免费与 Pro

发布、自定义域名、托管 SSL、版本、CORS 和 CDN 都是免费的。Pro 只增加两件事：密码保护与受保护路径（`AUTH`），以及重定向（`ROUTER`）。参见[套餐](/docs/platform/plans)。
