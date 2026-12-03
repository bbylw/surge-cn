---
title: Surge 会发送什么
description: 一次发布会发送的项目内容与平台信息完整清单。
source: https://surge.sh/docs/cli/what-surge-sends
nav: 会发送什么
---

# Surge 会发送什么

一次发布会发送你的项目以及平台让其上线所需的细节。本页列出全部内容，方便你对照源码和自己的网络流量核查。

## 每次发布都会发送

- **项目的文件**，以项目文件夹名打包成 gzip 压缩的 tar 包。对于超过 1 MB 的项目，域名已有的文件会被[排除在外](/docs/cli/publishing)。
- **你的凭据**：来自 `surge login`、`SURGE_TOKEN` 或 `--token` 的令牌。
- **你要发布到的域名**。
- **项目的文件数与总大小**。
- **你传入的参数**，按你输入的原样，以便平台处理 `--preview`、`-m` 和 `--private` 等标志。完整输入的项目路径（如 `/Users/you/site/dist`）会按原样传输。
- **CLI 的版本**、其命令名（`surge`，或嵌入它的工具），以及发布开始的时间。
- **User-Agent**，说明 CLI 是如何被调用的（见下）。

与任何请求一样，发布也会带上你的 IP 地址。

## User-Agent

```txt
surge/0.54.0 (auth=env; ci=0; tty=0; via=npx; agent=claude-code)
```

| 字段 | 取值 | 含义 |
|---|---|---|
| `auth` | `netrc`、`env`、`flag` | 凭据来源：已保存的登录、`SURGE_TOKEN` 或 `--token` |
| `ci` | `0`、`1` | 是否设置了 `CI` 环境变量 |
| `tty` | `0`、`1` | 是否连接了终端 |
| `via` | `npx`、`installed` | CLI 是通过 `npx` 运行还是来自已安装的副本 |
| `agent` | 名称，或缺失 | 运行 CLI 的 AI 智能体（当它表明自身时） |

`agent` 来自 `AI_AGENT` 环境变量（只取任何 `_`、`/` 或 `@` 之前的部分，因此 `claude-code_2-1-300_agent` 会作为 `claude-code` 发送）。没有该变量时，CLI 会查找智能体在其运行的 shell 中设置的一些变量：`CLAUDECODE`、`CURSOR_AGENT`、`GEMINI_CLI`、`CODEX_SANDBOX`、`REPL_ID` 和 `E2B_SANDBOX`。它只检查它们是否存在，绝不发送其内容。

我们用它来了解 Surge 的使用方式——终端里的用户、CI 以及智能体——以便让每一种都更好用。

## 绝不发送

- 任何环境变量的值
- 你的主机名或操作系统
- 你要发布的项目之外的任何文件
- 除上述智能体名称之外，你机器上其他软件的任何信息

User-Agent 的字段只有名称和 `0`/`1`。对 CLI 发送内容的变更会写入发布说明与本页。

Surge 如何处理收到的数据，见[隐私政策](https://surge.sh/privacy)。
