---
title: 为编码智能体准备的 Surge
description: 经过验证的智能体工作流：定位构建产物、用受限令牌认证、发布预览、获得批准后切换生产、验证并回滚。
source: https://surge.sh/docs/agents
nav: 面向编码智能体
---

# 为编码智能体准备的 Surge

本页面面向编码智能体（Claude Code、Codex、Cursor、Copilot、OpenCode 等）以及使用它们的人。它记录了在没有人工操作键盘的情况下，把项目发布到 Surge 的完整、经过验证的工作流。本页同时以 markdown 形式提供：用 `Accept: text/markdown` 请求该 URL，或获取 [/docs/agents.md](https://surge.sh/docs/agents.md)。

Surge 把静态文件目录放到网上：`surge <path> <domain>`。没有配置文件，没有控制面板，Surge 侧也没有构建步骤。下面的一切都是命令。

## 精简版

```sh
# 1. 构建（使用项目自己的构建命令）
npm run build

# 2. 发布预览：生产环境不会变化
SURGE_TOKEN=<token> npx surge@latest ./dist my-app.surge.sh --preview

# 3. 把预览 URL 报告给人类，只有在他们批准之后：
SURGE_TOKEN=<token> npx surge@latest my-app.surge.sh cutover <rev>
```

保证安全的原则：

- **默认只发布预览。** 只有人类针对本次改动作出明确表示后，才改动生产环境。
- **使用别人给你的令牌。** 永远不要运行 `surge login`，也不要代替别人在 CLI 里输入邮箱或密码：用未知邮箱登录会创建新账号。
- **绝不打印令牌。** 不要 echo `SURGE_TOKEN`，也不要运行 `surge token`，它会打印当前使用的令牌。
- **任何破坏性操作前先询问。** `teardown`、`discard`、`rem`、`nuke`、`dns rem`、`ssl` 变更和协作者变更都需要明确许可。
- **不要挑人类没有指定的域名。** 如果发布因域名属于其他账号而被拒绝，停下来询问。

## 1. 项目可以部署吗？

Surge 提供静态文件服务：HTML、CSS、JavaScript、图片、字体、媒体、JSON、WebAssembly。它不运行服务端代码、无服务器函数、数据库或构建。

如果项目的构建会生成一个静态文件目录，或者项目本身就是一个静态目录（根目录有 `index.html`），那就适合 Surge。如果它在请求时需要服务器，就不适合：没有 `output: "export"` 的 Next.js、没有静态适配器的 SvelteKit 或 Nuxt、Express、Rails、Django、PHP。遇到这种情况要如实说明，而不是发布一个坏掉的应用。

## 2. 找到输出目录

用项目自己的命令构建，然后发布它生成的目录：

| 项目 | 构建 | 发布 |
|---|---|---|
| Vite（React、Vue、Svelte、Solid） | `npm run build` | `./dist` |
| Astro（静态输出） | `npm run build` | `./dist` |
| Create React App | `npm run build` | `./build` |
| 设置了 `output: "export"` 的 Next.js | `npm run build` | `./out` |
| 使用 `adapter-static` 的 SvelteKit | `npm run build` | `./build` |
| Nuxt（`nuxt generate`） | `npm run generate` | `./.output/public` |
| Angular | `npm run build` | `./dist/<project>/browser` |
| Eleventy | `npx @11ty/eleventy` | `./_site` |
| Hugo | `hugo` | `./public` |
| Jekyll | `bundle exec jekyll build` | `./_site` |
| VitePress | `npm run docs:build` | `./docs/.vitepress/dist` |
| Docusaurus | `npm run build` | `./build` |
| 纯 HTML | 无 | `.` |
| 单个 HTML 文件 | 无 | `./page.html`（以 `index.html` 发布） |

拿不准时，读构建配置（`vite.config.*`、`astro.config.*`、`outDir`、`publishDir`），并确认构建后该目录中包含 `index.html`。

点开头的文件与 `node_modules` 永远不会被上传，`.well-known/` 也包括在内。项目上限为 450 MB、10,100 个文件。

**单页应用**使用客户端路由时需要一个 `200.html`，这样深层链接会返回应用而不是 404：

```sh
cp dist/index.html dist/200.html
```

每次构建之后都要添加，因为构建会清空输出目录。参见[客户端路由](/docs/platform/spa-routing)。

## 3. 安装或调用 CLI

```sh
npx surge@latest --version   # 免安装，需要 Node 18 或更新版本
npm install --global surge   # 或者安装一次
```

使用 `npx surge@latest` 而不是裸 `npx surge`：npx 会复用它上次缓存的那个版本，可能已经是几个月前的。需要可复现运行时请锁定版本（`npx surge@0.48`）。

## 4. 认证

Surge 按以下顺序读取凭据：`--token` 参数、`SURGE_TOKEN` 环境变量、已保存的登录信息。对智能体而言请使用 `SURGE_TOKEN`：它能让令牌不出现在命令行与记录中。

令牌由人类创建一次，并限定智能体可以发布到的域名：

```sh
surge tokens add --domain my-app.surge.sh -m "coding agent"
```

受限令牌只对该域名有效：它可以发布、预览、回滚，也能拆除该域名，但无法访问账号、其他域名、DNS、协作者或账单。重复传入 `--domain` 可以允许更多域名。不带 `--domain` 的令牌拥有完整账号权限，远超智能体的需要。人类可以用 `surge tokens` 和 `surge tokens rem <id>` 列出和删除令牌。

发布之前先确认你拿到的凭据：

```sh
surge whoami
```

使用令牌时，`whoami` 会打印账号、令牌 id 及其作用域。没有有效凭据时它以非零状态退出。如果失败就不要继续，向人类索取令牌。

**向人类索要令牌时，把要运行的命令交给他们**——`surge tokens add --domain <domain> -m "<你的名字>"`——并请他们提供输出结果。绝不要索取 `surge token` 的输出：那是他们自己的登录凭据，拥有账号的完整权限。

**没有终端时，CLI 不会等待输入。** 如果没有凭据，它会向 stderr 打印 `` Aborted - not logged in and no terminal to ask. Run `surge login` in a terminal, or set SURGE_TOKEN. `` 并以状态码 1 退出。每次都要显式传入路径和域名，这样才不会有其他需要询问的地方。

## 5. 发布预览

```sh
npx surge@latest ./dist my-app.surge.sh --preview
```

预览会上传该域名的一个新版本，并给它独立的地址，而不改变域名当前提供的内容。成功时最后一行为：

```txt
   Success! - Preview available at 1785787164375--my-app.surge.sh
```

- 预览 URL 是 `https://` 加上该主机名。对于 `example.com` 这样的自定义域名，它形如 `https://1785787164375--example--com.surge.sh`。
- 第一个 `--` 之前的数字是**版本 id**。要提升这次构建你需要它。
- 把 URL 及其变更内容报告给人类。不要自行提升。

除了输出，还要检查退出码：0 表示发布成功，其他值表示失败。预览与普通发布一样计入[速率限制](/docs/cli/publishing#publishing-limits)。

如果该域名从未发布过，人类可能更希望直接进行首次发布（第 6 步），因为此时没有需要保护的生产环境。请先询问。

## 6. 获得授权后发布到生产

按 id 提升人类批准的那个版本：

```sh
npx surge@latest my-app.surge.sh cutover 1785787164375
```

始终传入 id。裸 `cutover` 会提升最新版本，如果期间有别的发布，它可能并不是被审阅的那个。

当人类明确要求直接发布到生产时，命令与预览相同，只是不带 `--preview`：

```sh
npx surge@latest ./dist my-app.surge.sh
```

```txt
   Success! - Published to my-app.surge.sh
```

发布与预览都会把域名写入发布目录中的 `CNAME` 文件，以便后续命令知道项目的位置。但仍请显式传入域名：过期的 `CNAME` 会让裸 `surge ./dist publish` 指向错误的域名。

## 7. 验证

```sh
npx surge@latest my-app.surge.sh status   # 域名状态：live、securing、waiting on dns、ready
npx surge@latest my-app.surge.sh revs     # 该域名保留的版本
curl -sI https://my-app.surge.sh   # 访客实际得到的内容
```

`*.surge.sh` 域名在发布返回后即刻通过 HTTPS 上线。新的 `*.surge.sh` 域名默认把 HTTP 重定向到 HTTPS，也就是发布输出中的 `force: https` 行。自定义域名需要等其 DNS 指向 Surge 后才会提供服务。记录格式见[自定义域名](/docs/platform/custom-domains)，未经人类同意不要修改 DNS。

`ready` 表示域名属于一个邮箱尚未验证的新账号：它在最初 90 分钟内正常服务，随后暂停，直到人类点击欢迎邮件中的链接（或运行 `surge verify`）。请告知人类；智能体这边没有需要修复的地方。

## 8. 恢复

回滚到上一个版本——在人类要求时，或者你自己完成的生产发布出问题时：

```sh
npx surge@latest my-app.surge.sh rollback
```

`rollfore` 再次向前，`cutover <rev>` 跳到任意版本。因为不上传任何文件，这三者都是瞬时的。系统保留最近 100 个版本。参见[版本](/docs/cli/revisions)。

错误信息的含义：

| 输出 | 含义 | 该做什么 |
|---|---|---|
| `Aborted - not logged in and no terminal to ask` | 没有凭据 | 向人类索取令牌。不要登录。 |
| `Invalid token` | 令牌错误、已被删除或已过期 | 向人类索取新令牌。 |
| `Aborted - you do not have permission to publish to <domain>` | 域名属于其他账号，或令牌限定了别的域名 | 停下并询问。不要自行尝试其他域名。 |
| `Aborted - Rate limited. (domain). Try again in 9 hours.` | 触发了发布限制 | 停止。受限期间重试会延长限制。报告何时解除。 |
| `Project too large - the limit is 450 MB` | 超出体积上限 | 检查你发布的是构建产物而不是整个仓库。 |
| 升级提示，或 `AUTH`/`ROUTER` 错误 | 项目使用了 Pro 功能 | 询问人类；升级由他们决定。 |
| `Aborted - '<word>' is not a surge argument` | 不存在的参数 | 查阅[命令参考](/docs/cli/reference)。 |

## 安装技能

上面的步骤已打包成一个名为 `deploy-to-surge` 的 [Agent Skill](https://agentskills.io)，支持技能的智能体可以在需要时加载该工作流：

```sh
npx skills add https://surge.sh/skills/deploy-to-surge/SKILL.md
```

或者把 [SKILL.md](https://surge.sh/skills/deploy-to-surge/SKILL.md) 复制到智能体的技能目录（`.claude/skills/deploy-to-surge/`、`.agents/skills/deploy-to-surge/` 等）。

## 把 Surge 写进 AGENTS.md

想让 Surge 成为仓库的部署目标，把下面的内容粘贴到 `AGENTS.md`（或 `CLAUDE.md`），并填写域名和输出目录：

```md
## 部署

本项目发布到 Surge：https://surge.sh/docs/agents

- 构建：`npm run build`（输出在 `./dist`）
- 预览：`npx surge@latest ./dist my-app.surge.sh --preview`，然后报告预览 URL
- 生产：仅在要求时执行 `npx surge@latest my-app.surge.sh cutover <rev>`，rev 来自预览的版本 id
- 凭据来自 `SURGE_TOKEN`。永不登录，永不打印令牌。
- teardown、discard、DNS 或协作者变更前先询问。
```

## 更多

- [CI 与自动化](/docs/cli/automation)：CI 中的令牌、为每个拉取请求生成 GitHub Actions 预览
- [预览](/docs/cli/previews)与[版本](/docs/cli/revisions)
- [命令参考](/docs/cli/reference)
- [llms.txt](https://surge.sh/llms.txt) 索引了所有文档页面；[llms-full.txt](https://surge.sh/llms-full.txt) 把它们放在一个文件里
