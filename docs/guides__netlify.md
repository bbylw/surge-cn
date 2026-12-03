---
title: 从 Netlify 迁移
description: 发布构建产物、翻译几个配置文件、准备好时迁移 DNS。
source: https://surge.sh/docs/guides/netlify
nav: 从 Netlify 迁移
---

# 从 Netlify 迁移

如果你的 Netlify 项目是静态构建——大多数都是——迁移就是：发布构建产物、翻译几个配置文件、准备好时迁移 DNS。Surge 没有需要计量的构建分钟数，因为构建发生在你喜欢的任何地方；平台的工作是[瞬时、全球地](/docs/platform/cdn)提供你构建出的内容。

## 1. 发布构建产物

你的 `netlify.toml`（或 Netlify 界面）指明了一个发布目录——`dist`、`build`、`_site`。在本地构建并发布到一个测试域名：

```sh
npm run build
surge ./dist my-project.surge.sh
```

在动其他东西之前，先在 `.surge.sh` URL 上做端到端检查。

## 2. 翻译配置

| Netlify 上 | Surge 上 |
|------------|----------|
| `_redirects` 规则 | [`ROUTER` 文件](/docs/platform/redirects)：`301 /old /new`，支持 `:segment` 模式。Pro。 |
| `/* /index.html 200`（SPA 回退） | 把外壳命名为 [`200.html`](/docs/guides/spa)——免费，构建脚本里一次文件复制。 |
| 自定义响应头 | [Lucid 缓存](/docs/platform/cdn#lucid-caching)取代缓存头调优；HSTS 与协议强制在 [`surge config`](/docs/cli/config) 中。 |
| 密码保护 | [`AUTH` 文件](/docs/platform/auth)。Pro。 |
| 部署预览 | [`surge publish --preview`](/docs/cli/previews)——每个版本在生产 CDN 上都有自己的 URL。 |
| 构建钩子 / CI | [一个工作流文件里的 GitHub Actions](/docs/guides/github-actions)，或任何有 Node 的运行器。 |

诚实的边界：Surge 提供静态文件，不执行任何东西。Netlify Functions、表单处理和边缘函数需要自己的归宿（你选择的 API 托管）——静态前端照旧跨源调用它们；如果你把 API 托管在需要的地方，可以使用 [CORS](/docs/platform/cors)。

## 3. 发布到真正的域名

```sh
surge ./dist example.com
```

输出会报告 **waiting on dns** 并给出需要添加的记录——你的内容已在每个边缘节点上暂存，等待域名。它还会把域名写入 `dist/CNAME`；把这个文件移到打包器复制静态资源的位置（多数是 `public/`），以便重建后保留，此后每次发布都只是 `surge ./dist publish`。

## 4. 迁移 DNS

在注册商处把域名指向 Surge——[推荐委派](/docs/guides/custom-domain#2-point-the-domain-at-surge)，也支持普通 CNAME。传播完成前 Netlify 提供服务；之后由 Surge 提供服务；没有人会看到空档。切换真正生效的那一刻，`surge example.com debug status` 会报告 **live**，证书已签发并验证。

## 之后

循环变得更简单：在任何地方构建，`surge ./dist publish`，完成——命令退出前已传播到每个地区，[回滚](/docs/cli/revisions)作为你的安全网。你与生产之间没有构建队列，账单也不会随发布频率增长。
