---
title: 密码保护与受保护路径
description: 用 AUTH 文件为整个项目或特定路径设置密码与身份验证。
source: https://surge.sh/docs/platform/auth
nav: 密码保护
---

# 密码保护与受保护路径

保护措施写在发布目录根下名为 `AUTH` 的文件中（无扩展名）。每一行是一条规则：一个路径模式，然后是允许谁访问。规则在你发布时随文件一同上线——没有控制面板，没有额外设置，项目里也没有登录代码；在你文件被提供之前，边缘节点已经处理好一切。

```txt
/admin/*   jane@example.com
```

`AUTH` 是 Pro 功能——发布包含它的项目时，如果你还不是 Pro，CLI 会当场提示升级。参见[套餐](/docs/platform/plans)。（要在任何套餐下把整个域名锁定为只有能发布它的人可访问，请改用 [`--private`](/docs/cli/config#private-domains)。）

## 谁被允许

规则在路径之后列出一个或多个主体。共有两类：

| 主体 | 匹配谁 | 如何进入 |
|-----------|----------------|-----------------|
| `jane@example.com` | 正好是这个地址 | 登录页 |
| `*@example.com` | 该域名的任何人 | 登录页 |
| `collaborators` | 所有能发布该域名的人：拥有它的[组织](/docs/cli/teams)成员，以及在[组织之前被邀请的人](/docs/cli/teams#collaborators-from-before-orgs) | 登录页 |
| `user:password` | 知道密码的人 | 浏览器密码框，或 `curl -u` |

身份类主体会把访客送到 Surge 的登录页。规则写的是邮箱地址；页面提供三种方式证明该地址——用 **Google**、用 **GitHub**，或用 **Surge 账号**的邮箱加密码登录。规则不关心用的是哪一种：无论访客用哪种方式，只要匹配的邮箱已验证就能进入，整个域名 12 小时内有效。你指定的人无需拥有 Surge 账号——任何 Google 或 GitHub 账号都可直接使用（GitHub 会统计账号上所有已验证的地址；Surge 账号在邮箱验证后即可登录，若启用了[双重认证](/docs/cli/account#mfa)，会在同一次登录中要求验证码）。凭据类主体则是经典的 HTTP Basic 认证。

## 规则

需要多少规则就写多少，每行一条。第一条匹配请求路径的规则决定结果；空行与 `#` 注释会被忽略。

```txt
# 谁能看到什么
/admin/*     collaborators
/drafts/*    *@example.com
/internal/*  jane@example.com sam@partner.co
```

`/*` 模式覆盖整个域名（单独的 `*` 含义相同）：

```txt
/*   collaborators
```

`collaborators` 会自动跟随组织：一旦有人[加入](/docs/cli/teams)，无需你重新发布他们就能登录。

## 密码

凭据类主体为路径设置密码，而不是（或同时配合）身份：

```txt
/*         viewer:letmein
/staging/* team:sekrit
```

第一行是全域名密码保护——经典用法。第二行只保护一个区段。访客会看到浏览器的密码框；脚本按常规方式传入凭据：

```sh
curl -u viewer:letmein https://example.surge.sh/
```

两类主体可以写在同一行，这恰好是"受保护路径 + 自动化"想要的——人用 Google 登录，CI 用凭据抓取：

```txt
/reports/*   collaborators ci-bot:s3cret
```

## 说明

- `AUTH` 文件本身永远不会被提供——它由平台使用，而不是被发布。
- 由于 `AUTH` 随文件一同发布，保护也是版本化的：[回滚](/docs/cli/revisions)某个版本也会回滚它的规则，下一次发布时删除该文件则移除保护。
- 登录按域名持续 12 小时。访问你域名上的 `/__surge/logout` 即可退出，已登录但未被允许的访客看到的页面也提供同样的开关——用于切换账号很方便。
- 移除某人在其下次登录时生效：更新规则并发布，或把他们从组织中移除；已有会话会在 12 小时内过期。
- 请通过 HTTPS 提供受保护项目（`surge.sh` 子域名自动如此，[自定义域名](/docs/platform/ssl)自动签发证书），确保没有内容以明文交换。
- 格式错误的规则会中止发布，并给出逐行说明与修复建议——单独一行的 `jane@example.com` 会建议改成 `/* jane@example.com`。你的项目永远不会带着你没写过的策略上线。
- 旧式 `AUTH` 文件——没有路径、只有裸 `user:password` 行——完全照旧工作，等同于 `/* user:password`。
