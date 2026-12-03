---
title: 指南
description: 按任务组织的完整走查：发布各框架的构建产物、接入 CI 预览、从其他托管平台迁移。
source: https://surge.sh/docs/guides/
---

# 指南

[CLI 文档](/docs/cli/)讲解每条命令，[平台文档](/docs/platform/)讲解服务如何工作。指南是第三类内容：针对你真正带着来的那个任务，从头到尾的完整走查，不假设任何前提，也不留下任何悬而未决的部分。

每篇指南的结尾都一样，因为经由 Surge 的每条路径结尾都一样：命令结束之前，你的项目已经传播到 [CDN 的每个边缘节点](/docs/platform/cdn)——所有地方立刻生效，而且可以撤销。

## 发布框架的构建产物

任何能生成静态文件目录的工具都可以配合 Surge 使用——下面这些覆盖了细节上的差异，例如 `CNAME` 文件放在哪里才能在构建后保留：

- [发布 Vite 项目](/docs/guides/vite)
- [发布 Astro 项目](/docs/guides/astro)
- [发布 Eleventy 项目](/docs/guides/eleventy)
- [发布单页应用](/docs/guides/spa)——React Router、Vue Router 或任何客户端路由

## 自动化

- [从 GitHub Actions 发布](/docs/guides/github-actions)——每个拉取请求一个预览，合并后发布到生产

## 域名

- [把项目放到自己的域名上](/docs/guides/custom-domain)——从注册商到 `live` 的完整路径

## 迁移

- [从 GitHub Pages 迁移](/docs/guides/github-pages)
- [从 Netlify 迁移](/docs/guides/netlify)

用的工具不在其中？做法形状总是一样：先构建，然后 `surge <输出目录> <域名>`。只要你的工具能生成一个文件夹，你就已经完成了——[快速开始](/docs/getting-started)是通用版本。
