<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useData } from "vitepress";

const { lang } = useData();
const container = ref<HTMLElement>();

onMounted(() => {
  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  Object.assign(script.dataset, {
    repo: "FBIKdot/fbik.top",
    repoId: "R_kgDOT5fvtw",
    category: "Comments",
    categoryId: "DIC_kwDOT5fvt84DOvVo",
    mapping: "pathname",
    strict: "1",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "top",
    theme: "catppuccin_mocha",
    lang: lang.value,
    loading: "eager",
  });
  container.value?.appendChild(script);
});
</script>

<template>
  <div ref="container" class="giscus"></div>
</template>

<style scoped>
.giscus {
  margin-top: 32px;
}
</style>
