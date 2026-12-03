---
title: 账号、套餐与令牌
description: 在 CLI 中管理账号、登录方式、双重认证、令牌与套餐。
source: https://surge.sh/docs/cli/account
nav: 账号与令牌
---

# 账号、套餐与令牌

你的 Surge 账号完全在 CLI 中创建和管理。账号类命令不接受目标——它们关注的是谁在输入，而不是某个特定项目——因此都位于顶层。

## login

```sh
surge login
```

提示输入邮箱和密码。如果该邮箱还没有账号，**会创建一个**——登录与注册是同一步。成功后，令牌会保存到你的 `~/.netrc` 文件（只有你可读），之后每条命令都会静默使用它。

密码输错三次后，CLI 会提供通过邮件发送重置说明的选项。

### 用浏览器登录 {#sign-in-with-the-browser}

```sh
surge login --browser
```

CLI 不提示密码，而是打印一个链接和一个四字母代码，打开你的浏览器，然后等待。在页面上登录——用 Google、GitHub，或邮箱加密码——确认屏幕上的代码与终端一致，然后批准。CLI 会取回令牌，并按与密码登录完全相同的方式保存。如果账号启用了[通行密钥](#mfa)，*Use a passkey instead* 可以仅凭密钥登录。

两种方式保存的会话没有任何差别：同样的 `~/.netrc` 条目、同样的令牌、同样的 `surge logout`。它也能通过 SSH 工作——链接可以在任何地方、任何浏览器中打开。启用了[双重认证](#mfa)的账号以此方式登录。

## logout

```sh
surge logout
```

从 `~/.netrc` 中移除该会话的令牌并使其失效，因此它永远无法再被使用——无论你还是任何见过它的人。再次登录可签发新的令牌。

## whoami

```
$ surge whoami

   you@example.com - Free
   tok-1a2b3c4d · full account
```

显示已登录的账号及其套餐。当 CLI 使用令牌认证（`SURGE_TOKEN` 或 `--token`）时，它还会打印令牌的 id 与作用域——`tok-1a2b3c4d`、限定于可发布的域名，或完整账号——这样流水线或智能体就能确认自己持有的是预期的最小权限令牌，而无需打印密钥。凭据无效时，`whoami` 会说明并以 `1` 退出。

## verify

```sh
surge verify
```

向账号邮箱发送验证链接。验证很重要：

- **服务。** 新注册账号的 `surge.sh` 域名会在最初 90 分钟内正常服务。之后会报告 **ready**——已发布，验证邮箱后即开始服务——直到地址通过验证。验证后即可恢复服务，无需重新发布。
- **速率限制。** 未验证账号只有通常[限制](/docs/cli/publishing#publishing-limits)的一半。

已经验证过？命令会说明，并且不发送任何东西。

## mfa

```sh
surge mfa
```

账号的双重认证。命令会在浏览器中打开一个页面并退出流程——设置与管理都在那里进行，因此没有任何密钥、验证码或恢复码经过终端。

开启方式：在页面上重新登录并添加一个因子。

- **通行密钥**——硬件密钥、Touch ID、Windows Hello，或浏览器/密码管理器保存的通行密钥。每个密钥都需要 PIN 或生物识别；跳过该步骤的仪式会被拒绝。可以添加任意数量的密钥，各自命名，并逐个移除。
- **身份验证器应用**——把页面显示的密钥添加到应用，并用验证码确认。

你添加的第一个因子会生成十个恢复码——每个可在你失去所有因子时登录一次，只显示一次。请保存它们。

启用双重认证之后：

- 仅凭密码无法登录任何东西。`surge login` 会引导你使用 `surge login --browser`。在登录页上，*Use a passkey instead* 可以仅凭密钥登录——不涉及密码——或者用密码登录再用应用中的验证码应答。Google 与 GitHub 登录自带第二因子，工作方式不变。
- **令牌不受影响。** 持有令牌的 CI、脚本和智能体照常工作——双重认证保护的是创建凭据的仪式，而不是凭据本身。
- 增删密钥、关闭双重认证都在同一个页面（再次运行 `surge mfa`），需要当前验证码或恢复码。移除最后一个因子即关闭双重认证。

## tokens

令牌让任何"非你"的东西——CI 流水线、脚本、智能体——以你的账号身份发布。每次用途各签发一个，加标签，并把范围限制到它需要的域名：

```sh
surge tokens list                              # 所有令牌：id、范围、消息、使用次数、最后使用时间
surge tokens add [--domain <domain>] [-m <msg>]  # 签发令牌
surge tokens rem <id>                          # 使令牌失效
surge tokens transfer <id> <org>               # 把令牌交给组织，值不变
```

```
$ surge tokens add --domain lucid-example.surge.sh -m "github actions"

   f3a1c98c42d76c1ba9d3a9f4e3c0ffee

   Scoped to lucid-example.surge.sh — github actions
```

令牌本身只在签发时显示一次——当时就复制它。其他所有地方都用其 id（`tok-1a2b3c4d`）表示，`tokens list` 显示它，`tokens rem` 接受它。`-m` 消息用于记住令牌的用途，`uses` 与 `last used` 列则告诉你它是否还在发挥作用。

用 `--domain` 签发的令牌是有作用域的：它只能发布到该域名并运行该域名的项目命令（版本、配置、统计、拆除），仅此而已——不能管理 DNS 记录、协作者、证书变更或账单，也不能访问其他域名。重复该标志可以把一个令牌限定到多个域名（`--domain a.example.com --domain b.example.com`），或限定到某个模式（`--domain '*.previews.example.com'`）以覆盖其下所有名称——为每个分支生成预览时很方便。不带 `--domain` 的令牌拥有完整账号权限。

团队流水线的令牌应当放在[组织](/docs/cli/orgs#tokens)上，这样无论谁离开它都继续有效。`tokens transfer` 可以把你的一个令牌移到那里而不改变其值。

把令牌投入使用的方法见 [CI 与自动化](/docs/cli/automation)。

## plan

```sh
surge plan
```

显示可用套餐——**Free** 与 **Pro**——及其价格与权益，并提供交互式选择器来切换——随时升级或降级。首次需要 Pro 时会在命令行内输入卡信息。各套餐包含什么见[套餐](/docs/platform/plans)。

任何与账单相关的事情都更推荐使用浏览器：

```sh
surge plan --web       # 通过浏览器结账升级
surge plan --manage    # 在浏览器中管理套餐、卡片与发票
```

两者都会打印一个私有链接（有效期 48 小时），打开安全的账单页面。

## card

```sh
surge card
```

更新存档的支付卡。

## nuke

```sh
surge nuke
```

**永久删除你的账号。** 无法撤销。

运行之前：

- **移除所有项目。** `surge list` 显示你拥有的项目。[逐个拆除](/docs/cli/revisions#tearing-down-a-project)，或[交给别人](/docs/cli/orgs#giving-a-domain-to-someone-else)；只要还有项目，命令就会拒绝执行。
- **交接你管理的组织。** 组织始终保留管理员，所以如果你是其唯一管理员，请先[把别人设为管理员](/docs/cli/orgs#members)或[移除组织](/docs/cli/orgs#removing-an-org)。你所属的其他组织会自动退出。

删除会移除：

- **你的账号**——其邮箱地址和密码。
- **你的套餐。** 付费套餐会被取消，保存的卡片会被删除，因此不会再产生扣费。
- **你的令牌。** 账号上的每个令牌立刻失效。你添加到组织的令牌属于组织，会一直工作到组织管理员移除它们。
- **你运行命令那台机器上的登录状态。**

此后该邮箱地址可以自由使用；用它重新注册会开启一个新的空账号。

无法登录？密码输错三次后 CLI 会提供通过邮件发送重置说明的选项。如果你已不再拥有该账号的邮箱地址，请写信到 support@surge.sh。
