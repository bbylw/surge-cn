---
title: SSL 与 HTTPS
description: 证书自动签发与续期，以及如何强制 HTTPS。
source: https://surge.sh/docs/platform/ssl
nav: SSL 与 HTTPS
---

# SSL 与 HTTPS

## surge.sh 子域名

`surge.sh` 子域名上的每个项目都自动通过 HTTPS 提供服务，由 Surge 的证书覆盖。无需任何配置。新的 `<name>.surge.sh` 域名还会从首次发布起就[强制 HTTPS](#forcing-https)。

## 自定义域名 {#custom-domains}

自定义域名会免费获得托管证书，并自动签发。一旦你的[域名指向 Surge](/docs/platform/custom-domains)，平台就会从受信任的 CA 获取证书，安装到每个边缘节点，并在**到期之前续期**——无需运行任何命令。这个过程进行时域名报告 **securing**；当每个边缘节点都在提供服务时为 **live**：

```sh
surge example.com status
```

已委派的域名会获得一张覆盖根域与所有子域名的通配符证书，因此新子域名一发布就已受保护。

随时用 `surge example.com debug certs` 检查证书，用 `surge example.com debug audit` 逐节点检查，或用 `surge example.com debug encrypt` 按需签发。命令细节见 [CLI SSL 文档](/docs/cli/ssl)。

## 强制 HTTPS {#forcing-https}

拥有证书只是让项目可以通过 HTTPS 访问；强制 HTTPS 还会重定向每个纯 HTTP 请求。用 `--force https` 发布：

```sh
surge ./dist example.com --force https
```

从此 `http://example.com/…` 会以重定向应答到 `https://` URL。这对几乎所有项目都是正确的设置——浏览器和搜索引擎都偏爱它。该选择会随项目在后续发布中保留——无需再次传入标志。

同样的设置也可以不发布就完成，作为[配置](/docs/cli/config)：

```sh
surge example.com config --force https   # 设置
surge example.com config --force http    # 改为钉住纯 HTTP
surge example.com config --force null    # 清除：两者都提供
```

新的 `<name>.surge.sh` 域名一开始就把 `force` 设为 `https`；`--force http` 可撤销。已存在的域名会继续同时提供两种协议，直到你作出选择。要让浏览器也坚持 HTTPS，可以设置 [`hsts`](/docs/cli/config#the-settings) max-age。
