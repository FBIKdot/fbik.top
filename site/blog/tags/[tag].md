---
lastUpdated: false
---

<script setup>
import PostList from "/.vitepress/PostList.vue";
import { useData } from "vitepress";
const { page } = useData();
</script>

<h1>{{ page.params.tag }}</h1>

<PostList :tag="page.params.tag" />
