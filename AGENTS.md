# Instructions for AI coding agents

This repository is a **Blockli app extension**: custom components and post type
designs that Blockli Studio adds to a customer's Blockli app at build time. It
is not an app. Studio copies only the `src` folder into the app's extension
slot; everything else here stays behind.

## Use the Blockli Studio MCP tools first

The Blockli Studio MCP server (it may appear as `blockli-studio` or `Blockli
Studio`) is the source of truth for the Blockli SDK. Do not guess hook names,
item fields or signatures from memory.

- **Before using any Blockli hook, helper or type:** call `inspect_sdk_symbol`
  with its name for the exact arguments and result fields.
- **For a post type's fields** (what `useCollection` / `useDetail` return for a
  content source): `list_sources`, then `get_source_schema`.
- If the tools are not available, stop and tell the user to connect them: in
  Blockli Studio, open the app's Development page, generate a token under
  "Connect Your Coding Agent", and add the Connection URL as an MCP server. Never
  write the Connection URL or token into a file in this repository.

## How the extension is put together

- `src/index.ts` default-exports `defineExtension({ apiVersion: 1, toolsVersion,
  components, renderers })` from `@blocklienterprise/runtime`. Keep it as the
  only start file.
- **`components`**: custom components, by name. Each has a `label`, a `block`
  (drawn where a Custom Component block sits; the app draws its heading and View
  all link) and optionally `viewAll` and `detail` screens.
- **`renderers`**: post type designs, by name. Each has a `label`, `postTypes`
  and at least one of `block` (draws the whole block, heading and View all link
  included), `viewAll`, `detail`. A screen left out keeps Blockli's.
- Screen props are typed: `CustomComponentBlockProps`,
  `CustomComponentViewAllProps`, `CustomComponentDetailProps`,
  `CustomRendererBlockProps`, `CustomRendererViewAllProps`,
  `CustomRendererDetailProps`.
- Blocks get `refreshToken`, which goes up when the member pulls to refresh the
  page: fetch again when it changes (`useRefreshOnToken` in `src/shared/ui.tsx`).
- Open screens with `useExtensionNavigation()`: `openViewAll({ component })` /
  `openItem({ component, itemId })` for a component's own screens,
  `openViewAll({ source, postType, renderer, block })` /
  `openItem({ source, postType, renderer, itemId, item })` for posts. The app
  checks access before opening a post.

## Allowed imports

- **Blockli:** only the tools made for extensions, from the package root:
  - `@blocklienterprise/runtime`: `useCollection`, `useDetail`, `useSiteQuery`,
    `useSiteMutation`, `useExtensionApi`, `useExtensionTheme`,
    `useExtensionStyles`, `useExtensionNavigation`, `defineExtension`, and their
    types;
  - `@blocklienterprise/core`: `scaleExtensionFontSize`, the theme types, the
    navigation request types, `BLOCKLI_EXTENSION_API_VERSION`, `CptBlockData`
    and `CustomComponentBlockSettings`.

  Anything else from Blockli (`useBlockli`, deep imports, the app's own `@theme`,
  `@hooks/*`, `@components/*`…) is refused at build time.
- **Other packages:** only `react` and `react-native`. Studio doesn't install
  packages for the extension, so anything else is missing in the app.
- **Inside the repo:** relative imports within `src` only.

When you use a newer tool, raise `toolsVersion` to the version that added it
(`inspect_sdk_symbol` says).

## Rules

- **Look:** style everything with `useExtensionStyles((theme) => …)` and the
  theme's colors and fonts, and size text with `scaleExtensionFontSize`. Never
  hardcode colors or font names.
- **Data:** Blockli content through `useCollection` / `useDetail`; the site's own
  REST routes through `useSiteQuery` / `useSiteMutation` or `useExtensionApi()`
  (paths only, e.g. `"myplugin/v1/items"`). Never call the site with `fetch` or
  write site addresses into the code.
- **States:** every list and screen handles loading, error and empty.
- **Names:** 2–40 lowercase letters, digits and single hyphens, unique across
  components and designs.
- **Site list:** every name in `src/index.ts` must also be on the site's custom
  component list. After adding, renaming or removing one, update the site with
  the Blockli app tools (`save-custom-component` / `remove-custom-component`):
  same name and label, `kind` "component" or "renderer", its `post_types`, and
  `view_all` / `detail` set to whether it has those screens.
- **No secrets:** never add `.env` files, keys or tokens.
- **Files:** plain files only (no links), at most 2000 files and 50 MB in `src`.

## Seeing a change in the app

Use a Live Preview from Studio's Development page. It runs Blockli's app with
this repository's `src` on the preview's branch, and applies each pushed commit
within about 10 seconds. With Local sync on, unpushed changes under `src/` show
straight away; files outside `src/` are never synced. Check the preview logs
with the Blockli Studio tools (`get_preview_logs`) after each change.

When the user is done, tell them to create a test build in Studio to try it as a
real app. A new development build is only needed when Studio says the installed
one is out of date.
