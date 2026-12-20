# Blockli extension starter

Start here to add your own code to your Blockli app: **custom components** for
your app pages, and **designs for your post types** that replace Blockli's cards,
View all screens and detail screens.

You keep this code in your own repository. Each time Blockli Studio builds your
app, publishes an On-Air update or starts a live preview, it adds the `src`
folder of your repository to the app. The rest of the app stays Blockli's, so template updates keep reaching
you.

## What's inside

| Name | Kind | What it shows |
| --- | --- | --- |
| `latest-posts` | Custom component | The site's three latest blog posts, with its own View all screen (every post) and detail screen (one post). |
| `sample-card` | Post type design | Posts as picture cards, with its own View all and detail screens. |

```
src/
  index.ts                         lists everything the extension adds
  components/latest-posts/         the custom component and its two screens
  designs/sample-card/             the post type design and its two screens
  shared/                          helpers both samples use
```

Copy a sample to start your own, then remove the samples you don't need.

## Get started

1. **Make your own copy.** On GitHub, click **Use this template** and create a
   **private** repository in your account or organization.
2. **Create an access token** so Studio can read the repository: a fine-grained
   GitHub token for that repository only, with **Contents: Read-only**.
3. **Connect it in Studio.** Open your app, go to **Settings > Repository**, and in
   the **Extension repo** card enter the repository address, the branch (usually
   `main`) and the token.
4. **Add your names to the site.** The block editor only offers components and
   designs that are on your site's custom component list. Ask your coding agent
   to add them with the Blockli app tools (`save-custom-component`), one entry per
   name in `src/index.ts`, with the same name, label, kind, post types and
   screens.
5. **Place them on app pages.** Add a **Custom Component** block and pick
   "Latest posts (sample)", or set a **CPT Cards** or **CPT Directory** block's
   **Design** to "Sample card".
6. **Install a development build.** Create a development build in Studio
   (Development page) and install it on your phone. You only need a new one
   when Studio says so.
7. **Preview.** On the Development page, start a **Live Preview** and open it
   in the development build. It runs your extension's branch: each push shows
   up within about 10 seconds.
8. **Test build.** When you're done, create a test build. Its progress shows
   a line like "Added your extension from … : 9 files".

To try the `sample-card` design, first change `postTypes` in `src/index.ts` to a
post type your site lists under CPT Sources.

## Rules Studio checks

- **Only `src` is added to the app**, plus the packages your `package.json`
  lists under `dependencies`. Tests, settings and everything else stay out.
- **The start file is `src/index.ts`** (or `src/index.tsx`). Its default export
  is `defineExtension({ ... })`.
- **Use only the Blockli tools made for extensions**, imported from
  `@blocklienterprise/runtime` and `@blocklienterprise/core`. They keep working
  when the app's template is updated. The app's own code isn't available to you.
- **Packages.** Every app already has `react`, `react-native`, the Blockli
  packages and a standard set of native packages (animations, gestures, SVG,
  images, gradients, video, sharing, camera and more), so you can import
  them with no setup. For anything else, add it to `dependencies` in your
  `package.json` with a version range, e.g. `"date-fns": "^4.1.0"`, and Studio
  installs it:
  - packages from the npm registry only (no git, web or local sources);
  - `react`, `react-native`, `expo` and the Blockli packages in that file are
    only for your editor: the app's own versions are always used;
  - a JavaScript-only package works in On-Air updates and live previews straight
    away;
  - a package with native code needs a new app build, and a new development
    build for live previews, before it works. Studio tells you when. Its config
    plugin settings (such as permission text) go under
    `"blockli": { "plugins": [...] }` in your `package.json`;
  - at most 40 packages.
- **Plain files only**: no links, at most 2000 files and 50 MB.
- **Names** are 2 to 40 lowercase letters, digits and single hyphens, and are
  shared by components and designs.

If a rule isn't met, the build stops with a message saying what to fix, and the
build's credits are refunded.

## Working on your code

- **Use a coding agent with the Blockli Studio tools.** In Studio, open your app's
  Development page, generate a token under "Connect Your Coding Agent" and add the
  Connection URL to your agent. `AGENTS.md` tells the agent how to work in this
  repository.
- **See your changes on a phone.** Start a Live Preview on Studio's Development
  page. It runs your extension's branch on top of Blockli's app, and picks up
  each push within about 10 seconds. To see changes before you push, turn on
  **Local sync** there and run the command it shows in this repository: changes
  to files in `src` show up straight away (other files are left out).
- **When you're done,** create a test build to try it as a real app, then
  release it.
- **Installing locally.** The Blockli SDK packages are private, so `npm install`
  on your own machine can't download them, and `npm run typecheck` needs them.
  Studio checks your code when it builds.

## Features that also need the site

Some features need more than app code: a post type, saved settings, or tools
your site's AI assistant can use. Put that part in a small WordPress plugin for
your site, next to this repository. Its AI tools and the step-by-step guides
(playbooks) the assistant follows with them are registered with
`blockli_register_ai_tool()` and `blockli_register_ai_playbook()`: see
[Add your own tools to the AI App Builder](https://docs.blockli.app/ai/custom-tools).
Give the tools and playbooks a short prefix of your own, like `acme-`.

## Keep secrets out

Never put keys, passwords or tokens in this repository. Your code reaches your
own site with the member's sign-in through the Blockli tools; secret keys for
other services belong on your server.
