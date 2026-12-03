---
title: 套餐
description: Free 与 Pro 的差别：Pro 增加密码保护与重定向。
source: https://surge.sh/docs/platform/plans
nav: 套餐
---

# 套餐

Surge 有两个套餐，都作用于账号级别：**Free** 与 **Pro**。你账号上的每个项目和域名都使用账号的套餐——没有按项目选择的东西。

## Free——真的免费

Surge 的核心不收费，没有试用期，也没有项目数量上限：

- 无限的项目与域名，发布受[速率限制](/docs/cli/publishing#publishing-limits)约束（所有套餐同样适用）
- [自定义域名](/docs/platform/custom-domains)
- 托管的 [SSL 证书](/docs/platform/ssl)，自动签发，以及强制 HTTPS
- [CDN](/docs/platform/cdn)、[简洁 URL](/docs/platform/clean-urls)、[版本](/docs/cli/revisions)（每个域名最近 100 个）以及[团队](/docs/cli/teams)
- [跨源资源共享](/docs/platform/cors)（`CORS` 文件或 `config --cors`）
- [私有域名](/docs/cli/config#private-domains)（`--private`），只提供给能发布它们的人

## Pro 增加了什么

Pro 恰好解锁两个功能：

- [密码保护与受保护路径](/docs/platform/auth)（`AUTH` 文件）
- [重定向](/docs/platform/redirects)（`ROUTER` 文件）

当前价格由 CLI 本身列出——`surge plan` 会显示每个套餐的价格与权益——也可在[价格页面](https://surge.sh/pricing)查看。账单就是套餐价格：绝无超量费用。

## 升级

你不必提前决定。发布一个使用 Pro 功能的项目——比如带 `AUTH` 文件的——CLI 会在发布过程中引导你升级，包括输入卡片。或者显式管理：

```sh
surge plan            # 终端中的交互式选择器
surge plan --web      # 在浏览器中结账
surge plan --manage   # 在浏览器中管理套餐、卡片与发票
```

随时升级、降级或取消；`surge plan --manage` 会打开包含发票的私有账单门户。命令细节见[账号与套餐](/docs/cli/account)。
