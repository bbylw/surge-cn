---
title: 跨源资源共享
description: 用 CORS 文件让其他域名加载你的项目资源。
source: https://surge.sh/docs/platform/cors
nav: CORS
---

# 跨源资源共享

浏览器默认阻止某些资源的跨源使用——从另一个域名引用的网页字体、`fetch()` 请求、WebGL 纹理、部分 SVG 用法。如果 Surge 上的项目托管了你的*其他*域名需要加载的资源，用发布目录根下的 `CORS` 文件（无扩展名）为它启用 CORS。

这是把 Surge 项目用作资源托管时的配置：在多个站点间共享的字体、图标集、你的应用要抓取的数据文件。

## 允许任意源

在文件中放一个 `*`：

```sh
echo '*' > CORS
surge publish
```

之后每个响应都会带上 `Access-Control-Allow-Origin`，允许任意源使用这些资源。对公开资源——字体、图标、开放数据——这是正确的选择。

## 只允许特定源

改为逐行列出源：

```txt
https://example.com
https://blog.example.com
```

只有这些源被允许；来自其他地方的请求仍会得到浏览器的默认阻止。

## 说明

- `CORS` 文件本身永远不会被提供。
- CORS 在所有套餐中都免费。同样的策略也可以不用文件、从平台侧设置：`surge <domain> config --cors`（见[设置项](/docs/cli/config#the-settings)）。
- 该策略作用于整个项目。如果只想共享部分资源，把它们放进单独的项目（例如专用的 `assets.example.com`），再给那个项目添加 `CORS` 文件。
