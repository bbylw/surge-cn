---
title: 简洁 URL
description: 自动的无扩展名 URL、尾斜杠规范化与 www 折叠。
source: https://surge.sh/docs/platform/clean-urls
nav: 简洁 URL
---

# 简洁 URL

在多数服务器上，简洁 URL 需要真正的工作——重写规则、框架配置、样板代码。在 Surge 上，每个项目都自动拥有：

- `/hello-world` 提供 `hello-world.html`
- 当内容为 `foo/bar.html` 时，`/foo/bar/` 重定向到 `/foo/bar`
- 当内容为 `foo/bar/index.html` 时，`/foo/bar` 重定向到 `/foo/bar/`
- `www.example.com` 重定向到 `example.com`（或相反——你发布到的那个形式是规范形式）
- `http://` 可以[重定向到 `https://`](/docs/platform/ssl#forcing-https)

用普通的 `.html` 文件构建项目，并链接到不带扩展名的路径——Surge 会解析它们。目录形式的 URL（由 `guide/index.html` 支撑的 `/guide/`）同样有效；选择你喜欢的形状，另一种会解析或重定向到它。

## 为什么这些重定向重要

在多个 URL 上提供同一个页面——带与不带尾斜杠、带与不带 `www`——会把你的搜索排名与分析数据分散到重复项上。Surge 的重定向保证每个页面恰好有一个规范 URL，其他一切都以正确的重定向指向它。无需配置，也无法弄错。
