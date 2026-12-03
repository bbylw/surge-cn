---
title: 把项目放到自己的域名上
description: 从注册商到 live 的完整路径：发布、指向 DNS、观察上线、强制 HTTPS。
source: https://surge.sh/docs/guides/custom-domain
nav: 自定义域名
---

# 把项目放到自己的域名上

在 Surge 上自定义域名是免费的，证书包含在内并自动签发。这是完整路径：从注册商处的域名到 `live`，平台会在每一步告诉你球在谁那边。

## 1. 发布到该域名

不必等 DNS——先发布：

```sh
surge ./dist example.com
```

发布会立即成功（你的文件已在 [CDN](/docs/platform/cdn) 上暂存），输出会把域名报告为 **waiting on dns**，并给出需要添加的确切记录。这个状态是平台对"为什么还没上线？"的诚实回答——而它是唯一属于你的步骤。

## 2. 把域名指向 Surge {#2-point-the-domain-at-surge}

从三种方式中选一种——[在自定义域名页有深入对比](/docs/platform/custom-domains)：

```txt
Name servers   ns1.surge.world  ns2.surge.world  ns3.surge.world  ns4.surge.world
CNAME          geo.surge.world
A              138.197.235.123
```

推荐委派到域名服务器：地理感知路由、覆盖根域与所有子域名，并可以从 [CLI](/docs/cli/domains)管理额外记录。切换之前，先重建域名当前依赖的所有记录。想保留现有服务商的 DNS？子域名使用 `CNAME`，根域使用 `A` 记录（或服务商提供的 ALIAS/ANAME）。

## 3. 观察它上线

```sh
surge example.com status
```

域名会经历三个状态，只有第一个属于你：**waiting on dns**（添加上面的记录）→ **securing**（DNS 已正确；Surge 正在签发证书——无需操作，也不收费）→ **live**（用真实请求对实际边缘节点验证，而不是控制面板的乐观说法）。唯一的等待是你的注册商处的 DNS 传播；记录就位的那一刻 Surge 就会接管该域名。

## 4. 强制 HTTPS

上线之后，用 `--force https` 发布，把所有纯 HTTP 流量永久重定向：

```sh
surge ./dist example.com --force https
```

该选择会作为[项目配置](/docs/cli/config)持久保留。要让浏览器也坚持使用 HTTPS，可以设置 HSTS max-age：`surge example.com config --hsts 31536000`。更多内容见 [SSL 与 HTTPS](/docs/platform/ssl#forcing-https)。

## 你会得到什么

`www` 会自动折叠到根域（或相反——你发布的那个成为规范形式）。已委派域名的每个子域名都可以作为独立项目发布——`surge ./docs docs.example.com`——各自拥有[版本](/docs/cli/revisions)与设置。证书永久自动续期；没有第 5 步。
