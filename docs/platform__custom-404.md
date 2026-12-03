---
title: 自定义 404 页面
description: 用项目根目录的 404.html 提供未找到页面。
source: https://surge.sh/docs/platform/custom-404
nav: 自定义 404
---

# 自定义 404 页面

当访客请求一个不存在的页面时，如果项目中有 `404.html`，Surge 就会提供它——样式与项目其余部分一致，内容由你决定——并附带正确的 `404 Not Found` 状态码。

把这个文件放到你发布目录的根下：

```txt
my-project/
├── index.html
├── about.html
└── 404.html
```

然后照常部署。项目上每个未匹配的 URL 现在都会渲染你的页面：

```sh
surge publish
```

一个好的 404 页面很小、加载即时，并给出前进的方向——回首页的链接、导航，或搜索框。由于它只是项目中的一个页面，它可以像其他页面一样使用项目的 CSS 与资源。

许多静态生成器能替你生成 `404.html`（Jekyll、Hugo、Astro 等都有这一约定）——如果你的工具会生成，它在 Surge 上无需额外配置即可工作。

在构建单页应用？你很可能应该改用 [`200.html`](/docs/platform/spa-routing)，这样未匹配的 URL 会启动你的应用，而不是走进死胡同。
