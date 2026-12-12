---
description: 在 GitHub 发布 PanoOne 插件，验证安装包并申请插件市场收录。
---

<script setup>
import { withBase } from 'vitepress'
</script>

# 发布插件与申请市场收录

插件发布到 GitHub Release 后，用户即可通过仓库地址安装。若需在插件市场中展示，还须向[插件索引](https://github.com/the-bluespace/panoone-plugin-index)提交收录申请。

下文以仓库 `myteam/geo-point`、插件 ID `myteam.point` 和版本 `0.1.0` 为例。发布时请替换为实际值。

## 1. 准备发布包 {#package}

1. 编辑 `plugin/plugin.json`，将 `publisher` 设为 `myteam`，`id` 设为 `myteam.point`。核对显示名称、版本、许可、支持平台和权限。
2. 更新 `smoke.test.mjs` 中的安装包文件名、插件 ID 和权限断言。
3. 在 README 中说明兼容的 PanoOne 版本、安装与卸载方式，并提供一组输入输出示例。联网插件还需说明访问的主机、读取或上传的数据及凭据用途。
4. 从 `plugin/` 移除无关文件，按[测试与打包](/plugins/test)更新文件摘要并运行协议测试。

### 清单签名（可选） {#sign}

使用 Minisign 时，将公钥文件中的 Base64 公钥行写入清单的 `publisherKey`。私钥应保存在仓库之外。更新文件摘要后，在 `hello-tool/` 目录签署清单、打包并试装。

```sh
node ../PanoOne/scripts/plugins/update-files.mjs plugin
minisign -Sm plugin/plugin.json
node ../PanoOne/scripts/plugins/pack.mjs plugin --out dist
node smoke.test.mjs
```

签名文件为 `plugin.json.minisig`。签名后若修改清单，包括更改换行符，必须重新签名并打包。

发布未签名插件时，省略 `publisherKey` 字段及 `minisign` 命令。安装时 PanoOne 会显示未签名提示。

## 2. 发布到 GitHub {#release}

将打包所用的源码提交到公开仓库。为该提交创建标签 `v0.1.0`，以此标签创建 GitHub Release。

将 `dist/` 中的以下文件分别作为附件上传，保留原文件名。GitHub 自动生成的源码压缩包不能直接安装。

```text
myteam.point-0.1.0-any.panoplugin
myteam.point-0.1.0-any.panoplugin.sha256
```

若清单指定多个平台，请为各平台准备对应的运行文件，使用 `--platform win32-x64` 等参数分别打包并验证。将 Release 发布为正式版，勿保留为草稿或标记为预发布。

### 验证仓库安装 {#verify}

在 PanoOne 中打开 **插件 → 插件管理 → 安装插件**，输入以下地址并单击 **检查插件包**。

```text
github:myteam/geo-point@v0.1.0
```

确认插件 ID 为 `myteam.point`、版本为 `0.1.0`，核对权限后试装。使用不带标签的 `github:myteam/geo-point` 验证能否获取最新正式版。

若未找到安装包，检查仓库可见性、标签名称及该 Release 的 **Assets** 列表。标签应包含前缀 `v`。

## 3. 计算索引校验值 {#hash}

插件索引的 **`packageHash`** 是发布包内 `plugin.json` 原始文件的 SHA-256。请勿直接使用随包发布的 `.sha256` 文件中的值。

| 字段或文件 | SHA-256 计算对象 |
| --- | --- |
| `plugin.json` 中的 `files` | 每个运行文件，逐一计算 |
| `.panoplugin.sha256` | 整个压缩安装包 |
| 索引中的 `packageHash` | 从安装包解出的 `plugin.json` |

若打包后未修改本地清单，在 `hello-tool/` 目录执行以下命令。

```sh
node -e "console.log(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync('plugin/plugin.json')).digest('hex'))"
```

命令输出 64 个小写十六进制字符。若由其他机器构建，请从发布包中解出 `plugin.json`，将命令中的路径替换为该文件的实际路径。不要重新格式化或序列化 JSON，空格和换行也会影响校验值。

::: details 示例插件校验值
本站 `example.point` 的 `packageHash` 为 `b5b8040530a6735c40dca61d3a832e8410a76b8376246790490afc0cd01c8e5d`。该值与<a :href="withBase('/downloads/example.point-0.1.0-any.panoplugin.sha256')" download>安装包校验文件</a>中的值不同。更改发布者或代码后须重新计算。
:::

## 4. 提交收录申请 {#index}

在自己的分支中编辑 [the-bluespace/panoone-plugin-index](https://github.com/the-bluespace/panoone-plugin-index) 的 [index.json](https://github.com/the-bluespace/panoone-plugin-index/blob/main/index.json)。

首次收录时，确认插件 ID 唯一，在 `plugins` 数组中追加条目。更新已收录插件时，修改原条目。将 `REPLACE_WITH_MANIFEST_SHA256` 替换为上一步计算的值。

```json
{
  "id": "myteam.point",
  "repository": "myteam/geo-point",
  "version": "0.1.0",
  "category": "other",
  "name": {
    "en": "GeoJSON point",
    "zh-CN": "经纬度转 GeoJSON"
  },
  "description": {
    "en": "Convert WGS84 coordinates to a GeoJSON Point offline.",
    "zh-CN": "离线校验 WGS84 经纬度并返回 GeoJSON 点。"
  },
  "packageHash": "REPLACE_WITH_MANIFEST_SHA256"
}
```

- `repository` 仅填写 `所有者/仓库`，不包含 `github:`、网址或标签。
- `category` 可选 `source`（数据源）、`processing`（处理）、`transfer`（传输）或 `other`（其他）。
- 名称和说明须保留英文版本，供缺少对应译文时使用。

提交 Pull Request 时附上正式 Release 链接、支持平台、权限与数据处理说明、协议测试和试装结果。收录后，用户安装插件时仍须确认权限。

## 5. 发布更新 {#update}

以升级至 `0.1.1` 为例，保留插件 ID，更新清单和测试中的版本号，重新测试并打包。已签名的插件须重新签署清单。

试装通过后发布 `v0.1.1`，同步更新索引中的 `version` 和 `packageHash`。旧安装记录可能仍引用原清单校验值，请保留旧版本附件。
