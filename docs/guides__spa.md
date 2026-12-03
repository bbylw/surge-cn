---
title: 发布单页应用
description: 用 200.html 让客户端路由的深层链接正常工作。
source: https://surge.sh/docs/guides/spa
nav: 单页应用
---

# 发布单页应用

带客户端路由的单页应用——React Router、Vue Router、SvelteKit 的静态适配器，任何使用真实 URL 的东西——只有一个托管需求：当访客直接落在 `/dashboard/settings` 时，服务器必须交给他应用外壳而不是 404，然后让路由器接手。

在 Surge 上，这个行为就是一个文件名。

## 200.html 文件

把应用外壳命名为 `200.html`（或以该名称附带一份 `index.html` 的副本），[Surge 就会为所有不匹配真实文件的路径提供它](/docs/platform/spa-routing)——状态码 `200`，URL 就是访客请求的地址。路由器启动，读取地址栏，渲染正确的视图。深层链接可用。刷新可用。分享链接可用。

```json
{
  "scripts": {
    "build": "vite build && cp dist/index.html dist/200.html",
    "deploy": "npm run build && surge ./dist publish"
  }
}
```

那个 `cp` 就是全部集成工作。对任何打包器都完全一样——唯一的要求是输出目录最终包含 `200.html`。

## 为什么用 200 而不是 404 技巧

有些托管通过从 404 页面提供外壳来伪造 SPA 路由。那会用 `404` 状态回应深层链接——搜索引擎和监控会在每条路由上看到错误。Surge 的 `200.html` 用 `200` 应答，因为你的路由并不是错误。把 [`404.html`](/docs/platform/custom-404) 留给它真正的用途：你的应用确实不认识的路径。

## 发布它

```sh
npm run deploy
```

整个应用——外壳、资源、两个特殊文件——会在发布期间传播到[每个边缘节点](/docs/platform/cdn)。应用的每条路由都由离每位访客最近的节点提供，因为每条路由*就是*外壳，而外壳无处不在。

首次发布会把域名写入输出目录中的 `CNAME` 文件；把它移到你的打包器会原样复制静态文件的位置（Vite 与 Astro 是 `public/`），以便在重建后保留——细节见 [Vite 指南](/docs/guides/vite)。

## Hash 路由什么都不需要

如果你的路由使用 `#` URL，那么每个路径实际上都是 `/`，普通的 `index.html` 已经处理好了。`200.html` 是给使用 History API 的路由器准备的——无论如何那都是你想要的，现在它只花一次文件复制。
