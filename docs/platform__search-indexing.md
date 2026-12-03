---
title: 搜索索引
description: surge.sh 子域名不会被索引；自定义域名会按你发布的内容提供 robots.txt。
source: https://surge.sh/docs/platform/search-indexing
nav: 搜索索引
---

# 搜索索引

发布到 `surge.sh` 子域名的项目不会被搜索引擎索引。每个 `surge.sh` 子域名对 `/robots.txt` 的应答都是：

```txt
# surge.sh subdomains are not indexed by search engines.
# Publish to a custom domain to serve this project's own robots.txt.
# https://surge.sh/docs/platform/search-indexing
User-agent: *
Disallow: /
```

无论项目是否包含 `robots.txt`，这一规则都适用。你的文件仍会被发布，但 `surge.sh` 地址提供的是上面这份。

## 让内容被索引

把项目发布到[自定义域名](/docs/platform/custom-domains)。自定义域名及其 SSL 证书在所有套餐中都免费，而在自定义域名上，项目自己的 `robots.txt`（以及它指向的 `sitemap.xml`）会按发布内容原样提供：

```sh
surge publish ./dist example.com
```

项目中若没有 `robots.txt`，自定义域名就完全没有 robots 规则，爬虫会正常索引它。

## 始终排除

有些地址在任何域名上（包括自定义域名）都会告诉爬虫 `Disallow: /`：

- **[预览地址](/docs/cli/previews)**，这样预览永远不会与它所预览的域名竞争。
- **[私有域名](/docs/cli/config)**，因为不登录就没有任何内容可以展示给爬虫。
