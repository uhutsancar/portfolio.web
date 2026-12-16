<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/signature-dark.svg" />
  <img src=".github/images/signature-light.svg" width="84" alt="" />
</picture>

# uhutsancar.com

**My portfolio: the products I have built, how they work and what I learned on the way.**<br/>
Turkish and English, server-rendered with Nuxt, with every text kept in this repository.

![Nuxt](https://img.shields.io/badge/Nuxt-4.5-00DC82?style=flat-square&logo=nuxt&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Nuxt Content](https://img.shields.io/badge/Nuxt_Content-3.15-00DC82?style=flat-square&logo=nuxt&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-GLSL-990000?style=flat-square&logo=webgl&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-hosting-000000?style=flat-square&logo=vercel&logoColor=white)

**[Visit the site](https://uhutsancar.com/en)** ·
[A quick tour](#a-quick-tour) ·
[Architecture](#architecture) ·
[How it works](#how-it-works) ·
[Getting started](#getting-started) ·
[Editing content](#editing-content)

<br/>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset=".github/images/opening-still.webp" />
  <img src=".github/images/opening.webp" width="100%" alt="The opening of the home page. Coloured ink spreads over a black screen, the camera pulls back to show that the screen belongs to a laptop, the ink collapses and the signature lights up" />
</picture>

<sub>The home page opening. The visitor's scroll drives it, forwards and back.</sub>

</div>

## A quick tour

<table>
<tr>
<td width="50%"><img src=".github/images/project.webp" alt="The Supbort.io project page, with the agent inbox on a monitor and the chat bubble on a laptop" /></td>
<td width="50%"><img src=".github/images/phones.webp" alt="Three screens of the Ryde app on phones: onboarding, a live trip on a map of Bursa, and the account page" /></td>
</tr>
<tr>
<td align="center"><sub>Every project opens on the devices it was made for</sub></td>
<td align="center"><sub>Ryde's app screens, rebuilt as components</sub></td>
</tr>
<tr>
<td width="50%"><img src=".github/images/diagram.webp" alt="The architecture diagram on the Ryde project page: apps, gateway, services, PostgreSQL, Redis, Stripe and Kafka" /></td>
<td width="50%"><img src=".github/images/article.webp" alt="A blog post titled From Kafka to the chart: live prices in Seanscope" /></td>
</tr>
<tr>
<td align="center"><sub>Architecture diagrams, drawn from the project's data file</sub></td>
<td align="center"><sub>Engineering posts, each tied to a real repository</sub></td>
</tr>
</table>

| Page | What you find there |
|---|---|
| [Home](https://uhutsancar.com/en) | The opening, selected work, answers to common questions and a short contact form |
| [Discover](https://uhutsancar.com/en/discover) | How an idea becomes a product, told by scrolling |
| [Solutions](https://uhutsancar.com/en/solutions) | Web, mobile, backend, system design and DevOps, each with the projects that use it |
| [Projects](https://uhutsancar.com/en/projects) | 17 projects. The main ones have their own page with screens, decisions and, for the larger systems, a diagram |
| [Blog](https://uhutsancar.com/en/blog) | Seven posts in both languages, with an [RSS feed](https://uhutsancar.com/en/rss.xml) for each |
| [About](https://uhutsancar.com/en/about) · [Contact](https://uhutsancar.com/en/contact) | Background, experience and the full contact form |

### The projects it presents

| Project | What it is | Source |
|---|---|---|
| [**Seanscope**](https://uhutsancar.com/en/projects/seanscope) | A market terminal for BIST and US stocks, with live charts and paper orders | [Code](https://github.com/uhutsancar/seanscope) |
| [**Velora**](https://uhutsancar.com/en/projects/velora) | Microservice e-commerce with a storefront, a back office and an asynchronous checkout | [Code](https://github.com/uhutsancar/Velora) |
| [**Supbort.io**](https://uhutsancar.com/en/projects/supbort) | Live chat for websites: visitors write from a bubble, agents answer from one inbox | [Code](https://github.com/uhutsancar/support.io) |
| [**MotionMeet**](https://uhutsancar.com/en/projects/motionmeet) | A social network for people who train, with workout logs, stories and messaging | [Code](https://github.com/uhutsancar/motionmeet.app_monorepo) |
| [**Ryde**](https://uhutsancar.com/en/projects/ryde) | Two ride-hailing apps on an event-driven backend, with live GPS and Stripe payments | [Code](https://github.com/uhutsancar/uber-clone.mobile) |

### On a phone

<table>
<tr>
<td width="33%"><img src=".github/images/mobile-projects.webp" alt="The projects page on a phone" /></td>
<td width="33%"><img src=".github/images/mobile-project.webp" alt="The Ryde project page on a phone" /></td>
<td width="33%"><img src=".github/images/mobile-article.webp" alt="A blog post on a phone" /></td>
</tr>
</table>

## Architecture

<p align="center"><img src=".github/images/architecture.svg" width="100%" alt="A visitor reaches the Nuxt server through Vercel's edge cache. The server reads content from SQLite and sends contact mail through Resend. Content edits become commits on GitHub, which Vercel builds and deploys" /></p>

There is no separate backend and no database to run. Texts live in this repository as YAML and Markdown, the build compiles them into SQLite, and the Nuxt server reads them from there. Finished pages stay in Vercel's edge cache for an hour, so most visits never reach the server.

| Layer | Technology |
|---|---|
| Application | Nuxt 4, Vue 3, TypeScript |
| Styling | Tailwind CSS 4 with design tokens in [`main.css`](app/assets/css/main.css), and Nuxt UI for icons and the app shell |
| Content | Nuxt Content 3 on SQLite, with schemas in [`content.config.ts`](content.config.ts) |
| Editor | Nuxt Studio, built into the site at `/admin` |
| Languages | `@nuxtjs/i18n`, Turkish by default and English under `/en` |
| Images | `@nuxt/image`, served as AVIF or WebP in the size the screen needs |
| E-mail | Resend |
| Hosting | Vercel, with incremental regeneration and Web Analytics |

## How it works

### The opening follows the scroll

Nothing plays by itself. The scroll position is mapped onto one timeline: ink spreads behind the headline, the camera pulls back until the black screen turns out to be a laptop's display, then the ink collapses and the signature lights up. Scrolling back plays it in reverse.

The ink is [a single fragment shader](app/utils/ink.ts) on a WebGL canvas, with no 3D library and no textures. The canvas exists only while ink is visible. Visitors who prefer reduced motion, or who browse without JavaScript, get the finished frame straight away.

### The site asks about language and never redirects

<p align="center"><img src=".github/images/language.svg" width="100%" alt="The language is taken from the first source that knows it: the visitor's own choice, an earlier result, the country, the browser position, or the device settings. The bar appears only when that language differs from the page" /></p>

Every page has one address in Turkish and one in English. When the visitor's language seems to differ from the page, a small bar offers the other one, written in the language it offers. Either answer is remembered for a year.

<p align="center"><img src=".github/images/language-bar.webp" width="100%" alt="A Turkish page opened from Germany. A bar at the bottom asks, in English, whether to continue in English" /></p>

The country comes from a header that Vercel adds to the request. If it is missing, the browser's position is compared with [a rough outline of Türkiye](app/utils/turkey.ts) on the device itself, so coordinates are never sent anywhere. Search engines are not asked, and `hreflang` links tell them which pages belong together.

### The screens are markup

The Seanscope, Velora, MotionMeet and Ryde screens you see inside laptops and phones are Vue components in [`components/screens`](app/components/screens). They scale with the device around them, stay sharp at any size and change language with the page. Supbort.io is shown with captures of the running product.

The architecture diagrams work the same way. A project's YAML file lists the boxes and the connections, and [`Diagram.vue`](app/components/project/Diagram.vue) lays them out, measures them and draws the wires. On a phone the columns stack.

### Content is read on the server

Nuxt Content can query its database in the browser, but that means downloading a WebAssembly build of SQLite along with the data. Here the pages read from [small JSON endpoints](server/api/content) instead, and the browser receives only the text it shows.

### The contact form

Fields are checked in the browser for quick feedback and again on [the server](server/api/contact.post.ts). A hidden field catches bots, which get a normal success reply and learn nothing from it. Messages go out through Resend with the visitor's address as reply-to, and the site keeps no copy.

<details>
<summary><b>Speed</b></summary>
<br/>

- Component styles are written into the HTML, and theme CSS is generated only for the Nuxt UI components in use.
- Icon names are collected from the code and the content files at build time and bundled, so no icon is requested from an outside service.
- Sections below the first screen use `content-visibility`, so the browser skips their layout and paint until they come near.
- Scroll effects share one listener and one animation frame, and skip elements that are off screen.

</details>

<details>
<summary><b>Accessibility</b></summary>
<br/>

- A skip link, visible focus outlines and semantic landmarks on every page.
- `prefers-reduced-motion` is respected across the site, including the opening and the scroll effects.
- Scroll reveals use CSS view timelines. Where a browser lacks them, the content is simply visible.

</details>

<details>
<summary><b>Search engines</b></summary>
<br/>

- [`/sitemap.xml`](server/routes/sitemap.xml.ts) lists every main page, featured project and post with its counterpart in the other language.
- Structured data describes the person, the projects, the posts and the breadcrumb trail.
- Turkish posts are at [`/rss.xml`](https://uhutsancar.com/rss.xml) and English posts at [`/en/rss.xml`](https://uhutsancar.com/en/rss.xml).

</details>

## Getting started

You need Node.js 22.19+, 24.11+ or 26+, and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/uhutsancar/portfolio.web.git
cd portfolio.web
pnpm install
pnpm dev
```

Open `http://localhost:3000`, or `http://localhost:3000/en` for English. The whole site runs without any account or key. Add the variables below to send mail from the contact form or to use the editor.

| Command | What it does |
|---|---|
| `pnpm dev` | Development server with hot reload |
| `pnpm build` | Production build |
| `pnpm preview` | Serves the production build locally |
| `pnpm lint` · `pnpm lint:fix` | ESLint with `@antfu/eslint-config` |

### Environment variables

Copy [`.env.example`](.env.example) to `.env`. Git ignores it, so set the same values on the host as well.

| Variable | Needed for | Value |
|---|---|---|
| `NUXT_RESEND_API_KEY` | Contact form | A key from [resend.com/api-keys](https://resend.com/api-keys) |
| `NUXT_RESEND_FROM` | Contact form | Sender, for example `Portfolio <hello@example.com>` |
| `NUXT_RESEND_TO` | Contact form | The inbox that receives messages |
| `STUDIO_GITHUB_CLIENT_ID` | Studio in production | From a GitHub OAuth app |
| `STUDIO_GITHUB_CLIENT_SECRET` | Studio in production | From the same app |
| `NUXT_STUDIO_DEV` | Studio in development | `true` to load the editor with `pnpm dev` |

The form needs all three Resend values. Until you verify a domain in Resend, the sender has to be `onboarding@resend.dev` and the inbox has to be your Resend account's address.

### Production build

```bash
pnpm build
pnpm preview
```

Vercel runs the same build on every push to `main`. The contact form, the country lookup and Studio run on the Nuxt server, so host the site on a platform that supports server rendering.

## Editing content

Text changes don't need code. Edit the files in [`content/`](content), or use Nuxt Studio, which turns the same schemas into forms.

| To change | Edit |
|---|---|
| The text of a page | `content/tr/*.yml` and `content/en/*.yml` |
| A project | `content/projects/<slug>.yml`, with both languages in one file |
| A blog post | `content/blog/tr/*.md` and `content/blog/en/*.md` |
| Menus, buttons and form messages | `i18n/locales/tr.json` and `en.json` |

<details>
<summary><b>Adding a blog post</b></summary>
<br/>

Create one Markdown file per language. The file name becomes the address, and `pair` links the two versions:

```yaml
---
title: "From Kafka to the chart: live prices in Seanscope"
description: How Seanscope carries a price feed from Kafka to SignalR to a chart.
date: 2026-11-28
minRead: 8
cover: realtime      # widget, idempotency, realtime, events, documents, chat or outbox
tags:
  - SignalR
  - Kafka
pair: live-prices    # the same value in both languages
project: seanscope   # optional, links the post to a project page
---
```

The blog page, the project page, the sitemap and the RSS feed pick it up on the next build.

</details>

<details>
<summary><b>Using Nuxt Studio</b></summary>
<br/>

**On your machine**, set `NUXT_STUDIO_DEV=true` and run `pnpm dev`. An editor button appears on the site, and edits are written straight to the files in `content/` and `public/`. It is off by default because it slows the start.

**On the live site**, the editor is at `/admin` and publishes by committing to the repository:

1. Create a GitHub OAuth app in [developer settings](https://github.com/settings/developers).
2. Set its callback URL to `https://your-domain.com/__nuxt_studio/auth/github`.
3. Add `STUDIO_GITHUB_CLIENT_ID` and `STUDIO_GITHUB_CLIENT_SECRET` on the host and deploy again.

</details>

## Project structure

```text
app/
  pages/            one file per route
  components/
    home/ discover/ solutions/ projects/ project/ blog/ about/
    screens/        product screens shown inside the devices
  composables/      content, language, forms, scroll progress
  utils/            ink shader, technologies, photo credits
  assets/css/       design tokens and article typography
content/
  tr/  en/          page texts
  projects/         one file per project, both languages
  blog/tr/  blog/en/
i18n/locales/       interface texts
server/
  api/              content, contact and country endpoints
  routes/           sitemap and RSS
content.config.ts   content schemas and Studio forms
nuxt.config.ts      modules, caching and redirects
```

## Credits

Photographs that are not mine are listed with their authors and licences on the [credits page](https://uhutsancar.com/en/credits) and in [`credits.ts`](app/utils/credits.ts). The map in Ryde's trip screen uses data from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

<div align="center">
<br/>
<sub>Built by <a href="https://github.com/uhutsancar">Uhut Sancar</a> in Bursa, Türkiye · <a href="https://uhutsancar.com/en">uhutsancar.com</a> · <a href="https://www.linkedin.com/in/uhut-sancar">LinkedIn</a></sub>
</div>
