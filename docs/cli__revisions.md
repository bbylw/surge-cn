---
title: 版本
description: 每次发布都会创建一个版本，最近 100 个被保留。列出、回滚、前滚、切换与丢弃——瞬时完成。
source: https://surge.sh/docs/cli/revisions
nav: 版本
---

# 版本

每次发布都会创建一个版本——项目完整、不可变的快照，并拥有自己的[预览 URL](/docs/cli/previews#the-preview-url)。Surge 为每个域名保留最近 100 个版本；更早的会随着新版本到来而淘汰。生产环境只是指向其中一个版本的指针，而版本命令就是移动这个指针。发布了坏东西？你离上一个版本只有一条命令。

## 列出所有版本

`surge list` 会列出你的域名与你所在组织的域名，最新的在前。`revs` 显示单个项目的版本，最新的在最后：

```
$ surge vivid-example.surge.sh revs

  1785786900000--vivid-example.surge.sh  Just now  you@example.com  4 files  695.0B  new hero section
  1785787164375--vivid-example.surge.sh  Just now  you@example.com  4 files  695.0B  fix nav on mobile
```

当前为生产环境提供服务的版本会被高亮。每一行显示该版本的预览 URL、时间、发布者、大小和[消息](/docs/cli/publishing#messages)——写好消息，这里就会成为你发布过的一切的日志。（在项目目录内，裸 `surge revs` 效果相同。）

## 在版本之间移动

```sh
surge example.com rollback    # 提供上一个版本
surge example.com rollfore    # 提供下一个版本
surge example.com cutover     # 提供最新版本
```

```
$ surge vivid-example.surge.sh rollback

   ⟲ Rollback

  1785786900000--vivid-example.surge.sh    /└───   1785787164375--vivid-example.surge.sh
  by you@example.com              /        by you@example.com
  4 files, 695 size                       \        4 files, 695 size
  Tue, 04 Aug 2026 02:35:00 GMT            \┌───   Tue, 04 Aug 2026 02:39:24 GMT

  ┌──────────┬────────────────────────────────────────────────────────────────────────────────────────┐
  │          │   ns1.surge.world   ns2.surge.world     or CNAME…                                      │
  │    NS    │   ns3.surge.world   ns4.surge.world     geo.surge.world                                │
  ├──────────┼──────────────────┬───────────────────────┬─────────────────────┬─────────────┬─────────┤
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

   Done! - vivid-example.surge.sh now serving revision 1785786900000--vivid-example.surge.sh
```

两张卡片是生产环境在其间移动的两个版本——指针从较新的走向较旧的——表格确认了全网的变更，最后给出当前提供服务的版本。

- **`rollback`** 让生产环境后退一个版本。再次运行可以继续后退。
- **`rollfore`** 让生产环境前进一个版本——回滚的撤销操作。
- **`cutover`** 让生产环境跳到最新版本，或跳到指定版本：`surge example.com cutover 1719765600000`。[预览](/docs/cli/previews)就是这样上线的。

这三者都是指针移动，所以是瞬时的：每个版本都已存储在平台上，在它们之间移动生产环境既不上传也不重建——指针在命令运行的时间内切换过[每个边缘节点](/docs/platform/cdn)。在最糟糕的时刻发错了东西？修复比惊慌更快。如果指针已经在你要求的位置，命令会报告 `Unchanged` 并且什么也不做。

注意，正常发布会自动切换：一个已回滚的项目如果收到新的发布，就会提供新版本。要上传但不切换，请使用 `--preview`。

## 丢弃版本

把某个版本从系统中彻底移除：

```sh
surge example.com discard 1719852000000
```

如果被丢弃的版本正在为生产环境服务，生产环境会移动到相邻的版本（CLI 会说明移动的方向）。丢弃唯一的版本，项目就会下线。

## 拆除项目 {#tearing-down-a-project}

要彻底下线一个项目——每个版本都从每个边缘节点消失：

```
$ surge vivid-example.surge.sh teardown

   Success - vivid-example.surge.sh has been removed.
```

拆除会把项目从你的账号中移除。它不会影响 DNS 记录或你的域名注册，因此之后重新发布到同一域名与第一次发布完全一样。
