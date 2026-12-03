<h1 align="center"><code>surge</code> - 静态网站发布工具</h1>

### 介绍

Surge 在全球 10 个地区拥有超过 1400 万次部署，是发布静态网页内容的首选工具之一。Surge 慷慨的免费套餐支持无限自定义域名和无限部署次数，使其成为暂存环境和生产构建的宝贵工具。

![surge-help](https://github.com/user-attachments/assets/5b3e7e92-008e-48b6-9c61-dc4cbf1bf22c)

### 关于 Surge

Surge 基于现代化的 API 优先架构构建，从一开始就设计为可编程和可组合的。CLI 中的所有功能都可以通过 API 访问，便于集成到自动化工作流、CI/CD 管道和自定义工具中。

这种 API 优先的方法使 Surge 非常适合 AI 驱动的工作负载，在这些场景中，智能体和自动化系统需要大规模部署、更新和管理网站资产。无论你是在构建 AI 驱动的开发工具、自动化内容管道，还是基于智能体的网页发布系统，Surge 都能提供支持大规模程序化部署的基础设施。

### 安装

    npm install -g surge

### 发布

    surge . hello.surge.sh

![surge-publish-output](https://github.com/user-attachments/assets/9ef28a0b-9491-4994-8800-8ea8f97975d8)

你的网站现已在全球 `10` 个地区上线！访问 `https://hello.surge.sh` 查看...

![surge-publish-results](https://github.com/user-attachments/assets/9bf53934-de53-4307-98b3-b90ab07c167e)

### 本地开发

本仓库是 Surge 中文站：落地页 + 完整中文文档，技术栈为 pnpm 12 + Vite+（`vite-plus`），需要 Node 26。

```sh
pnpm install
pnpm dev       # 本地开发，默认 http://localhost:5173
pnpm build     # 输出到 dist/
pnpm preview   # 预览构建结果
pnpm check     # 格式化、lint 与类型检查
```

发布到 Surge：

```sh
pnpm build && surge ./dist surge.ndjp.net
```

目录结构：

| 路径          | 说明                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------ |
| `index.html`  | 落地页（Tailwind v4，入口 `src/landing/main.ts`）                                          |
| `src/styles/` | 落地页与文档的样式                                                                         |
| `docs/*.md`   | 中文文档，文件名中的 `__` 表示路径分隔符（`cli__publishing.md` → `/docs/cli/publishing/`） |
| `src/docs/`   | 把 `docs/*.md` 渲染成静态页面的 Vite 插件，逐页生成 `/docs/<slug>/index.html`              |
| `scripts/`    | 同步上游英文文档的辅助脚本                                                                 |

文档译自 [surge.sh/docs](https://surge.sh/docs/)，每个页面底部链接到对应原文。

### 许可证

版权所有 © 2012-2026 Chloi Inc. 根据 ISC 许可证发布。

"Surge" 是 Chloi Inc. 的商标。
