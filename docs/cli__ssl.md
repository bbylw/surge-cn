---
title: SSL 证书
description: 证书自动签发与续期。观察域名变安全、检查证书，或按需签发。
source: https://surge.sh/docs/cli/ssl
nav: SSL 证书
---

# SSL 证书

Surge 上的每个项目都通过 HTTPS 提供服务，自定义域名会自动获得托管证书——正常流程中没有证书步骤。其工作原理以及如何强制 HTTPS 见 [SSL 与 HTTPS](/docs/platform/ssl)。

本页介绍用于观察该过程并推动它的命令。

## 观察域名变安全

```sh
surge example.com status
```

报告 **waiting on dns**、**securing** 或 **live**（新账号等待邮箱验证的域名则报 **ready**）——见[检查状态](/docs/platform/custom-domains#checking-the-status)。发布时也会报告同样的状态，因此很少需要单独查询。

## 强制 HTTPS

```sh
surge ./dist example.com --force https     # 发布时
surge example.com config --force https     # 或者作为配置，无需发布
```

该设置在多次发布之间保持不变；`surge example.com config --force null` 可清除它。参见[强制 HTTPS](/docs/platform/ssl#forcing-https)。

## 检查证书

```sh
surge example.com debug certs
```

打印为该域名安装的每张证书——主体、签发者、备用名称、到期时间以及是否开启自动续期。要检查每个边缘节点上的证书状态（诊断传播情况时很有用），见 [`debug audit`](/docs/cli/analytics#audit)。

## 手动签发

```sh
surge example.com debug encrypt
```

`debug encrypt` 会要求平台立即签发该域名的托管证书，并实时流式输出进度。由于证书是自动签发与续期的，日常并不需要它——它是用于特殊情况的杠杆，例如在 DNS 长时间故障之后重新为域名加密。
