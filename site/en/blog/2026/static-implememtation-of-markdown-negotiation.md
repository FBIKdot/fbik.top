---
title: Purely Static Markdown Negotiation
description: Implementing Markdown Negotiation on a purely static site with Cloudflare Rules.
---

Websites that support Markdown Negotiation can serve Markdown content directly to AI agents.

Markdown Negotiation uses the server's existing
[content negotiation](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation)
mechanism. This mechanism lets browsers describe the user's preferred content in the
[Accept header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept),
so the server can return different representations to the browser.

![Diagram of server-driven content negotiation](../../../blog/2026/assets/httpnegoserver.png)

Source: [“Content negotiation”](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation#server-driven_content_negotiation), [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/).

Markdown Negotiation simply means returning Markdown when Markdown is the preferred content type.

In February 2026, Cloudflare introduced
[Markdown for Agents](https://blog.cloudflare.com/markdown-for-agents/), which enables
Markdown Negotiation for a website with a single click. However, this feature requires a
Cloudflare Business subscription.

[Hacknet.wiki](https://hacknet.wiki) already supports
[llms.txt](https://llmstxt.org/). The plugin it uses automatically creates a Markdown
version of every page and references it in llms.txt, allowing AI agents to find the
Markdown documentation directly. The site is deployed on Cloudflare Pages. A Cloudflare
Worker could implement Markdown Negotiation, but that would no longer be purely static.
Using Cloudflare Rules, which impose no request limits, makes for a more interesting challenge.

## How Markdown Negotiation Works

The process is straightforward: when an HTTP request includes `Accept: text/markdown`,
return the corresponding Markdown file.

With Clean URLs enabled in VitePress and
[vitepress-plugin-llms](https://npmx.dev/package/vitepress-plugin-llms)
installed, the mappings are:

- `/` -> `/index.md`
- `/foo` -> `/foo.md`
- `/foo/bar` -> `/foo/bar.md`
- `/foo/` -> `/foo.md`

Because the site uses a CDN, Vary support needs to be enabled. The origin's
`Vary: Accept` response header tells the CDN to cache separate representations of a
resource for different `Accept` request headers. Every page path therefore needs to
return `Vary: Accept`.

However, an attacker could send different `Accept` headers to bypass the cache and
attack the origin. If the origin is vulnerable to this, the `Accept` header needs to be
normalized. Cloudflare Pages clearly does not need to worry about this, but the site also
uses EdgeOne, which does not normalize the `Accept` request header. A simple rewrite of
the request header sent to the origin can therefore improve CDN efficiency:

- `text/markdown*` -> `text/markdown`
- Everything else -> `*/*`

## Implementation

### Cloudflare Pages

Set custom response headers in `_header`.

```
/*
  Vary: Accept

/*.md
  Content-Type: text/markdown; charset=utf-8
```

### Cloudflare Rules

#### Cache Rules

Create a Cache Rule to enable Vary normalization for the site.

#### URL Rewrite Rules

Create the following three URL Rewrite Rules in this order.

1. `/` -> `/index.md`.

- Custom filter expression:

```
(any(http.request.headers["accept"][*] contains "text/markdown") and http.request.uri.path eq "/")
```

- Path - Rewrite to... `Static`: `/index.md`

2. `/foo/` -> `/foo.md`. Hard-code all directory paths.

- Custom filter expression:

```
(any(http.request.headers["accept"][*] contains "text/markdown") and (http.request.uri.path wildcard "/reference/" or http.request.uri.path wildcard "/extension-tutorial/"))
```

- Path - Rewrite to... `Dynamic`:
  `concat(substring(http.request.uri.path, 0, -1), ".md")`

3. `/foo` -> `/foo.md` and `/foo/bar` -> `/foo/bar.md`. Since regular expressions require
   a WAF subscription, hard-code common file extensions to exclude files.

- Custom filter expression:

```
(any(http.request.headers["accept"][*] contains "text/markdown") and not ends_with(http.request.uri.path, "/") and not ends_with(http.request.uri.path, ".md") and not ends_with(http.request.uri.path, ".txt") and not ends_with(http.request.uri.path, ".xml") and not ends_with(http.request.uri.path, ".html") and not ends_with(http.request.uri.path, ".htm") and not ends_with(http.request.uri.path, ".json") and not ends_with(http.request.uri.path, ".js") and not ends_with(http.request.uri.path, ".mjs") and not ends_with(http.request.uri.path, ".css") and not ends_with(http.request.uri.path, ".svg") and not ends_with(http.request.uri.path, ".png") and not ends_with(http.request.uri.path, ".jpeg") and not ends_with(http.request.uri.path, ".jpg") and not ends_with(http.request.uri.path, ".gif") and not ends_with(http.request.uri.path, ".webp") and not ends_with(http.request.uri.path, ".ico") and not ends_with(http.request.uri.path, ".woff2") and not ends_with(http.request.uri.path, ".woff") and not ends_with(http.request.uri.path, ".ttf") and not ends_with(http.request.uri.path, ".eot") and not ends_with(http.request.uri.path, ".map"))
```

- Path - Rewrite to... `Dynamic`: `concat(http.request.uri.path, ".md")`

#### EdgeOne Rules

Create a rule under **Site Acceleration - Rule Engine**.

IF

- HOST equals `hacknet.wiki`
- HTTP request header `Accept` matches the regular expression `text/markdown*`
- Vary support: `Enabled`
- Modify HTTP origin request header — Type: Set; Header name: `Accept`; Header value: `text/markdown`
