---
title: 发布 Vite 项目
description: 构建 Vite 项目并用一条命令发布 dist 目录。
source: https://surge.sh/docs/guides/vite
nav: Vite
---

# 发布 Vite 项目

Vite 会构建出由纯静态文件组成的 `dist/` 目录——正是 Surge 所发布的东西。从全新项目到上线，总耗时约两分钟，其中大部分是 npm。

## 构建并发布

```sh
npm create vite@latest my-project
cd my-project
npm install
npm run build
surge ./dist my-project.surge.sh
```

这就是全部流程。发布输出确认你的项目传播到 [Surge CDN](/docs/platform/cdn) 的每个节点——当它打印 `Success!` 时，你已在全球上线：

```
$ surge ./dist lucid-example.surge.sh

   Running as you@example.com (Free)

        project: ./dist
         domain: lucid-example.surge.sh
           size: 3 files, 672 bytes
         upload: [=========================] 100%
            CDN: [=========================] 100%
     encryption: [=========================] 100%

  ┌──────────┬────────────────────────────────────────────────────────────────┬───────────────────────┐
  │   CERT   │   *.surge.sh, surge.sh                                         │   auto-renew          │
  ├──────────┼────────────────────────────────────────────────────────────────┼───────────────────────┤
  │   DNS    │   using Surge Name Servers                                     │   geo-aware           │
  └──────────┴────────────────────────────────────────────────────────────────┴───────────────────────┘
  ┌──────────┬──────────────────┬───────────────────────┬─────────────────────┬─────────────┬─────────┐
  │   HTTP   │   sfo.surge.sh   │   US, San Francisco   │   138.197.235.123   │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   lhr.surge.sh   │   GB, London          │   46.101.67.123     │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   yyz.surge.sh   │   CA, Toronto         │   159.203.50.177    │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   jfk.surge.sh   │   US, New York        │   159.203.159.100   │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   ams.surge.sh   │   NL, Amsterdam       │   188.166.132.94    │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   fra.surge.sh   │   DE, Frankfurt       │   138.68.112.220    │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   sgp.surge.sh   │   SG, Singapore       │   139.59.195.30     │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   blr.surge.sh   │   IN, Bangalore       │   139.59.50.135     │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   syd.surge.sh   │   AU, Sydney          │   45.76.126.95      │   Vultr     │   ✔ ◍   │
  │   HTTP   │   nrt.surge.sh   │   JP, Tokyo           │   172.104.96.133    │   Linode    │   ✔ ◍   │
  └──────────┴──────────────────┴───────────────────────┴─────────────────────┴─────────────┴─────────┘
   Live preview ................................................ 1785787164375--lucid-example.surge.sh
   Latest ............................................................. latest--lucid-example.surge.sh
   Production ................................................................. lucid-example.surge.sh

   Success! - Published to lucid-example.surge.sh

   domain written to dist/CNAME
```

## 让域名在构建之间保留

首次发布把域名写入了 `dist/CNAME`——但 `vite build` 会清空并重建 `dist/`，下一次构建就会丢失它。把它移到 `public/`，Vite 会在每次构建时原样复制该目录：

```sh
mv dist/CNAME public/CNAME
```

现在域名随每次构建一起旅行，发布时无需参数：

```sh
npm run build && surge ./dist publish
```

## 做成脚本

```json
{
  "scripts": {
    "build": "vite build",
    "deploy": "vite build && surge ./dist publish"
  }
}
```

`npm run deploy` 现在一步完成构建与发布——对你自己、对[组织](/docs/cli/teams)里的队友、以及对 [CI](/docs/guides/github-actions) 都一样。

## 如果使用了路由

Vite + React Router（或 Vue Router，或任何使用真实 URL 的客户端路由）需要额外一个文件，才能让深层链接在刷新后依然可用——见[发布单页应用](/docs/guides/spa)。

## 自定义域名

用同样的方式发布到自己的域名——`surge ./dist example.com`——输出会带你完成 DNS 指向。完整路径见[把项目放到自己的域名上](/docs/guides/custom-domain)。
