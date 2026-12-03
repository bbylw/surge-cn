---
title: 从 GitHub Actions 发布
description: 每个拉取请求一个预览，合并到 main 时发布生产。
source: https://surge.sh/docs/guides/github-actions
nav: GitHub Actions
---

# 从 GitHub Actions 发布

目标：每个拉取请求都有一个预览 URL，合并到 `main` 时发布生产。一个工作流文件、一个密钥，剩下的交给[预览机制](/docs/cli/previews)——生产环境在 main 前进之前绝不会移动。

## 1. 签发受限令牌

在你已登录的自己的机器上：

```sh
surge tokens add --domain example.com -m "github actions"
```

令牌只显示一次——把它复制到仓库的 secrets 中，命名为 `SURGE_TOKEN`（*Settings → Secrets and variables → Actions*）。由于用 `--domain` 限定了范围，即使密钥泄露也只能发布这一个域名，别无所能；`-m` 消息是你在 [`surge tokens list`](/docs/cli/account#tokens) 中识别它的方式，而 `surge tokens rem` 是用于轮换的紧急开关。

如果域名属于某个[组织](/docs/cli/teams)，应把令牌添加到组织上，这样即使配置它的人离开，工作流也能继续运行：`surge orgs acme tokens add --domain example.com -m "github actions"`。

## 2. 工作流

```yaml
name: Publish
on:
  push:
    branches: [main]
  pull_request:

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci && npm run build

      # 来自本仓库的拉取请求：上传预览——生产不受影响
      - if: github.event_name == 'pull_request' && github.event.pull_request.head.repo.full_name == github.repository
        run: npx surge ./dist example.com --preview
        env:
          SURGE_TOKEN: ${{ secrets.SURGE_TOKEN }}

      # 合并到 main：发布生产
      - if: github.event_name == 'push'
        run: npx surge ./dist example.com
        env:
          SURGE_TOKEN: ${{ secrets.SURGE_TOKEN }}
```

预览步骤的日志以该版本自己的 URL 结尾——`Preview available at …`，自定义域名的主机形如 `1785787164375--example--com.surge.sh`，而 `latest--example--com.surge.sh` 永远显示最新版本——它是构建产物在同一张生产 CDN 上的完整副本，可以安全地贴在 PR 讨论里、也可以让测试指向它。生产步骤是完整的发布：任务变绿之前就已传播到[每个边缘节点](/docs/platform/cdn)，所以绿色对勾意味着*已上线*，而不是*排队中*。

## 值得注意的几点

- **`SURGE_TOKEN` 会从环境自动读取**——没有登录步骤，没有配置文件。CLI [在拿到所需信息时绝不提问](/docs/cli/automation#the-non-interactive-rule)，缺少信息时会中止而不是挂起，因此配置错误的流水线会快速而响亮地失败。
- **Fork 的拉取请求拿不到 secrets**，这就是预览步骤只对同仓库分支运行的原因：否则 fork 的构建会带着空的 `SURGE_TOKEN` 到达 `surge` 并让任务失败。这是 GitHub 的安全模型，而对于一个能发布到你域名的令牌来说，这正是你想要的行为。
- **回滚就是你的事故响应。** 一次错误合并上线后，离它消失只有一条 `surge example.com rollback`——瞬时、全局，从任何你登录过的机器都能执行。不需要先还原提交再等 CI（当然还原提交可以随后从容进行）。

同样的形状适用于 GitLab CI、CircleCI 或任何有 Node 的运行器：先构建，然后在设置了 `SURGE_TOKEN` 的环境中执行 `surge <dir> <domain>`。更多模式见 [CI 与自动化](/docs/cli/automation)。
