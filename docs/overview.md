---
title: Surge 文档
description: 把静态网站发布到 Surge 所需的一切——从第一次发布到完全自动化。
source: https://surge.sh/docs/
nav: 概览
---

# Surge 文档

发布并运营 Surge 项目所需的一切——从第一次发布到完全自动化。

```sh
npm install --global surge
surge publish
```

## 从哪里开始

- **[CLI](/docs/cli/)** —— `surge` 命令行工具：发布、预览、版本、域名、团队与分析。
- **[指南](/docs/guides/)** —— 按任务组织的完整走查：发布各种框架的构建产物、接入 CI 预览、从其他托管平台迁移。
- **[平台](/docs/platform/)** —— 托管服务本身：自定义域名、SSL、简洁 URL、客户端路由、重定向与 CDN。
- **[API](/docs/api/)** —— CLI 所依赖的 HTTP 接口：令牌、部署、版本、DNS，以及所有端点。
- **[SDK](/docs/sdk/)** —— `surge-sdk`，CLI 背后的 JavaScript 库——把发布能力加到自己的工具里。

## 安装

```sh
npm install --global surge
```

需要 Node.js 18 或更高版本。首次发布时 CLI 会引导你创建账号。

## 发布

```sh
surge publish
```

选择项目目录与域名，几秒之后网站即可在全球 10 个地区访问。详见[快速开始](/docs/getting-started)。

## 关于本文档

本文档译自官方英文文档 [surge.sh/docs](https://surge.sh/docs/)。命令、代码与配置示例保持原样；如与上游有出入，以上游版本为准。
