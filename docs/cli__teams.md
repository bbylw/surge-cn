---
title: 团队
description: 通过组织共享 Surge：成员各自登录，域名归组织所有。
source: https://surge.sh/docs/cli/teams
nav: 团队
---

# 团队

团队通过[组织](/docs/cli/orgs)共享 Surge。每个人都用自己的身份登录，域名归组织所有，因此没有人需要共享密码，也没有任何东西依赖某个人的登录。人来人往；域名、版本与设置都留在组织里。

## 设置

```sh
surge orgs acme create --name "Acme Inc."   # 你成为管理员
surge orgs acme invite                      # 打印一个码——每位队友一个
```

把各自的码（或码下面打印的领取链接）发给每位队友。他们用自己的账号加入，用哪个账号登录就用哪个：

```sh
surge claim tiger73azqrk
```

链接（`https://auth.surge.sh/claim/tiger73azqrk`）可以在浏览器中完成同样的事，适合没有终端的队友：登录，或用 Google、GitHub 继续以创建账号，然后接受。

一个码只能使用一次，7 天后过期。`surge orgs` 会列出你所在的每个组织及其成员和角色。

## 以团队身份发布

在域名首次发布时把组织放在前面：

```sh
surge ./dist acme:docs.acme.com
```

从此该域名属于 acme，任何成员都可以照常发布——不需要前缀：

```sh
surge ./dist docs.acme.com
```

## 引入你已有的域名

```sh
surge docs.acme.com transfer acme
```

服务方式不会改变：同样的内容、版本、证书和 DNS。变化的是谁能发布和拆除该域名。参见[移动域名](/docs/cli/orgs#moving-a-domain)。

## 私有域名

组织拥有的[私有域名](/docs/cli/config#private-domains)会接纳每位成员，而 [`AUTH` 文件](/docs/platform/auth)中的 `collaborators` 指的是同一批人。有人加入或离开会立即生效，无需重新发布。

## CI

给 CI 一个属于组织的令牌，并以 `SURGE_TOKEN` 提供：

```sh
surge orgs acme tokens add -m "ci"
```

它以 acme 的身份发布：组织的域名，新建的域名也会归 acme。添加它的人离开或重置密码后，它依然有效。参见[组织令牌](/docs/cli/orgs#tokens)与[自动化](/docs/cli/automation)。

## 当有人离开

```sh
surge orgs acme members jane@example.com revoke   # 移除成员
surge orgs acme leave                             # 或自己离开
```

会在他们的下一条命令生效。组织的域名留在组织里，令牌也是：他们添加的令牌会继续让 CI 运行，并在被移除时列出。

## 套餐

免费组织最多容纳三个人。组织的域名享有 Pro 功能，例如 [`AUTH`](/docs/platform/auth)，只要能够发布它们的人处于 [Pro](/docs/platform/plans) 套餐即可。

## 组织出现之前的协作者 {#collaborators-from-before-orgs}

在组织出现之前，域名是通过逐个邀请来共享的。这些邀请已经关闭。此前被邀请的人仍可继续发布，`surge <domain> revoke <email>` 可以移除他们。

共享同一个登录的团队也可以采用同样的做法：创建组织，把该登录的域名移入，然后把它拥有的 CI 令牌交给组织：`surge tokens transfer <id> acme`。令牌的值不会改变，因此不需要改动任何流水线。

要把共享的域名移到组织上：

```sh
surge orgs acme create
surge orgs acme invite                  # 每位协作者一个码
surge docs.acme.com transfer acme
surge docs.acme.com revoke jane@example.com   # 等 jane 成为成员之后
```
