---
title: 分析与诊断
description: 流量、受众、带宽用量与网络负载——另有域名状态、审计、文件与缓存刷新。
source: https://surge.sh/docs/cli/analytics
nav: 分析与诊断
---

# 分析与诊断

Surge 在边缘为每个项目收集流量分析——没有脚本标签，没有 Cookie 横幅，不往你的页面里加任何东西，访客也无需加载任何东西——并直接在终端中渲染出来。`stats` 系列动词回答你真正关心的受众问题；`debug` 系列动词让你逐个节点地检查平台，因为在 CDN 上"它工作正常吗？"实际上是十个问题、十个答案。它们都先接受目标，当你在项目目录内时会从当前目录解析。

## 统计

### traffic

```sh
surge example.com stats traffic
```

总览：过去两周独立访客的柱状图，访问量与连接数及其日环比变化，走加密的流量占比，缓存命中率——另外还有当天访问最多的页面、404、重定向和来源。

### audience

```sh
surge example.com stats audience
```

访问者是谁：浏览器、操作系统和设备类型及其数量。

### usage

```sh
surge example.com stats usage
```

带宽：今天与昨天各文件提供的字节数，以及月度预测总量——这样你就能在重资产成为问题之前发现它们。

### load

```sh
surge example.com stats load
```

按网络中的数据中心绘制的连接量。适合了解你的流量落在世界何处。

---

## 诊断 {#debug}

### status

```sh
surge example.com debug status
surge example.com status          # 同一条命令
```

域名本身的状态：**waiting on dns**（尚未指向 Surge——会打印需要添加的记录）、**securing**（正在签发证书）、**ready**（新账号的 `surge.sh` 域名，已发布，邮箱验证后即开始服务），或 **live**（正在服务，并已对边缘节点验证）。当域名表现异常时，这是第一个该运行的命令；它会告诉你球在谁那边。这些状态在[自定义域名](/docs/platform/custom-domains#checking-the-status)中有说明。

### files

```sh
surge example.com debug files
```

列出当前版本中的每个文件及其大小——这是 CDN 实际所提供内容的清单，而不是你磁盘上的内容。

### audit

```sh
surge example.com debug audit
```

询问每个边缘节点它为这个域名提供什么：版本、文件数、总大小以及 SSL 证书状态。如果某次发布或证书在某个人那里看起来不一致，`audit` 会逐节点告诉你网络是否一致。

### bust {#bust}

```sh
surge example.com debug bust
```

清除项目在所有边缘节点上的缓存，强制下一次请求拉取最新内容。发布本身就会正确失效，因此日常并不需要它——它是"确保万无一失"的杠杆，并会打印确认清除的节点。

### certs 与 encrypt

`debug certs` 检查为域名安装的证书，`debug encrypt` 手动签发托管证书。两者都在 [SSL 证书](/docs/cli/ssl)中说明。
