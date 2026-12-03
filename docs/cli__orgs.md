---
title: 组织
description: 用组织共享域名：创建组织、管理成员与令牌、转移域名。
source: https://surge.sh/docs/cli/orgs
nav: 组织
---

# 组织

组织是账号的命名分组。它的**成员**彼此平等：任何成员都可以邀请、移除成员以及重命名组织。它的**管理员**是其他人无法移除或降级的成员。`surge orgs` 用于创建和管理它们；在发布新域名时指明组织，该域名就属于组织：每个成员都能发布它，人来人往它都留在组织里。

命名空间遵循"目标在前"的读法，与项目命令一致：组织在前，动词在后。

```sh
surge orgs                                  # 你所属的所有组织，以及成员和角色
surge orgs <org>                            # 单个组织：名称、你的角色、成员数
surge orgs <org> create [--name <name>]     # 创建它；你成为管理员
surge orgs <org> rename <slug> [--name <name>]
surge orgs <org> remove                     # 移除组织
```

`<org>` 是组织的 slug（或 id）。每个会产生变更的命令都要指明组织——不存在可能弄错的"当前组织"。

## 创建组织

```sh
surge orgs acme create --name "Acme Inc."
```

slug（`acme`）是组织的句柄；`--name` 是显示名称，默认与 slug 相同。创建组织需要已验证的邮箱地址（见 [`surge verify`](/docs/cli/account#verify)）。

`rename` 可以修改 slug、名称或两者。修改 slug 后，旧 slug 会继续解析到该组织 30 天，因此脚本和链接不会一夜之间失效。

## 成员 {#members}

```sh
surge orgs acme members                            # 成员与待接受的邀请
surge orgs acme members jane@example.com           # 其中一位
surge orgs acme members jane@example.com revoke    # 移除成员
surge orgs acme members jane@example.com mkadmin   # 设为管理员
surge orgs acme members jane@example.com rmadmin   # 恢复为成员
surge orgs acme leave                              # 自己离开组织
```

任何成员都可以邀请和移除成员。设置管理员（`mkadmin` 或 `invite --admin`）、降级或移除管理员、以及移除组织仅限管理员。任何人都可以用 `surge orgs acme leave` 离开。组织始终保留至少一名管理员，所以最后一名管理员在离开前需要把别人设为管理员。最后一名成员离开会移除组织，效果与 `surge orgs acme remove` 相同——并且与 `remove` 一样，要等组织的域名被转移或拆除之后才会执行。

### 邀请某人 {#inviting-someone}

```sh
surge orgs acme invite            # 打印邀请码及其领取链接
surge claim tiger73azqrk          # 由你交给的人运行
```

`invite` 打印一个形如 `tiger73azqrk` 的码和一个链接 `https://auth.surge.sh/claim/tiger73azqrk`，并且不发邮件：你自己把其中之一发给对方。任何用该码运行 `surge claim`，或打开链接并接受的人，都会以当前登录的账号加入 acme。链接无需终端：它会展示该码的作用，让人登录（没有账号时用 Google 或 GitHub 自动创建），并在接受前询问。`invite --admin` 生成的码会以管理员身份加入。

一个码只能使用一次，7 天后过期。可以同时有多个码等待使用，每个组织最多 10 个；`surge orgs acme members` 按码的第一个词列出它们，因为码本身不会被保留。要在使用前取消：

```sh
surge scrap tiger73azqrk
```

`scrap` 同样可以取消转移码。

## 发布到组织 {#publishing-to-an-org}

在新的域名前面加上组织：

```sh
surge ./dist acme:docs.acme.com
```

该域名在首次发布时归属 acme，输出也会说明：`Published to docs.acme.com (owned by acme)`。从此任何成员带不带前缀都能发布它。已属于某人（包括你自己）的域名永远不会被发布操作移动；前缀只能认领尚无人持有的域名。要把你已拥有的域名带入组织，请[转移它](#moving-a-domain)。

组织的域名共享组织的发布限制。每天一次，成员会收到一封邮件，列出其他人新增和拆除的域名。

## 令牌 {#tokens}

组织令牌以组织的身份发布，因此无论人员如何变动 CI 都能持续工作：

```sh
surge orgs acme tokens                                   # 组织的令牌：id、范围、消息、添加者、使用次数、最后使用时间
surge orgs acme tokens add -m "ci"                       # 只显示一次：作为 SURGE_TOKEN 交给 CI
surge orgs acme tokens add --domain '*.previews.acme.com' -m "previews"
surge orgs acme tokens rem tok-1a2b3c4d                  # 立即失效
```

令牌属于组织，而不属于添加它的人。它能发布组织的域名，它发布的新域名也会归组织所有。有人离开组织、重置密码或删除账号都不会影响它；只有 `rem` 或移除组织才会终止它。当某位成员被移除时，其添加的组织令牌会被列出，以便你 `rem` 需要轮换的那些。

组织令牌只负责发布，别无权他：发布、回滚、切换、拆除，以及组织域名上的 `list` 与 `status`。成员、令牌、转移、设置与 DNS 需要以成员本人身份登录。`--domain` 可以把令牌收窄到组织的部分域名，或收窄到像 `*.previews.acme.com` 这样的模式下的所有名称。任何成员都可以增删组织令牌，它们也会出现在每日邮件中。

如果 CI 使用的共享登录上已有令牌？先把该登录的域名移入组织，再转移令牌：`surge tokens transfer tok-1a2b3c4d acme`。令牌的值不会改变，因此 CI 里什么都不用改，从此它以组织的身份发布。

## 移动域名 {#moving-a-domain}

```sh
surge docs.acme.com transfer acme                # 移入你所属的组织
surge docs.acme.com transfer jane@example.com    # 移出组织，到你自己的账号
```

域名所有者可以把它移入自己所属的任何组织。任何成员都可以把组织的域名移出到自己账号，或移入自己所属的另一个组织。域名加入或离开时，组织的其他成员会立即收到邮件。

服务方式不变：同样的内容、版本、证书和 DNS。变化的是谁能发布和拆除该域名，以及它的发布计入谁的限额。`surge docs.acme.com status` 会显示域名归谁所有。

### 把域名交给别人 {#giving-a-domain-to-someone-else}

```sh
surge docs.acme.com transfer      # 打印转移码及其领取链接
surge claim tiger73azqrk          # 由你交给的人运行
```

`transfer` 后面不跟内容时会打印一个形如 `tiger73azqrk` 的码——一个单词、两个数字和五个字母，短到可以在电话里念出来——以及一个在浏览器中领取的链接 `https://auth.surge.sh/claim/tiger73azqrk`。把其中之一发给应该拥有该域名的人：当他们运行 `surge claim tiger73azqrk`（大小写和空格不影响），或打开链接并接受时，域名就归他们所有，你不再能访问它。一个码只能使用一次，7 天后过期，如果域名先以其他方式移动则失效。生成新码会取消上一个。

在终端中，`surge claim` 会在执行前展示该码的作用——域名及其来源，或组织与角色——并询问。回答否，码仍然有效。`--yes` 会不做询问直接领取，脚本与智能体从来不会被询问。

智能体就是这样把它发布的域名交给自己服务的人。要把领取到的域名放进组织，等它属于你之后再转移。

## 限制

免费组织最多容纳五个人（管理员与成员合计）——待接受的邀请在被接受前不计入，令牌永远不计入。每个账号最多可以是三个免费组织的管理员。一个组织最多可以有 10 个令牌。

## 移除组织 {#removing-an-org}

```sh
surge orgs acme remove
```

组织消失后，该 slug 任何人都可以使用。当组织仍持有域名时移除会被拒绝，拒绝信息会列出这些域名：先把它们转移出去或拆除。
