<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";

const { lang, isDark } = useData();
const container = ref<HTMLElement>();

const theme = computed(() => isDark.value ? "catppuccin_mocha" : "catppuccin_latte");

function syncTheme() {
  const iframe = container.value?.querySelector("iframe");
  iframe?.contentWindow?.postMessage(
    { giscus: { setConfig: { theme: theme.value } } },
    "https://giscus.app"
  );
}

watch(theme, syncTheme);

// A theme change during loading may precede the iframe's message listener.
function onLoad(event: Event) {
  if (event.target instanceof HTMLIFrameElement) syncTheme();
}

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
    theme: theme.value,
    lang: lang.value,
    loading: "eager",
  });
  container.value?.appendChild(script);
});
</script>

<template>
  <div ref="container" class="giscus" @load.capture="onLoad"></div>
</template>

<style scoped>
.giscus {
  margin-top: 32px;
}
</style>
