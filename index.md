---
description: 在 PanoOne 中采集曼哈顿示例区域的街景元信息，按影像 ID 去重后随机下载 5 张影像。
---

<script setup>
import { ref } from 'vue'
import { withBase } from 'vitepress'
const gsv = ref(false)
</script>

# 第一个街景项目

本例以纽约时报广场附近的街区为研究区域，采集街景元信息，按影像 ID 去重后随机抽取 **5 张影像** 下载到本机。

<Photo src="/images/block.png" alt="曼哈顿示例区域，面积约 0.11 km²" :width="1280" :height="760" />

## 1. 新建项目 {#create}

启动 [PanoOne 桌面版](/guide/install)，单击 **新建项目**。创建并选中名为「纽约街区」的空文件夹。项目打开后，左下角的 **工作区** 显示项目名称。

已有影像 ID 清单时，可跳过采集和处理，直接[从外部清单下载](/guide/download#external)。

## 2. 选择数据源 {#source}

进入 **元信息采集**，在 **采集设置** 中选择 **新建元信息批次**。根据数据源完成相应配置。

<div class="source-picker" role="group" aria-label="数据源">
  <button :aria-pressed="!gsv" @click="gsv = false">Mapillary</button>
  <button :aria-pressed="gsv" @click="gsv = true">Google Street View</button>
</div>

<div class="source-steps" aria-live="polite">
  <p v-show="!gsv">Mapillary 为内置数据源。选中 Mapillary，输入个人<a :href="withBase('/guide/settings#token')">访问令牌</a>，单击 <strong>保存令牌</strong>。</p>
  <p v-show="gsv">Google Street View（GSV）需单独安装。打开 <strong>插件 → <a :href="withBase('/guide/marketplace')">插件市场</a></strong>，安装并启用推荐列表首位的 Google Street View，返回采集页选择该数据源。</p>
</div>

## 3. 导入区域并采集 {#collect}

1. <a :href="withBase('/downloads/manhattan.json')" download>下载曼哈顿示例边界（JSON）</a>。
2. 选择 **区域文件 → 打开区域 JSON**，导入边界文件。单击 **显示全部范围**，确认选区与上图一致。
3. 单击 **开始采集新批次**。采集完成后，核对记录数，单击 **处理当前结果**。

采集阶段仅保存影像 ID、位置等元信息。若有效记录不足 5 条，检查采集错误；无报错时可[扩大研究区域](/guide/collection)后重新采集。

## 4. 去重并抽样 {#sample}

1. 在 **元信息处理** 中选择刚采集的批次。
2. 依次添加 **按影像 ID 去重** 和 **随机抽样**，按数量抽取 `5` 条。需要[按年份或影像类型筛选](/guide/processing)时，将筛选步骤放在抽样之前。
3. 单击 **预览完整流程**，确认输出为 5 条记录。将结果命名为「试下载 5 张」，单击 **执行处理并保存结果**。

## 5. 下载影像 {#download}

打开 **影像下载**，确认 **输入与来源** 显示「试下载 5 张」。若仍显示原始批次，返回 **元信息处理** 选择已保存的结果，避免下载整个批次。

选择 **均衡** 档位，在 **启动前核对** 中确认保存位置。选择 **只在本机下载**，单击 **开始下载**。任务完成后，单击 **打开输出目录** 查看影像。

部分影像下载失败时，查看 **下载错误**，排除故障后[重试失败项](/guide/download)，无需重新采集。

## 相关操作 {#related}

- [复用项目和批次](/guide/project)
- [配置局域网下载节点](/guide/nodes)
- [通过 Agent 查询任务进度](/guide/agent)
- [开发工具插件](/plugins/first)或[接入 Python 数据源](/plugins/python)
