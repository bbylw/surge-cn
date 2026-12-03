---
title: 发布 Astro 项目
description: 构建 Astro 项目并发布它的 dist 目录；404 页面与自定义域名。
source: https://surge.sh/docs/guides/astro
nav: Astro
---

# 发布 Astro 项目

Astro 是静态优先的：`astro build` 会输出一个装满成品 HTML 的 `dist/` 目录，而 Surge 正是把成品 HTML 目录放到网上。两者之间不需要适配器、不需要配置、也不需要服务器。

## 构建并发布

```sh
npm create astro@latest my-project
cd my-project
npm run build
surge ./dist my-project.surge.sh
```

发布会在命令运行期间传播到[每个边缘节点](/docs/platform/cdn)——`Success!` 表示已在所有地区上线，而不是排队中。

## 让域名在构建之间保留

首次发布把域名写入了 `dist/CNAME`——但下一次 `astro build` 会重建 `dist/`，从而丢失它。Astro 会把 `public/` 中的所有内容直接复制进构建产物，所以那里才是该文件的归宿：

```sh
mv dist/CNAME public/CNAME
```

之后每次构建都会带着自己的域名，`surge ./dist publish` 无需参数。把它接入脚本：

```json
{
  "scripts": {
    "build": "astro build",
    "deploy": "astro build && surge ./dist publish"
  }
}
```

## 404 页面

添加 `src/pages/404.astro`，Astro 就会输出 `404.html`——这正是 [Surge 为缺失路径提供的文件](/docs/platform/custom-404)。像设计项目中的其他页面那样设计你的未找到页；平台侧无需任何配置。

## 视图过渡、孤岛与客户端 JS

Astro 的所有客户端行为都以静态资源形式交付，因此与其他内容一样发布。Surge 唯一不运行的是 Astro 的 SSR（`output: 'server'`）——Surge 提供文件，而不执行文件。Astro 默认的静态输出才是合适的选择。

## 自定义域名

`surge ./dist example.com`，然后按照输出打印的 DNS 记录操作——[完整走查](/docs/guides/custom-domain)涵盖委派、证书与强制 HTTPS。
