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
      heading: "Available in English",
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
    <ul>
      <li v-for="post in group.items" :key="post.url">
        {{ post.date }}
        <a :href="group.english ? '/en' + post.url : post.url">{{
          group.english ? post.englishTitle : post.title
        }}</a>
      </li>
    </ul>
  </template>
</template>
