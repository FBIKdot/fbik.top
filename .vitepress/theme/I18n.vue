<script setup lang="ts">
import { useData } from "vitepress";

defineProps<{ zh?: string; en?: string; lang?: "zh" | "en" }>();
const { localeIndex } = useData();
</script>

<template>
  <template v-if="!lang">{{ localeIndex === "en" ? (en ?? zh) : zh }}</template>
  <slot v-else-if="lang === (localeIndex === 'en' ? 'en' : 'zh')" />
</template>
