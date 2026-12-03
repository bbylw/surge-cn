---
title: CI 与自动化
description: 在任意流水线中以无提示方式使用令牌发布。
source: https://surge.sh/docs/cli/automation
nav: CI 与自动化
---

# CI 与自动化

CLI 以交互方式做的一切，也都能以非交互方式完成：把项目和域名作为参数传入，用令牌代替登录，`surge` 就能在任何流水线中无提示运行。

## 签发令牌

在你已登录的自己的机器上：

```sh
surge tokens add --domain example.com -m "ci"
```

把它打印的令牌复制到你的 CI 服务商密钥库中，命名为 `SURGE_TOKEN`。CLI 会自动读取该环境变量——流水线中不需要登录步骤：

```sh
SURGE_TOKEN=… surge ./dist example.com
```

在不方便使用环境变量的地方，也可以使用 `--token <token>` 参数。

令牌永远不会面对双重认证挑战：为账号开启[双重认证](/docs/cli/account#mfa)保护的是创建凭据的仪式，持有令牌的流水线不受影响。

用 `--domain` 限定令牌范围，意味着即使 CI 密钥泄露，也只能发布那一个域名，别无其他；`-m` 消息是之后识别它的方式。随时可以用 `surge tokens rem <id>` 轮换或撤销某条流水线的访问权——见[令牌](/docs/cli/account#tokens)。

对团队而言，应把令牌添加到[组织](/docs/cli/orgs#tokens)：`surge orgs acme tokens add -m "ci"`。它以组织的身份发布，因此即使配置它的人离开或重置密码，流水线也不会停止。

## 非交互规则 {#the-non-interactive-rule}

`surge` 只会询问它没有的信息。把一切提前给它，它就从不提问：

```sh
surge ./dist example.com          # 路径 + 域名作为参数……
surge ./dist publish              # ……或者使用上次发布写入的 CNAME 文件
```

如果缺少必需的值*并且*没有可询问的终端，命令会中止而不是挂起——因此配置错误的流水线会快速失败。在没有令牌也没有已保存登录的情况下，它会向 stderr 打印：

```txt
Aborted - not logged in and no terminal to ask. Run `surge login` in a terminal, or set SURGE_TOKEN.
```

并以退出码 `1` 结束。未设置或拼错的 `SURGE_TOKEN` 会让任务失败，而不是悄悄通过。

要在动作之前确认流水线以什么身份运行，请运行 `surge whoami`：使用令牌时它会打印令牌 id 与作用域，凭据无效时以 `1` 退出。

## 在代理之后

CLI 支持标准代理变量——`HTTPS_PROXY`、`HTTP_PROXY`、`ALL_PROXY`（或它们的全小写写法）——以及用于绕过代理的主机的 `NO_PROXY`。无需其他配置。

## npm 脚本

把发布变成项目的一部分，把 surge 安装为开发依赖：

```sh
npm install --save-dev surge
```

```json
{
  "scripts": {
    "build": "vite build",
    "deploy": "npm run build && surge ./dist example.com"
  }
}
```

现在 `npm run deploy` 对团队里每个人都可用（各自使用自己的账号，通过[组织](/docs/cli/teams)协作），在 CI 中设置 `SURGE_TOKEN` 后同样可用。

## GitHub Actions 与其他 CI

[从 GitHub Actions 发布](/docs/guides/github-actions)提供了完整工作流——每个拉取请求一个预览，每次合并发布到生产。同样的形状适用于 GitLab CI、CircleCI 或任何有 Node 的运行器：先构建，然后用环境中的 `SURGE_TOKEN` 执行 `surge <path> <domain>`。

定时任务与循环应当让每个域名每天不超过 200 次发布：每 10 分钟或更久发布一次，或者只在构建产物变化时发布。参见[发布限制](/docs/cli/publishing#publishing-limits)。

## 每个分支一个预览

[预览流程](/docs/cli/previews)天然映射到拉取请求——把每个分支构建发布为预览，合并时切换：

```sh
# 在拉取请求构建中
surge ./dist example.com --preview -m "$COMMIT_MESSAGE"

# 合并到 main 时
surge ./dist example.com
```

每次 PR 构建都会得到一个稳定的版本 URL，可用于在评审中引用，而生产环境只在 main 前进时才移动。

## Git 钩子

想要更轻量的配置——完全不用 CI 服务——可以从本地 git 钩子发布。Git 没有在 push 之后运行的钩子，因此使用 `pre-push`，它在每次 `git push` 时运行（发布失败会阻止这次 push）：

```sh
printf '#!/bin/sh\nsurge ./dist example.com\n' > .git/hooks/pre-push
chmod +x .git/hooks/pre-push
```

或者使用 `husky`/`simple-git-hooks` 把钩子纳入项目版本管理。
