---
title: 从 GitHub Pages 迁移
description: 两个平台共用 CNAME 约定，多数项目几分钟即可迁移完毕。
source: https://surge.sh/docs/guides/github-pages
nav: 从 GitHub Pages 迁移
---

# 从 GitHub Pages 迁移

Surge 与 GitHub Pages 共用 `CNAME` 约定——仓库中指明自定义域名的那个文件对两者含义相同。多数项目几分钟就能迁移完，而且因为两个托管在 DNS 切换之前都会继续服务，不存在停机窗口。

## 1. 发布你已有的内容

找到 Pages 所服务的目录——仓库根目录、`/docs`，或你的构建输出——先把它发布到一个测试域名：

```sh
surge ./docs my-project.surge.sh
```

如果 Pages 之前替你构建 Jekyll，请在本地构建并发布结果：

```sh
bundle exec jekyll build
surge ./_site my-project.surge.sh
```

检查那个 `.surge.sh` URL。那就是你的项目运行在 [Surge CDN](/docs/platform/cdn) 上——在你还没碰 DNS 之前就已传播到所有地区。

## 2. 发布到真正的域名

仓库中已有的 `CNAME` 文件已经指明了它，所以：

```sh
surge ./docs publish
```

会直接从文件读取域名。输出会报告 **waiting on dns** 并给出需要添加的记录——你的项目已在边缘暂存，等待域名到来。

## 3. 迁移 DNS

在你的 DNS 服务商处，把 Pages 的记录（`185.199.108–111.x` 的 A 记录，或指向 `username.github.io` 的 `CNAME`）替换为 Surge 的——可以[委派到 Surge 的域名服务器，或 CNAME 到边缘](/docs/guides/custom-domain#2-point-the-domain-at-surge)。在传播完成之前，访客到达 Pages；之后到达 Surge。整个过程中两边提供相同的内容——没有空档，没有紧迫感，也不需要维护页。

```sh
surge example.com debug status
```

会在它变为 **live** 的那一刻告诉你，并且是对实际边缘节点验证过的。证书会在 **securing** 阶段自动签发——无需配置。

## 你获得了什么

发布与推送解耦：可以从你的机器、从 [CI](/docs/guides/github-actions)、从任何地方发布——不必等 Pages 构建，仓库也可以保持私有而不必讨论套餐。每次发布都是一个[可瞬时回滚的版本](/docs/cli/revisions)。[预览](/docs/cli/previews)也唾手可得。而未找到页面仍然只是 [`404.html`](/docs/platform/custom-404)，与从前一样。

一个诚实的边界：`username.github.io` 域名属于 GitHub，无法迁移——这次迁移适用于运行在自定义域名上的项目，或准备拥有一个自定义域名的项目。自定义域名在 [Surge 上免费](/docs/platform/plans)，并包含证书。
