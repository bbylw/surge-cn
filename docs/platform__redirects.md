---
title: 重定向
description: 用 ROUTER 文件配置 301/302/307 重定向与路径模式。
source: https://surge.sh/docs/platform/redirects
nav: 重定向
---

# 重定向

重定向写在你发布目录根下名为 `ROUTER` 的文件中（无扩展名）。每行一条规则：状态码、要匹配的模式，以及要发送到的位置。

```txt
301   /contact   /about
```

`ROUTER` 文件是 Pro 功能——发布包含它的项目时，如果你还不是 Pro，CLI 会当场提示升级。参见[套餐](/docs/platform/plans)。

## 状态码

| 状态码 | 含义 |
|------|---------|
| `301` | 永久移动。浏览器与搜索引擎会更新到新 URL。 |
| `302` | Found——临时重定向，经典形式。 |
| `307` | 临时移动，并保留请求方法。原 URL 仍是规范地址。 |

内容确实迁移了就用 `301`；预计会撤销的临时绕行用 `302` 或 `307`。

## 模式路由

命名段可以捕获路径的一部分并代入目标：

```txt
301   /my-blog/:title   /articles/:title
```

现在 `/my-blog/my-first-post` 会重定向到 `/articles/my-first-post`。段名由你决定。这是整体迁移 URL 结构时的工具——例如从 WordPress 风格的结构迁出：

```txt
301   /:year/:month/:day/:slug   /blog/:slug
```

## 查询字符串与尾斜杠

规则只匹配路径。请求的查询字符串会一并带到目标，因此在 `301 /contact /about` 下，对 `/contact?ref=hn` 的请求会落到 `/about?ref=hn`。尾斜杠也会被宽容对待：`/contact/` 同样匹配 `/contact` 规则（文件中其他位置的精确匹配仍然优先）。

## 外部重定向

目标可以是另一台主机上的完整 URL：

```txt
307   /blog   https://medium.com/surge-sh
```

## 一份完整的 ROUTER

```txt
301   /:year/:month/:day/:slug   /blog/:slug
301   /contact                   /about
307   /code                      https://github.com/sintaxi/surge
```

规则每行一条，像其他文件一样随项目发布——因此你的重定向表与代码一起版本化，[回滚](/docs/cli/revisions)某个版本也会回滚它的重定向。`ROUTER` 文件本身永远不会被提供。

注意，Surge 已经自动完成的重定向不需要 `ROUTER` 规则——尾斜杠、`www` 折叠与 HTTPS 强制分别在[简洁 URL](/docs/platform/clean-urls)与 [SSL](/docs/platform/ssl)中说明。
