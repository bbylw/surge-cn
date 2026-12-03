---
title: 命令参考
description: 完整的 surge 命令面、全局标志与环境变量。
source: https://surge.sh/docs/cli/reference
nav: 命令参考
---

# 命令参考

完整的 `surge` 命令面。运行 `surge --help` 查看内置概览，`surge <command> --help` 查看单条命令的用法。

本文中项目命令写作 `surge <domain> <verb>`，但目标位置接受三种形式：一个**域名**、一个指向项目目录的**路径**，或者什么都不给——此时以当前目录的项目为目标。`surge example.com rollback`、`surge ./dist rollback` 和 `surge rollback` 是同一条命令。账号类命令不接受目标。

以更早期的、动词在前的顺序输入的命令（`surge rollback example.com`）会永远静默可用——两种顺序都是一等公民。少数命令不出现在 `--help` 概览中——`zone`、`token`——它们是不值得占用行数的强力工具；本页记录所有内容。`surge account <verb>` 也会分发到扁平的账号命令（`surge account whoami` = `surge whoami`）。

## 全局标志

| 标志 | 别名 | 说明 |
|------|-------|-------------|
| `--project <path>` | `-p` | 要发布的目录。也可以作为第一个位置参数。 |
| `--domain <domain>` | `-d` | 要操作的域名。也可以作为位置参数或通过 `CNAME` 文件指定。 |
| `--preview` | `--stage`、`-s` | 发布[预览](/docs/cli/previews)，而不是切换生产环境。 |
| `--message <msg>` | `-m` | 为版本附加[消息](/docs/cli/publishing#messages)（或在 `tokens add` 时为令牌附加）。 |
| `--force <protocol>` | | `https`（或 `http`）把所有流量重定向到该协议。会作为[配置](/docs/cli/config)持久化。 |
| `--private` / `--public` | | 把域名锁定为只有能发布它的人可访问，或重新开放。见[私有域名](/docs/cli/config#private-domains)。 |
| `--token <token>` | | 用令牌代替已保存的登录进行认证。环境变量 `SURGE_TOKEN` 效果相同。 |
| `--endpoint <url>` | `-e` | 指定不同的 Surge API 端点。 |
| `--version` | `-V` | 打印 CLI 版本。 |
| `--help` | `-h` | 打印命令列表（会根据目标自适应）——或在动词后打印单条命令的用法。 |

发布意图的标志自带路由：`surge ./dist -d example.com` 和裸 `surge --preview` 都是发布，无需动词。

## 环境变量

| 变量 | 说明 |
|----------|-------------|
| `SURGE_TOKEN` | 用于认证的[令牌](/docs/cli/account#tokens)——无登录、无提示。两者都设置时 `--token` 优先。 |
| `HTTPS_PROXY` / `HTTP_PROXY` / `ALL_PROXY` | 通过代理发送 API 流量（全小写写法同样有效）。 |
| `NO_PROXY` | 绕过代理的主机。 |

在没有已保存登录、没有令牌、也没有可提示的终端时，需要账号的命令会在 stderr 上报错——`` Aborted - not logged in and no terminal to ask. Run `surge login` in a terminal, or set SURGE_TOKEN. ``——并以 `1` 退出。参见 [CI 与自动化](/docs/cli/automation#the-non-interactive-rule)。

## 发布

### `surge <path> <domain>`

把目录发布到域名——也可以是单个 HTML 文件，作为该域名的 [`index.html`](/docs/cli/publishing#a-single-html-file) 发布。把域名传为 `_` 可无提示地生成一个新的 `.surge.sh` 子域名。传入 `--force https` 把所有 HTTP 流量重定向到 HTTPS；该设置会在多次发布之间保持。会遵循 [`.surgeignore`](/docs/cli/publishing#ignoring-files)。→ [发布](/docs/cli/publishing)

### `surge [path] publish`

使用项目自己的域名发布——存在 [`CNAME` 文件](/docs/cli/publishing#the-cname-file)时使用它，否则给出生成的建议并提示（在提示处输入 `_` 可生成新的）。一旦项目知道自己在哪，这就是日常写法。`deploy` 作为静默别名被接受。

### `surge <domain> teardown`

从域名和 CDN 上移除该项目。→ [版本](/docs/cli/revisions#tearing-down-a-project)

## 版本

Surge 为每个域名保留最近 100 个版本。

### `surge list [--all] [<org>:]`

你的域名与你所在组织的域名，最新发布的在前：所有者（邮箱或组织）、时间、最后发布者，宽终端下还会显示文件数与大小。显示最新 50 条；`--all` 显示全部。`surge list acme:` 只显示组织 `acme` 拥有的域名。

### `surge <domain> revs`

项目的版本——预览 URL、时间、作者、大小和消息——当前在线的版本会被高亮。`surge <domain> list` 是同一条命令。→ [版本](/docs/cli/revisions)

### `surge <domain> rollback`

提供上一个版本。

### `surge <domain> rollfore`

提供下一个版本（`rollback` 的反向操作）。

### `surge <domain> cutover [revision]`

提供给定版本，省略时提供最新版本。用于发布[预览](/docs/cli/previews)。

### `surge <domain> discard [revision]`

从系统中移除某个版本。如果它正在上线，生产环境会移动到相邻版本；丢弃最后一个版本会让项目下线。

## 域名与 DNS

### `surge <domain> dns list`

列出域名的自定义 DNS 记录。裸 `dns` 会打印可用子命令与 Surge 的域名服务器。→ [域名与 DNS](/docs/cli/domains)

### `surge <domain> dns add <type> <name> <value>`

添加 DNS 记录。MX 记录需要优先级：`dns add MX <priority> <value>`（主机名默认为 `@`）或 `dns add MX <name> <priority> <value>`。

### `surge <domain> dns rem <id>`

按列表中的 id 删除 DNS 记录。

### `surge <domain> zone`

以 BIND 格式打印域名的完整区域，包括 Surge 自动管理的记录。支持与 `dns` 相同的 `add`/`rem` 子命令。

## 诊断

### `surge <domain> debug status`

域名的状态：**waiting on dns**（并列出需要添加的记录）、**securing**、**ready**（已发布，账号邮箱验证后即开始服务）或 **live**。`surge <domain> status` 是同一条命令。→ [分析与诊断](/docs/cli/analytics#status)

### `surge <domain> debug files`

列出当前版本中的每个文件及其大小，即 CDN 实际提供的内容。

### `surge <domain> debug audit`

报告每个边缘节点为该域名保存的状态：版本、文件数、大小、证书有效期。

### `surge <domain> debug bust`

清除项目在所有边缘节点上的缓存。

### `surge <domain> debug certs`

显示为域名安装的证书：主体、签发者、备用名称、到期时间、自动续期。→ [SSL 证书](/docs/cli/ssl)

### `surge <domain> debug encrypt`

手动签发域名的托管 SSL 证书。证书通常会由系统自动签发与续期。

## 统计

### `surge <domain> stats traffic`

过去两周的访问量、独立访客、连接数、加密占比、缓存命中率、热门页面、404、重定向与来源。→ [分析与诊断](/docs/cli/analytics)

### `surge <domain> stats audience`

访客的浏览器、操作系统与设备。

### `surge <domain> stats usage`

各文件提供的带宽，以及月度预测总量。

### `surge <domain> stats load`

网络中每个数据中心的连接量。

## 配置

### `surge <domain> config`

查看项目的平台设置；传入标志以修改：`--force http|https`、`--redirect <domain>`、`--cors <domain>|*`、`--hsts <seconds>`、`--private` / `--public`，任意值传 `null` 可清除。修改会立即在边缘全网点生效。→ [项目配置](/docs/cli/config)

## 协作者

组织是共享域名的方式。协作者邀请已经关闭。→ [团队](/docs/cli/teams#collaborators-from-before-orgs)

### `surge <domain> revoke <emails…>`

立即移除组织出现之前邀请的协作者。

## 组织

### `surge orgs`

你所属的每个组织，及其成员、角色和待接受的邀请。`surge orgs <org>` 显示单个组织。→ [组织](/docs/cli/orgs)

### `surge orgs <org> create [--name <name>]`

创建 slug 为 `<org>` 的组织；你会成为其管理员。需要已验证的邮箱。

### `surge orgs <org> rename <slug> [--name <name>]`

修改 slug、显示名称或两者。旧 slug 会继续解析 30 天。

### `surge orgs <org> remove`

移除组织。只要它仍持有域名就会被拒绝：请先转移或拆除。

### `surge orgs <org> invite [--admin]`

打印一次性的邀请码，由你自行发送给对方；不会发送邮件。`--admin` 以管理员身份邀请。→ [邀请某人](/docs/cli/orgs#inviting-someone)

### `surge orgs <org> leave`

离开组织。最后一名管理员在有人成为管理员之前不能离开；最后一名成员离开会移除组织，与 `remove` 相同。→ [成员](/docs/cli/orgs#members)

### `surge orgs <org> members [<email> [revoke|mkadmin|rmadmin]]`

列出成员与待接受的邀请、查看单个成员、移除成员或修改角色。成员彼此平等，只有管理员可以设置、降级或移除管理员。→ [组织](/docs/cli/orgs)

### `surge orgs <org> tokens [add [--domain <domain>] [-m <msg>] | rem <id>]`

列出、添加或移除组织的令牌。组织令牌以组织身份发布，无论谁离开都继续有效；任何成员都可以管理它们。→ [组织令牌](/docs/cli/orgs#tokens)

### `surge <path> <org>:<domain>`

发布一个归组织所有的新域名；任何成员都可以。→ [发布到组织](/docs/cli/orgs#publishing-to-an-org)

### `surge <domain> transfer [<org> | <your email>]`

把域名移入你所属的组织，或移出到你自己的账号。后面不跟内容时会打印转移码，用于把域名交给别人。服务方式不变。→ [移动域名](/docs/cli/orgs#moving-a-domain)

### `surge claim <code> [--yes]`

加入邀请码对应的组织，或把转移码所指的域名收进你的账号。在终端中它会先展示该码的作用并询问；`--yes` 不询问。在浏览器中，`https://auth.surge.sh/claim/<code>` 效果相同。

### `surge scrap <code>`

取消邀请码或转移码。它会立即失效。

## 账号

### `surge login`

认证（或创建账号），并把令牌保存到 `~/.netrc`。→ [账号、套餐与令牌](/docs/cli/account)

### `surge logout`

移除已保存的令牌并使其失效。

### `surge whoami`

显示已登录的邮箱与套餐——或者，在使用令牌认证时，显示令牌的 id 与作用域。未认证时以 `1` 退出。

### `surge verify`

向你的地址发送邮箱验证链接。

### `surge login --browser`

通过浏览器登录——任意服务商，用代码匹配来批准。→ [账号、套餐与令牌](/docs/cli/account#sign-in-with-the-browser)

### `surge mfa`

打开浏览器页面以设置或管理双重认证——通行密钥与身份验证器应用。→ [账号、套餐与令牌](/docs/cli/account#mfa)

### `surge tokens list`

账号上的所有令牌：id、作用域、消息、使用次数、创建时间、最后使用时间。→ [令牌](/docs/cli/account#tokens)

### `surge tokens add [--domain <domain>] [-m <msg>]`

签发令牌——仅在签发时显示一次。`--domain` 把它限定到一个域名或像 `*.previews.example.com` 这样的模式（重复标志可指定多个）；`-m` 为它加标签。

### `surge tokens rem <id>`

按 `tok-` id 使令牌失效。

### `surge tokens transfer <id> <org>`

把你的一个令牌交给所属组织。令牌的值不变；从此它以组织身份发布。→ [组织令牌](/docs/cli/orgs#tokens)

### `surge token`

打印 CLI 当前用于认证的令牌。

登录状态下，那就是你自己的登录凭据，拥有账号的完整权限。要给智能体或 CI 访问权，请改为添加一个可以单独加标签和移除的令牌：`surge tokens add -m <label>`，并用 `--domain <domain>` 限定到一个域名。

### `surge plan [--web | --manage]`

以交互方式修改账号套餐，或打印私有浏览器链接用于结账（`--web`）或完整账单管理（`--manage`）。

### `surge card`

更新存档的支付卡。

### `surge nuke`

永久删除你的账号。仍有项目或你仍是某组织的唯一管理员时会拒绝执行。它会移除什么见[账号](/docs/cli/account#nuke)。
