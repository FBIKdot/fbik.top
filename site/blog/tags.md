---
title: 标签
lastUpdated: false
---

# <I18n zh="标签" en="Tags" /> {#top}

<script setup>
import { useData } from "vitepress";
import { data as posts } from "/.vitepress/blog.data";

const { localeIndex } = useData();
const counts = new Map();
for (const post of posts) {
  for (const tag of post.tags) {
    const count = counts.get(tag) ?? { total: 0, english: 0 };
    count.total++;
    if (post.englishTitle) count.english++;
    counts.set(tag, count);
  }
}
const tags = [...counts].sort(
  (a, b) => b[1].total - a[1].total || a[0].localeCompare(b[0])
);
</script>

<ul>
  <li v-for="[tag, count] in tags" :key="tag">
    <a :href="`tags/${encodeURIComponent(tag)}`">{{ tag }}</a>
    ({{ count.total }}<template v-if="localeIndex === 'en'">, {{ count.english }} in English</template>)
  </li>
</ul>
