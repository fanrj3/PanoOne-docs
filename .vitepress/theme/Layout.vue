<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { ArrowUpRight, BookOpen, ChevronRight, CodeXml, FolderGit2, MessagesSquare, Puzzle } from 'lucide-vue-next'

const { page, lang } = useData()
const en = computed(() => lang.value === 'en')
const path = computed(() => page.value.relativePath.replace(/^en\//, ''))
const plugins = computed(() => path.value.startsWith('plugins/'))
const section = computed(() => {
  if (plugins.value) return en.value ? 'Plugin development' : '插件开发'
  if (['index.md', 'guide/install.md', 'guide/project.md'].includes(path.value))
    return en.value ? 'Getting started' : '快速开始'
  return en.value ? 'User guide' : '使用指南'
})
function href(path: string) {
  return withBase((en.value ? '/en' : '') + path)
}
</script>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-title-after>
      <span class="manual-title">{{ en ? 'Docs' : '文档' }}</span>
    </template>
    <template #doc-before>
      <div class="doc-trail">
        <component :is="plugins ? CodeXml : BookOpen" :size="16" aria-hidden="true" />
        <a :href="href(plugins ? '/plugins/architecture' : '/')">{{ section }}</a>
        <ChevronRight :size="13" aria-hidden="true" />
        <span>PanoOne 0.7.0</span>
      </div>
    </template>
    <template #aside-outline-after>
      <div class="related">
        <a v-if="!plugins" :href="href('/plugins/first')"><CodeXml />{{ en ? 'Build your first plugin' : '制作第一个插件' }}</a>
        <a v-else :href="href('/guide/marketplace')"><Puzzle />{{ en ? 'Manage plugins' : '安装与管理插件' }}</a>
        <a href="https://github.com/the-bluespace/panoone-plugin-index" target="_blank" rel="noopener noreferrer">
          <FolderGit2 />{{ en ? 'Plugin index' : '插件索引' }}<ArrowUpRight />
        </a>
        <a href="https://github.com/fanrj3/PanoOne/issues" target="_blank" rel="noopener noreferrer">
          <MessagesSquare />{{ en ? 'Report an issue' : '反馈问题' }}<ArrowUpRight />
        </a>
      </div>
    </template>
  </DefaultTheme.Layout>
</template>
