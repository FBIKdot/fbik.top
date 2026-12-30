<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { data as posts } from "./blog.data";

const props = defineProps<{ tag?: string }>();
const { localeIndex } = useData();
const groups = computed(() => {
  const { tag } = props;
  const items = tag ? posts.filter((post) => post.tags.includes(tag)) : posts;
  if (localeIndex.value !== "en") return [{ heading: "", english: false, items }];
  return [
    {
      heading: "",
      english: true,
      items: items.filter((post) => post.englishTitle),
    },
    { heading: "Chinese only", english: false, items: items.filter((post) => !post.englishTitle) },
  ].filter((group) => group.items.length);
});
</script>

<template>
  <template v-for="group in groups" :key="group.heading">
    <h2 v-if="group.heading">{{ group.heading }}</h2>
    <ul class="post-list">
      <li v-for="post in group.items" :key="post.url">
        <time :datetime="post.date.replaceAll('.', '-')">{{ post.date }}</time>
        <a :href="group.english ? '/en' + post.url : post.url">{{
          group.english ? post.englishTitle : post.title
        }}</a>
      </li>
    </ul>
  </template>
</template>

<style scoped>
.post-list {
  padding: 0;
  list-style: none;
}

.post-list li {
  display: grid;
  grid-template-columns: 6em minmax(0, 1fr);
  column-gap: 1em;
  align-items: baseline;
}

.post-list time {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}

.post-list a {
  justify-self: start;
  overflow-wrap: anywhere;
}
</style>
