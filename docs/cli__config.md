---
title: 项目配置
description: 用 surge config 查看和修改项目设置。
source: https://surge.sh/docs/cli/config
nav: 项目配置
---

# 项目配置

每个项目都带有一小组平台设置——控制边缘节点如何为它提供服务的开关。`config` 命令用于查看和修改它们，修改会立即在[每个边缘节点](/docs/platform/cdn)生效：无需重新发布，也没有需要等待的缓存。

## 查看配置

```sh
surge example.com config
```

以 `key: value` 对的形式打印项目当前设置。新项目没有任何设置，会打印 `Empty`——下面的每项设置都是可选的，缺失即表示采用合理默认值。（在项目目录内，裸 `surge config` 效果相同。）

## 修改配置

把任何设置作为标志传入；传入 `null` 将其清除并恢复默认值：

```sh
surge example.com config --force https      # 设置
surge example.com config --force null       # 清除
```

命令会打印结果配置，让你能确认当前确切生效的内容。

## 设置项 {#the-settings}

| 设置 | 取值 | 控制什么 |
|---------|--------|------------------|
| `force` | `http`、`https` | 把所有流量重定向到某个协议。对几乎所有项目来说 `https` 都是正确的值——用 `--force https` 发布时会替你设置好。 |
| `redirect` | 一个域名 | 用重定向到另一个域名来应答所有请求——已退役的域名用它把访客送往继任者。 |
| `cors` | 一个域名、`*` | 允许来自某个源或任意源的跨源请求。[`CORS` 文件](/docs/platform/cors)在代码中按项目实现这一点；该设置则从平台侧完成。 |
| `hsts` | 秒数 | 发送带有指定 max-age 的 `Strict-Transport-Security` 头，告诉浏览器坚持使用 HTTPS。 |
| `private` | `true`、`false` | 要求整个域名登录后才能访问。能发布它的人可以进入；其他人会看到登录页，爬虫会得到 `Disallow: /` 的 robots.txt。[`AUTH` 文件](/docs/platform/auth)则按路径实现这一点。 |

每项设置在每个套餐中都可用，包括 `cors` 和 `private`。

## 私有域名 {#private-domains}

`private` 也可以在发布时作为标志使用——`surge ./dist example.com --private` 一步完成发布并锁定域名，`--public` 则把它翻回去：

```sh
surge example.com config --private     # 锁定域名
surge example.com config --public      # 重新开放
```

私有域名只服务于能发布它的人：拥有它的[组织](/docs/cli/teams)成员，或你自己的域名下的你本人，以及在[组织之前被邀请的人](/docs/cli/teams#collaborators-from-before-orgs)。有人加入或离开组织会立即生效，无需重新发布。服务方式的其他方面不变：证书照常签发，预览照常工作，域名全程保持在线。当某些路径应当公开、另一些需要保护，或者需要让特定的外部人员进入时，这种粒度由 [`AUTH` 文件](/docs/platform/auth)承担。

## 来自项目文件的配置

日常行为大多根本不通过 `config` 设置——它们由你发布目录中的文件驱动，并随每次发布一同传递：

| 文件 | 控制什么 |
|------|----------|
| `CNAME` | 项目的域名。见[发布](/docs/cli/publishing#the-cname-file)。 |
| `.surgeignore` | 排除在发布之外的文件。见[发布](/docs/cli/publishing#ignoring-files)。 |
| `AUTH` | 密码保护与受保护路径（Pro）。见[平台文档](/docs/platform/auth)。 |
| `CORS` | 跨源资源共享。见 [CORS](/docs/platform/cors)。 |
| `ROUTER` | 重定向与路由规则（Pro）。见[重定向](/docs/platform/redirects)。 |
| `200.html` | 单页应用的客户端路由。见 [SPA 路由](/docs/platform/spa-routing)。 |
| `404.html` | 未找到页面。见[自定义 404 页面](/docs/platform/custom-404)。 |

这种划分是有意为之：任何应当与代码一起版本化的内容都存在于项目*之中*，并随版本一起回滚。任何关于运行中服务的内容——哪个版本在线、协议强制、平台侧重定向——都是 `config`，作用于域名本身，与上面发布了什么无关。
