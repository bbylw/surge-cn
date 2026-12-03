---
title: 快速开始
description: 安装 Surge CLI，并在一分钟内把第一个项目发布到网上。
source: https://surge.sh/docs/getting-started
---

# 快速开始

Surge 可以直接从命令行发布静态网站项目——HTML、CSS 和 JavaScript。本走查会带你从零开始，大约一分钟内让项目上线。

## 1. 安装 CLI

Surge 运行在 [Node.js](https://nodejs.org)（18 或更高版本）上。安装好 Node 之后，从 npm 获取 CLI：

```sh
npm install --global surge
```

（如果 npm 报权限错误，请[修复 npm 的全局前缀或改用 Node 版本管理器](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally)，而不是直接使用 `sudo`。）

## 2. 发布点东西

进入任意包含 `index.html` 的目录——或者新建一个：

```sh
mkdir lucid-example && cd lucid-example
echo '<h1>Hello, Surge</h1>' > index.html
surge publish
```

第一次运行时会要求你创建账号——只需要邮箱和密码，直接在终端里完成。接着它会询问项目（当前目录）和域名，并根据目录名给出建议——接受它，或者输入任何你喜欢的名字：

```
$ surge publish

   Running as you@example.com (Free)

        project: /Users/you/lucid-example/
        project: /Users/sintaxi/Documents/Surge/steno/fixtures/lucid-example/dist
         domain: lucid-example.surge.sh
           size: 3 files, 672 bytes
         upload: [=========================] 100%
            CDN: [=========================] 100%
     encryption: [=========================] 100%

  ┌──────────┬────────────────────────────────────────────────────────────────┬───────────────────────┐
  │   CERT   │   *.surge.sh, surge.sh                                         │   auto-renew          │
  ├──────────┼────────────────────────────────────────────────────────────────┼───────────────────────┤
  │   DNS    │   using Surge Name Servers                                     │   geo-aware           │
  └──────────┴────────────────────────────────────────────────────────────────┴───────────────────────┘
  ┌──────────┬──────────────────┬───────────────────────┬─────────────────────┬─────────────┬─────────┐
  │   HTTP   │   sfo.surge.sh   │   US, San Francisco   │   138.197.235.123   │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   lhr.surge.sh   │   GB, London          │   46.101.67.123     │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   yyz.surge.sh   │   CA, Toronto         │   159.203.50.177    │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   jfk.surge.sh   │   US, New York        │   159.203.159.100   │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   ams.surge.sh   │   NL, Amsterdam       │   188.166.132.94    │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   fra.surge.sh   │   DE, Frankfurt       │   138.68.112.220    │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   sgp.surge.sh   │   SG, Singapore       │   139.59.195.30     │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   blr.surge.sh   │   IN, Bangalore       │   139.59.50.135     │   D.Ocean   │   ✔ ◍   │
  │   HTTP   │   syd.surge.sh   │   AU, Sydney          │   45.76.126.95      │   Vultr     │   ✔ ◍   │
  │   HTTP   │   nrt.surge.sh   │   JP, Tokyo           │   172.104.96.133    │   Linode    │   ✔ ◍   │
  └──────────┴──────────────────┴───────────────────────┴─────────────────────┴─────────────┴─────────┘
   Live preview ................................................ 1785787164375--lucid-example.surge.sh
   Latest ............................................................. latest--lucid-example.surge.sh
   Production ................................................................. lucid-example.surge.sh

   Success! - Published to lucid-example.surge.sh

   domain written to CNAME
```

这就是全部流程。你的项目已经在 Surge 的 [CDN](/docs/platform/cdn) 上线，走 HTTPS，支持[简洁 URL](/docs/platform/clean-urls)——域名就是你刚才接受或输入的那个。

**验证你的邮箱。** 新账号的 `surge.sh` 域名在最初 90 分钟内正常提供服务；之后会等待——状态为 **ready**——直到账号邮箱通过验证，然后恢复服务，无需重新发布。运行 `surge verify` 获取验证链接。

## 3. 域名被记住了

注意最后一行：CLI 把域名写入了项目中的 `CNAME` 文件，因此之后的每条命令都知道项目在哪里。从此 `surge publish` 会直接发布到该域名，不再提问。

## 4. 发布更新

修改文件，再次运行 `surge publish`。每次发布都会创建一个新的[版本](/docs/cli/revisions)，上传完成后生产环境会原子切换。发错了？撤销：

```sh
surge rollback
```

## 接下来做什么

**使用自己的域名。** 把域名指向 Surge 并发布——自定义域名免费，SSL 证书会自动签发。→ [自定义域名](/docs/platform/custom-domains)

**先预览再上线。** `surge publish --preview` 会上传一个拥有独立 URL 的版本，不影响生产环境。→ [预览](/docs/cli/previews)

**在 CI 中发布。** 用 `surge tokens add` 生成令牌，在流水线中设置 `SURGE_TOKEN`，搞定。→ [CI 与自动化](/docs/cli/automation)

**发布单页应用？** 把应用外壳命名为 `200.html`，深层链接就能正常工作。→ [客户端路由](/docs/platform/spa-routing)

**发布 Vite、Astro 或 Eleventy 构建产物？** [指南](/docs/guides/)覆盖了各框架的细节——以及从 GitHub Pages 或 Netlify 迁移的方法。

或者直接前往 [CLI 文档](/docs/cli/)，了解 `surge` 能做的全部事情。
