import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import "@catppuccin/vitepress/theme/mocha/peach.css";
import I18n from "./I18n.vue";
import Layout from "./Layout.vue";

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component("I18n", I18n);
  },
} satisfies Theme;
