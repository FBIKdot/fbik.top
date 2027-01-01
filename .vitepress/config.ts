import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createContentLoader, defineConfig } from "vitepress";
import { RssPlugin } from "vitepress-plugin-rss";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: "site",

  title: "FBIK.",
  description: "Minimalism",

  srcExclude: ["blog/drafts/**", "en/blog/drafts/**"],
  markdown: {
    image: { lazyLoad: true },
  },
  locales: {
    root: {
      label: "简体中文",
      lang: "zh-CN",
      themeConfig: {
        nav: [
          { text: "首页", link: "/" },
          { text: "博客", link: "/blog/" },
          { text: "标签", link: "/blog/tags" },
          { text: "友链", link: "/friends" },
        ],
        outline: { level: "deep", label: "本页目录" },
        lastUpdatedText: "最后更新",
        langMenuLabel: "切换语言",
        returnToTopLabel: "回到顶部",
        darkModeSwitchLabel: "外观",
      },
    },
    en: {
      label: "English",
      lang: "en",
      themeConfig: {
        nav: [
          { text: "Home", link: "/en/" },
          { text: "Blog", link: "/en/blog/" },
          { text: "Tags", link: "/en/blog/tags" },
          { text: "Friends", link: "/en/friends" },
        ],
      },
    },
  },
  async transformPageData({ relativePath, frontmatter }, { siteConfig }) {
    const source = relativePath.replace(/^en\//, "");
    if (!source.startsWith("blog/")) return;
    const file = resolve(siteConfig.srcDir, source);
    if (source === relativePath) {
      if (frontmatter.date && !existsSync(resolve(siteConfig.srcDir, "en", source))) {
        frontmatter.untranslated = true;
      }
    } else if (frontmatter.title && existsSync(file)) {
      const [original] = await createContentLoader(source).load([file]);
      const { date, author, tag, tags } = original.frontmatter;
      frontmatter.date ??= date;
      frontmatter.author ??= author;
      if (!frontmatter.tags && !frontmatter.tag) frontmatter.tags = tags ?? tag;
    }
    if (frontmatter.date) {
      frontmatter.head ??= [];
      frontmatter.head.push([
        "link",
        { rel: "preconnect", href: "https://giscus.app", crossorigin: "anonymous" },
      ]);
    }
  },
  lastUpdated: true,
  cleanUrls: true,
  sitemap: {
    hostname: "https://fbik.top",
  },
  themeConfig: {
    i18nRouting: (_, route, target) => {
      if (target === "en" && route.data.frontmatter.untranslated) return "/en/blog/";
      const path = route.data.relativePath
        .replace(/^en\//, "")
        .replace(/(^|\/)index\.md$/, "$1")
        .replace(/\.md$/, "");
      return (target === "en" ? "/en/" : "/") + path + route.query + route.hash;
    },
    outline: "deep",
    sidebar: [],

    socialLinks: [
      { icon: "github", link: "https://github.com/FBIKdot" },
      { icon: "bilibili", link: "https://space.bilibili.com/470453924" },
    ],

    footer: {
      copyright: "Copyright (c) 2026-present, FBIK.",
    },
  },
  vite: {
    plugins: [
      RssPlugin({
        title: "FBIK.",
        baseUrl: "https://fbik.top",
        copyright: "Copyright (c) 2026-present, FBIK.",
        filter: (post) => {
          const url = post.url.replace(/\/$/, "");
          return (
            url.startsWith("/blog/") &&
            !url.startsWith("/blog/tags") &&
            !url.startsWith("/blog/drafts")
          );
        },
      }),
    ],
  },
});
