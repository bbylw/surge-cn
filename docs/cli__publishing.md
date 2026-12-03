---
title: 发布
description: 用 surge 把任意目录、甚至单个 HTML 文件发布到网上。域名、CNAME 文件、忽略规则与发布消息。
source: https://surge.sh/docs/cli/publishing
nav: 发布
---

# 发布

发布会把一个目录放到网上某个域名上：

```sh
surge <path> <domain>
```

```
$ surge ./dist lucid-example.surge.sh

   Running as you@example.com (Free)

        project: ./dist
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

   domain written to dist/CNAME
```

每次发布都会报告全貌：覆盖该域名的证书、DNS 的应答方式，以及 [CDN](/docs/platform/cdn) 每个边缘节点对自身所提供内容的确认——另外还有该版本的永久预览 URL，以及域名在生产地址旁边的[最新地址](/docs/cli/previews#the-latest-url)。

一些常用写法：

```sh
surge ./dist example.com       # 把 ./dist 发布到 example.com——无提示
surge . example.com            # 发布当前目录
surge ./dist _                 # 发布到一个新生成的 .surge.sh 域名
surge page.html example.com    # 把单个 HTML 页面发布为域名的 index.html
surge ./dist publish           # 使用项目的 CNAME 文件发布
surge publish                  # 同上，在项目目录内执行
surge -p ./dist -d example.com # 标志写法，适合流水线
```

`surge <path> publish` 是构造函数：对一个从未发布过的目录运行，它会提示输入域名——建议一个生成的 `.surge.sh` 子域名，你可以接受它、换成自己拥有的域名，或输入 `_` 重新生成。一旦项目知道自己的域名（见 [CNAME 文件](#the-cname-file)），同一个命令就会毫无提问地直接发布。

## 单个 HTML 文件 {#a-single-html-file}

传入文件而不是目录，页面就会单独发布，作为该域名的 `index.html`：

```sh
surge page.html my-page.surge.sh
```

- **域名。** 不指定域名运行时，提示会根据文件名建议一个：`page.html` 建议 `page.surge.sh`，`index.html` 则建议其所在文件夹的名字。
- **仅限 HTML。** 只有 `.html` 和 `.htm` 文件可以这样发布。其他文件会在上传开始前被拒绝——请把它们放进文件夹再发布文件夹。
- **页面单独上传。** 如果它引用了旁边的图片、样式表或脚本，输出会以 `left behind` 指出它们。发布整个文件夹才能包含它们。
- **不写 CNAME 文件。** 单个文件永远不会从当前目录的 `CNAME` 获取域名（那属于另一个项目），也不会写入 `CNAME`。每次都要传入域名。
- **它会替换整个域名。** 与任何发布一样，这个页面会成为该域名提供的全部内容。

这需要 surge 0.45 或更新版本；运行 `npm install -g surge` 可升级。

## 选择域名

可以发布到两类域名：

- **`surge.sh` 子域名** —— 免费、即时、无需配置：`anything-you-like.surge.sh`，只要没被占用。
- **你自己的域名** —— 同样免费；需要先把它指向 Surge。参见[域名与 DNS](/docs/cli/domains)。

`--force` 标志控制 HTTPS 行为：用 `surge ./dist example.com --force https` 发布，平台会把所有 HTTP 流量重定向到 HTTPS（新的 `.surge.sh` 子域名默认如此）。加上 `--private` 可以把域名锁定为只有能发布它的人可访问，`--public` 则重新开放——见[私有域名](/docs/cli/config#private-domains)。更多内容见 [SSL 与 HTTPS](/docs/platform/ssl)。

## CNAME 文件 {#the-cname-file}

项目会把域名记录在你发布目录根下名为 `CNAME` 的文件里——而且 Surge 会替你写入。上面输出中的 `domain written to dist/CNAME` 就是这一行：发布到一个域名一次，项目就知道自己在哪里。从此 `surge publish` 会直接前往该域名且不再提示——其他命令也以同样方式解析目标，因此在项目内运行 `surge rollback` 或 `surge dns list` 就能直接工作。

这一约定与 GitHub Pages 共用，因此项目可以在两者之间迁移而不需修改。有一点需要注意：如果构建工具会生成你发布的目录，下一次构建可能会连同其他文件一起抹掉它——[框架指南](/docs/guides/)展示了把它放在哪里才能在构建后保留。

## 忽略文件 {#ignoring-files}

默认情况下，Surge 会排除不属于 Web 服务器的内容：

```txt
.git  .*  *.*~  node_modules  bower_components
```

要排除更多内容，在项目根目录添加 `.surgeignore` 文件。它使用与 `.gitignore` 相同的语法：

```gitignore
# .surgeignore
src/
*.map
drafts/
```

`.*` 规则会排除所有点开头的目录，包括 `.well-known/`。要发布其中一个，用取反行重新包含：

```gitignore
# .surgeignore
!.well-known
```

目录中的其他内容都会发布。上传之前，CLI 会打印 `size:` 行，包含文件数与总大小，这样你能注意到是否有意料之外的内容被包含进来。项目限制为 10,100 个文件与 450 MB；更大的项目会在发布任何内容之前被拒绝。

## 消息 {#messages}

像给 git 提交写消息那样，为发布附加一条消息。消息会出现在版本列表中，这让 `surge <domain> revs` 读起来就像你发布过的一切的日志：

```sh
surge publish -m "fix nav on mobile"
```

## 发布限制 {#publishing-limits}

发布多少项目或域名没有上限，但发布频率受到速率限制。限额按滚动窗口计算：

| 限制对象 | 每 15 分钟 | 每 24 小时 |
|-------|----------------|--------------|
| 每个域名 | 30 | 200 |
| 每个账号 | 60 | 500 |
| 每个 IP 地址 | 240 | — |

邮箱未验证的账号只能获得各限额的一半——运行 `surge verify` 可解除（见[账号](/docs/cli/account)）。[预览](/docs/cli/previews)与发布计入相同的限额。

超限时，发布会中止，并说明触发了哪条限制以及何时重试：

```txt
Aborted - Rate limited. (domain). Try again in 9 hours.
```

受限期间的尝试也会计入窗口，所以不断重试的任务会一直受限。请停止，并在显示的时间之后继续。对于定时或循环任务，需要重点规划的是 24 小时限额：每天 200 次相当于约每 7 分钟发布一次，因此请每 10 分钟或更久发布一次——更好的做法是只在内容变化时发布。参见 [CI 与自动化](/docs/cli/automation)。

## 发布时会发生什么

一次发布在它说完成时就真的在所有地方完成了。你的文件上传一次，然后在命令运行期间传播到 **[Surge CDN](/docs/platform/cdn) 的每个边缘节点**；`CDN:` 进度条就是传播过程，下面的表格是每个节点对自身当前所提供内容的逐一确认。没有"请等待几分钟让更改生效"，也没有需要等待的缓存：当 `Success!` 打印出来时，新版本已在所有地区同时生效。

只有变更的文件会被传输。对于超过 1 MB 的项目，域名当前版本已有的文件会被沿用而不是重新上传，因此对大项目做小改动后重新发布很快。

切换是原子的。每次发布都会创建一个新的[版本](/docs/cli/revisions)（Surge 保留最近 100 个），生产环境只在上传完成后才指向它——失败或中断的发布会让线上项目保持原样。要上传但完全不移动生产环境，请使用[预览](/docs/cli/previews)。

输出还会报告域名本身的状态——覆盖它的证书、DNS 的应答方式，以及域名尚未指向 Surge 时需要添加的确切记录。
