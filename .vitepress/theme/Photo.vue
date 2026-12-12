<script setup lang="ts">
import { ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { Maximize2, X } from 'lucide-vue-next'

defineProps<{ src: string; alt: string; width: number; height: number }>()
const { lang } = useData()
const viewer = ref<HTMLDialogElement>()
</script>

<template>
  <figure class="manual-shot">
    <button class="open-photo" :title="(lang === 'en' ? 'Enlarge ' : '放大') + alt" :aria-label="(lang === 'en' ? 'Enlarge ' : '放大') + alt" @click="viewer?.showModal()">
      <img :src="withBase(src)" :alt="alt" :width="width" :height="height" />
      <span><Maximize2 :size="15" /></span>
    </button>
    <figcaption>{{ alt }}</figcaption>
    <dialog ref="viewer" :aria-label="alt" @click="viewer?.close()">
      <img :src="withBase(src)" :alt="alt" />
      <button :aria-label="lang === 'en' ? 'Close image' : '关闭大图'" :title="lang === 'en' ? 'Close image' : '关闭大图'" autofocus><X :size="21" /></button>
    </dialog>
  </figure>
</template>
