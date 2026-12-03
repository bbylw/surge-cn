---
title: 自定义域名
description: 用域名服务器、CNAME 或 A 记录把域名指向 Surge，以及域名的各个状态。
source: https://surge.sh/docs/platform/custom-domains
nav: 自定义域名
---

# 自定义域名

```txt
Name servers   ns1.surge.world  ns2.surge.world  ns3.surge.world  ns4.surge.world
CNAME          geo.surge.world
A              138.197.235.123
```

Surge 上的每个项目都可以免费运行在你自己的域名上——包含证书。一旦域名指向 Surge，发布到它与发布到子域名完全相同：

```sh
surge ./dist example.com
```

先发布，再指向 DNS：发布会立即成功，并把域名报告为 **waiting on dns**，同时给出需要添加的记录。把 DNS 指向 Surge 是唯一属于你的步骤。

把域名指向 Surge 有三种方式。它们的区别在于 DNS 由谁管理，以及访客如何被路由：

| | 域名服务器 | `CNAME` 记录 | `A` 记录 |
| --- | --- | --- | --- |
| DNS 管理 | 由 Surge 从 CLI 管理 | 在你的 DNS 服务商处 | 在你的 DNS 服务商处 |
| 覆盖范围 | 根域与所有子域名 | 子域名（根域需 `ALIAS`/`ANAME`） | 根域或任意子域名 |
| 路由 | 地理感知——最近的边缘节点 | 地理感知——最近的边缘节点 | 固定的单一地区 |
| 设置 | 注册商处四条 `NS` 记录 | 每个主机名一条记录 | 每个主机名一条记录 |

委派到 Surge 的域名服务器是推荐路径。DNS 必须留在原处时，`CNAME` 是正确选择。`A` 记录覆盖 `CNAME` 无法覆盖的情形：在不支持 `ALIAS` 类记录的服务商处的根域。

## 方式一：委派到 Surge 的域名服务器（推荐）

在注册商处把域名的域名服务器设置为：

```txt
ns1.surge.world
ns2.surge.world
ns3.surge.world
ns4.surge.world
```

之后 Surge 为整个域名应答 DNS。根域与所有子域名——包括让[子域名](#subdomains)可发布的通配符——都会解析到离每位访客最近的边缘节点，你的项目也不需添加或维护任何单独记录。

委派会把域名的*所有* DNS 移到 Surge，因此你当前依赖的任何记录——邮件、验证字符串、托管在别处的子域名——都需要用 [`dns` 命令](/docs/cli/domains)重建。在切换域名服务器之前添加它们，就不会有任何中断：

```sh
surge example.com dns add MX 10 mail.example.com
surge example.com dns add TXT @ "v=spf1 include:_spf.example.net ~all"
surge example.com dns add CNAME app app.example.dev
```

已委派的域名还会获得一张覆盖根域与所有子域名的通配符证书——见 [SSL 与 HTTPS](/docs/platform/ssl#custom-domains)。

## 方式二：在当前 DNS 服务商处使用 `CNAME` 记录

把 DNS 留在原处，将每个主机名指向 Surge 的 `CNAME` 目标：

```txt
www      CNAME   geo.surge.world
```

`geo.surge.world` 由 Surge 的域名服务器应答，因此 `CNAME` 同样是地理感知的——访客仍会解析到最近的边缘，而不需要服务商提供地理应答。为你发布的每个主机名添加一条记录，或添加一条通配符（`*`）记录，一次让所有子域名可发布。

根域（`example.com` 本身）不能带 `CNAME`——DNS 规范不允许。提供 `ALIAS`、`ANAME` 或"扁平化 `CNAME`"记录类型的服务商允许你照样把根域指向 `geo.surge.world`。在没有这类记录的服务商处，根域使用 [`A` 记录](#option-3-a-record-at-your-current-dns-provider)，`www` 使用 `CNAME`。

更早的目标 `geo.surge.sh` 与 `na-west1.surge.sh` 仍然有效，并且同样是地理感知的；已经使用它们的记录无需更改。

## 方式三：在当前 DNS 服务商处使用 `A` 记录 {#option-3-a-record-at-your-current-dns-provider}

把主机名直接指向一个 Surge 边缘地址：

```txt
@        A       138.197.235.123
```

这是 CLI 在每次等待 DNS 的发布之后打印的地址，适用于根域或任意子域名。代价在路由上：`A` 记录把主机名钉在单一地区，因此每位访客都由那个边缘节点服务，而不是最近的节点——发布输出会把它报告为 **using Surge A Record, not geo-aware**。同一份输出中的服务器表格列出了每个地区的地址；其中任何一个都可以作为 `A` 记录，把域名钉到那个地区。

有两点需要记住：

- 该主机名必须*只*解析到 Surge。把 Surge 地址与另一台主机的 `A` 记录混在一起会让访客在两者之间轮询，Surge 会认为该域名没有指向它。
- 最常见的安排是根域用 `A` 记录、`www` 用 `CNAME`。发布到你希望作为规范形式的那个；Surge 会[自动重定向另一个](#www-and-the-root-domain)。

## 检查状态 {#checking-the-status}

```sh
surge example.com status
```

（`surge example.com debug status` 是同一条命令。）自定义域名会经历三个状态，只有第一个属于你：

- **waiting on dns** —— 域名尚未解析到 Surge。下方会打印需要添加的确切记录。
- **securing** —— DNS 已正确，Surge 正在签发证书。无需操作。
- **live** —— 通过对边缘节点的真实请求验证，并给出可访问的 URL。

每次发布都会报告同样的状态，因此除非你想看着它发生，否则不必单独运行检查。DNS 变更的传播时间取决于服务商——记录就位的那一刻 Surge 就会接管域名。

还有一个状态适用于新注册账号发布的 `surge.sh` 子域名：

- **ready** —— 已发布，验证邮箱后即开始服务。新账号的 `surge.sh` 域名会在最初 90 分钟内正常服务；之后会显示 **ready**，直到账号邮箱通过验证。点击验证邮件中的链接（`surge verify` 会发送新的），它们就会恢复服务——无需重新发布。

## 记住域名

发布到该域名一次，Surge 就会把它记录在项目中的 [`CNAME` 文件](/docs/cli/publishing#the-cname-file)里——从此 `surge publish` 不需要参数。

## 子域名 {#subdomains}

每个子域名都是独立项目——自己的版本、自己的设置、自己的所有者：

```sh
surge ./www  example.com
surge ./docs docs.example.com
surge ./app  app.example.com
```

在已委派的域名上，每个子域名都已解析到 Surge；无需添加任何东西。在自有服务商处使用 `CNAME` 或 `A` 记录时，你发布的每个子域名都需要各自的记录——或者用一条指向 Surge 的通配符（`*`）记录覆盖全部。

## www 与根域 {#www-and-the-root-domain}

你不需要同时发布到两者。Surge 会自动把域名的 `www` 形式重定向到根域——反之亦然，如果你发布的是 `www` 形式。无论哪种方式，每个页面都只有一个规范 URL，这正是搜索引擎希望看到的。该重定向需要两个主机名都能到达 Surge：在已委派域名上自动生效，而使用 `CNAME` 或 `A` 时需要各一条记录。参见[简洁 URL](/docs/platform/clean-urls)。

## 为域名启用 HTTPS

域名解析到 Surge 后，会自动签发免费托管证书，并在到期前续期——`surge example.com status` 会显示这一过程。参见 [SSL 与 HTTPS](/docs/platform/ssl)。
