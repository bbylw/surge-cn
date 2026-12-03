---
title: 预览
description: 用 --preview 发布版本而不影响生产环境，准备好了再切换。
source: https://surge.sh/docs/cli/previews
nav: 预览
---

# 预览

预览会上传一个新版本，**但不改变生产环境所提供的内容**。你会得到一个可以检查、分享和测试的 URL——而生产环境会保持原样，直到你决定改变它。

```sh
surge publish --preview
```

```
$ surge ./dist publish --preview

   Running as you@example.com (Free)

        project: ./dist
         domain: lucid-example.surge.sh
           size: 4 files, 695 bytes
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

   Success! - Preview available at 1785787164375--lucid-example.surge.sh
```

（`--stage` 与 `-s` 是 `--preview` 的别名。）

## 预览 URL {#the-preview-url}

每个版本——无论预览还是正式发布——都会拥有自己的 URL，由与生产相同的 CDN 提供服务：预览会像真正的发布一样传播到[每个边缘节点](/docs/platform/cdn)，因此你检查的内容正是生产环境将要提供的内容，而且提供方式与生产完全一致。

主机名由版本 id 和域名构成：

| 域名 | 预览主机名 |
|--------|--------------|
| `surge.sh` 子域名，例如 `example.surge.sh` | `1785787164375--example.surge.sh` |
| 你自己的域名，例如 `example.com` | `1785787164375--example--com.surge.sh` |

自定义域名的预览位于 `surge.sh` 之下，因此无论你的 DNS 指向哪里，它们都能通过 HTTPS 正常工作——甚至在该域名本身上线之前。URL 的有效期与版本相同（Surge 为每个域名保留最近 100 个），因此它适用于：

- **审阅**：上线前把链接发给同事或客户。
- **测试**：让集成测试针对即将上线的确切内容运行。
- **历史**：最近的版本都可以在各自的 URL 上查看，由 `surge <domain> revs` 列出。

预览主机名的读取方式是 `<版本>--<域名>.surge.sh`：位于 `surge.sh` 下一级的域名直接写其名称，其他域名完整书写，每个点写成 `--`。旧格式的链接（`1785787164375-example.surge.sh`、`1785787164375--example-com.surge.sh`）仍然有效。

## 最新 URL {#the-latest-url}

把版本 id 换成 `latest`，该 URL 永远显示域名的最新版本，无论预览还是发布：

| 域名 | 最新主机名 |
|--------|-------------|
| `example.surge.sh` | `latest--example.surge.sh` |
| `example.com` | `latest--example--com.surge.sh` |

每次发布都会在 `Latest` 行打印它。下一次预览或发布时它会移动，某个版本被丢弃时会回退到前一个——所以这是一个交给审阅者、或放进 PR 模板一次就能长期使用的链接。要展示某个确切的构建，请使用该版本自己的 URL。

任何知道域名的人都能猜出它的最新 URL，因此预览的私密程度取决于域名本身：必须在上线前保密的内容，应该放在 [`--private`](/docs/cli/config#private-domains) 域名上，或放在 [AUTH](/docs/platform/auth) 文件之后。预览与最新 URL 都会执行这两种保护，并且永远不会被搜索引擎索引。

## 把预览发布出去

预览看起来没问题时，把它切换到生产环境：

```sh
surge example.com cutover
```

`cutover` 会把生产环境指向最新版本——也就是你刚才预览的那个。不会重新上传任何内容，切换是原子的。如果你预览了多个候选版本，可以指定要发布的版本：

```sh
surge example.com cutover 1719852000000
```

如果预览*不*对，丢弃它，生产环境根本不知道它存在过：

```sh
surge example.com discard 1719852000000
```

## 典型流程

```sh
surge publish --preview -m "redesigned pricing page"   # 上传候选版本
# ……检查预览 URL、分享、运行测试……
surge cutover                                          # 发布它
```

这也是 CI 的自然形态：每个分支构建都发布一个预览，合并到主分支时执行普通发布（或 `cutover`）。参见 [CI 与自动化](/docs/cli/automation)。

关于版本机制的完整说明——回滚、前滚、丢弃——见[版本](/docs/cli/revisions)。
