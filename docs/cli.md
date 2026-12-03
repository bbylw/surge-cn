---
title: Surge CLI
description: surge 命令行工具：用 npm 安装，一条命令完成发布，并在终端里管理项目的一切。
source: https://surge.sh/docs/cli/
nav: CLI 概览
---

# Surge CLI

`surge` 是一个用于发布静态网站项目的命令行工具。它把一件事做得极好——把目录放到网上——然后提供在生产中使用它所需的一切：自定义域名、SSL、瞬时回滚、DNS、团队和分析，全程不必离开终端。

## 安装

```sh
npm install --global surge
```

需要 [Node.js](https://nodejs.org) 18 或更高版本。事先无需创建账号——首次发布时 CLI 会引导你完成。完整走查见[快速开始](/docs/getting-started)。

## 全貌

CLI 所做的所有事情，一屏就能放下：

```
$ surge --help

  Surge.sh ⚡ Static Web Publishing 0.53.0

  PUBLISHING
    surge <path> <domain>                 publish dir to domain
    surge <path> publish                  publish using local CNAME
    surge <page.html> <domain>            publish one html page as index.html
    surge <path> <domain> --preview       publish a preview, production untouched

  REVISIONS
    surge <domain> revs                   list revisions
    surge <domain> cutover [<rev>]        serve a revision (ships a preview)
    surge <domain> rollback|rollfore      change live revision
    surge <domain> discard <rev>          remove a revision

  ADMIN
    surge whoami                          display current session
    surge login                           authenticate
    surge logout                          remove session & expire token
    surge verify                          verify email address
    surge mfa                             manage two-factor auth
    surge list                            list your domains, newest first
    surge card                            change billing credit card
    surge plan                            show/change account plan
    surge tokens                          show available tokens commands
    surge orgs                            show your orgs
    surge claim <code>                    join an org, or take a domain, with a code
    surge scrap <code>                    cancel an invite or transfer code

  PROJECT
    surge <domain> config                 show/change project configuration
    surge <domain> transfer [<org>]       move to an org, or get a code to give it away
    surge <domain> teardown               remove project (!destructive)
    surge <domain> stats                  show available analytics commands
    surge <domain> dns                    show available dns commands
    surge <domain> debug                  show available debug commands

  AUTH
    --token <token>                       authenticate without logging in
    SURGE_TOKEN=<token>                   same, from the environment

  surge <command> --help for one command
```

这就是整个工具的设计约束：命令面小到可以装在脑子里，并且排列方式让你需要的命令正好是你猜到的那个。

## 语法

每个项目命令都先写目标，再写动作：

```sh
surge <project> <verb>
```

项目可以是一个**域名**（`example.com`）、一个**路径**（`./dist`），省略时则是**当前目录**。因此下面三条是同一个命令的三种明确程度：

```sh
surge example.com rollback     # 明确写出域名
surge ./dist rollback          # 知道自身域名的项目目录
surge rollback                 # 当前目录对应的项目
```

日常开发都在项目目录里，所以简写就够用：`surge publish`、`surge revs`、`surge rollback`。完整形式用于脚本、CI，以及操作你并不身处其中的项目。

这种语法带来两个安全特性。没有动作的目标永远不会执行操作——`surge example.com`，或者只是 `surge`，会打印概览而不是对生产环境做什么。而更早期的、动作在前的写法（`surge rollback example.com`）会永远静默可用——两种顺序都是一等公民。肌肉记忆永远不会被惩罚。

## 设计原则

**发布是全球的，而且说完成就真的完成。** 一次发布不是上传到"某台服务器"再慢慢扩散——它会在命令运行期间传播到 [Surge CDN](/docs/platform/cdn) 的每个边缘节点，输出会逐个确认节点。看到 `Success!` 时，你的项目已在所有地区生效，而不是排队中。这也是[回滚](/docs/cli/revisions)瞬时完成的原因：在版本之间移动只是切换指针，而不是重新上传。

**提示就是界面。** CLI 需要的任何信息它都会询问——而每个提示都可以用参数或标志预先回答，因此所有工作流都能干净地脚本化。`surge ./dist example.com` 从不提问。没有你最终会被迫使用的控制面板；终端就是全部产品。

**你的项目就是配置。** 域名存放在 [`CNAME` 文件](/docs/cli/publishing#the-cname-file)中。要排除的文件放在 [`.surgeignore`](/docs/cli/publishing#ignoring-files)中。服务端行为——[认证](/docs/platform/auth)、[重定向](/docs/platform/redirects)、[CORS](/docs/platform/cors)——都是随代码一起发布的普通文件。没有 manifest，没有脚手架，项目状态不存在于你的目录之外的任何地方。因此每个[版本](/docs/cli/revisions)都携带完整的配置：回滚代码，行为也随之回滚。

**发布成本低廉且可逆。** 每次发布都会创建一个不可变的版本，并拥有自己的预览 URL，Surge 会保留最近 100 个。放手发布吧——上一个版本只差一条 `surge rollback`，并且立即在所有地方生效。犯错的代价只是一条命令，这会改变你发布的胆量。

## 命令一览

| 命令 | 作用 |
|---------|--------------|
| `surge <path> <domain>` | [把项目发布到域名](/docs/cli/publishing) |
| `surge <path> publish` | [使用项目的 `CNAME` 文件发布](/docs/cli/publishing#the-cname-file) |
| `surge … --preview` | [发布预览，不影响生产](/docs/cli/previews) |
| `surge <domain> revs` | [列出项目的版本](/docs/cli/revisions) |
| `surge <domain> rollback` / `rollfore` / `cutover` / `discard` | [在版本之间移动](/docs/cli/revisions) |
| `surge <domain> dns` / `zone` | [管理 DNS 记录](/docs/cli/domains) |
| `surge <domain> stats` | [流量、受众、用量与负载](/docs/cli/analytics) |
| `surge <domain> status` | [域名当前所处阶段：waiting on dns、securing、ready 或 live](/docs/cli/analytics#status) |
| `surge <domain> debug` | [状态、文件、审计、缓存、证书](/docs/cli/analytics#debug) |
| `surge <domain> config` | [查看与修改项目设置](/docs/cli/config) |
| `surge <domain> transfer` / `surge claim` | [把域名移入组织，或转交给他人](/docs/cli/orgs#moving-a-domain) |
| `surge orgs` | [以团队方式共享域名](/docs/cli/teams)、[创建组织、管理成员与令牌](/docs/cli/orgs) |
| `surge <domain> teardown` | [删除已发布的项目](/docs/cli/revisions#tearing-down-a-project) |
| `surge list` | 你的域名与你所在组织的域名，最新的在前 |
| `surge login` / `logout` / `whoami` / `verify` / `plan` / `card` / `tokens` / `nuke` | [账号、套餐与令牌](/docs/cli/account) |

包含所有标志的完整清单见[命令参考](/docs/cli/reference)——或者运行 `surge --help`，它会根据你所在的项目自适应：在项目目录内，目标位置会自动填好，屏幕上只显示你此刻能运行的命令。查看单条命令的用法，运行 `surge <command> --help`（例如 `surge cutover --help`）。

## 下一步

刚接触 Surge？[快速开始](/docs/getting-started)会让你在一分钟左右上线。正在发布 Vite、Astro 或 Eleventy 构建产物，或者从其他托管平台迁移？[指南](/docs/guides/)会端到端地带你完成。要发布到生产？[发布](/docs/cli/publishing)、[预览](/docs/cli/previews)与[版本](/docs/cli/revisions)构成了日常工作循环。要自动化？[CI 与自动化](/docs/cli/automation)涵盖令牌与流水线。关于平台如何提供你所发布的内容，全部在[平台文档](/docs/platform/)中。
