---
title: 域名与 DNS
description: 发布到你自己的域名、委派给 Surge 的域名服务器，并用 CLI 管理 DNS 记录。
source: https://surge.sh/docs/cli/domains
nav: 域名与 DNS
---

# 域名与 DNS

在 Surge 上自定义域名是免费的。发布到自定义域名与发布到子域名的方式相同：

```sh
surge ./dist example.com
```

要让域名可以解析，它必须指向 Surge——可以通过委派到 Surge 的域名服务器、`CNAME` 记录或 `A` 记录。记录内容、三者之间的取舍，以及域名的各个状态（**waiting on dns** → **securing** → **live**），都在[自定义域名](/docs/platform/custom-domains)中说明。在域名指向 Surge 之前，每次发布都会打印需要添加的确切记录；任何时候都可以用 [`surge <domain> status`](/docs/cli/analytics#status) 查看当前状态。

本页介绍 CLI 一侧：Surge 为已委派域名应答的 DNS 记录。

## 管理 DNS 记录

一旦域名委派给 Surge 的域名服务器（`ns1`–`ns4.surge.world`，裸 `surge <domain> dns` 也会打印它们），`dns` 命令就可以管理你的自定义记录——不需要控制面板。在 Surge 提供服务的域名上，这就是保持邮箱、子域名和验证记录正常工作的方式：

```sh
surge example.com dns list                        # 查看记录
surge example.com dns add <type> <name> <value>   # 添加记录
surge example.com dns rem <id>                    # 删除记录
```

例如：

```sh
# 把子域名指向别处
surge example.com dns add CNAME app app.example.dev

# 搜索引擎控制台的域名验证
surge example.com dns add TXT @ "google-site-verification=…"

# 邮件——MX 记录在值之前要先写优先级
surge example.com dns add MX 10 mail.example.com
surge example.com dns add MX @ 10 mail.example.com   # 显式主机名形式
```

添加或删除记录会打印结果记录集以及 `Success` 确认。每条记录都有一个 id，显示在列表中，`rem` 接受的就是它。

DNS 管理适用于委派给 Surge 域名服务器的顶级域名（`example.com`，而不是 `sub.example.com`）。请在切换域名服务器*之前*添加你已有的记录，这样一切都能无缝衔接。

## 查看完整区域

`dns list` 显示*你*添加的记录。要查看 Surge 为该域名应答的所有内容——包括它自动管理的记录——请使用 `zone`：

```sh
surge example.com zone
```

它会以 BIND 格式打印域名的完整区域：SOA、NS 以及所有记录。`zone` 也支持与 `dns` 相同语法的 `add` 和 `rem`，用于极少见的覆盖托管记录的场景。

## 子域名

每个子域名都是独立的项目——`surge ./docs docs.example.com`——拥有自己的版本、设置和所有者。各种 DNS 配置需要什么，见[子域名](/docs/platform/custom-domains#subdomains)。
