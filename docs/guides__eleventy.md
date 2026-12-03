---
title: 发布 Eleventy 项目
description: Eleventy 默认渲染到 _site，它就是现成的 Surge 项目。
source: https://surge.sh/docs/guides/eleventy
nav: Eleventy
---

# 发布 Eleventy 项目

Eleventy 默认渲染到 `_site/`，而渲染好的 `_site/` 就是一个现成的 Surge 项目。不需要插件，不需要适配器。

## 构建并发布

```sh
npx @11ty/eleventy
surge ./_site my-project.surge.sh
```

发布输出会逐个确认 [CDN](/docs/platform/cdn) 的每个节点——命令返回时你的项目已在全球上线，而不是几分钟之后。

## 让域名在构建之间保留

首次发布把域名写入了 `_site/CNAME`——但 Eleventy 会重建 `_site/`，所以把这个文件移到项目根目录，并让 Eleventy 在每次构建时把它传递下去：

```sh
mv _site/CNAME CNAME
```

```js
// eleventy.config.js
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("CNAME")
}
```

现在每次构建都会带着域名落到 `_site/`，发布时无需参数：

```sh
npx @11ty/eleventy && surge ./_site publish
```

## 忽略源码

如果你不小心从项目根目录而不是 `_site/` 发布，[`.surgeignore`](/docs/cli/publishing#ignoring-files) 是护栏——但更干净的习惯是本指南展示的做法：发布输出目录，让源码完全不进入考虑范围。

## 自定义域名

同样的命令，换成你的域名：`surge ./_site example.com`。输出会打印需要添加的 DNS 记录，而[自定义域名指南](/docs/guides/custom-domain)会带你走完直到 `live` 的完整路径。
