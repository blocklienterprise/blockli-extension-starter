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
- **Named screens** (tools 1.1): a component can have any number of its own
  screens, `screens: { name: Component }` or
  `screens: { name: { component, title?, headerShown? } }`. Open them with
  `openScreen` / `pushScreen` / `replaceScreen({ component, screen, params })`.
  `params` is plain JSON data (no functions or dates), at most 32 KB: pass ids
  and load the rest on the screen. Screens get `{ params, settings }`
  (`CustomComponentScreenProps`). Use them for multi-step flows: a 30-day
  challenge (overview → day → done), onboarding (use `replaceScreen` so back
  skips finished steps), quizzes, booking flows, story-style pages
  (`headerShown: false`). For one list and one item page of a post type, use a
  design's `viewAll` / `detail` instead.
- **Full-screen screens**: a named screen with `headerShown: false` opens over
  the whole app, with no app header and no tab bar.
  - The app draws nothing around it, so give it its own close or back button,
    and keep it clear of the notch and the bottom edge
    (`react-native-safe-area-context`).
  - Only named screens can be full screen; a design's `viewAll` / `detail`
    always keep the app header and tab bar.
  - Apps built before 13 December 2026 hide the header but still show the tab
    bar, until the app has a new build.
- **Launch sheet** (tools 1.1): `defineExtension({ launchSheet: { component,
  shouldShow } })` shows a bottom sheet when the member opens the app, on the
  home screen. The app asks `shouldShow({ storage, member, api, now })` once
  per app start (and again on a later day), so it must cap how often the sheet
  shows, e.g. by keeping the last day shown in `storage`. Errors and answers
  slower than 3 seconds count as no; `component`
  gets `{ close, navigation }`. Use it for a daily prompt, an announcement (once
  per id), an event-day reminder, a seasonal campaign or a milestone. Never for
  urgent messages (use push notifications) or anything shown on every open.

  ```ts
  launchSheet: {
    component: TodaySheet,
    async shouldShow({ storage, now }) {
      const today = now.toISOString().slice(0, 10);
      if ((await storage.get("campaign:lastShown")) === today) return false;
      await storage.set("campaign:lastShown", today);
      return true;
    },
  },
  ```

  A definition using `screens` or `launchSheet` sets `toolsVersion: "1.1"`.

## App tools (tools 1.1)

Use these instead of the app's own components, which aren't available:

- `useExtensionStorage()`: `get` / `set` / `remove` JSON values (up to 64 KB per
  key), kept per signed-in member. For "shown today", a dismissed tip, the last
  filter chosen, a draft. Not for anything the site should know or secrets.
- `useExtensionSheet()`: `open(content, { dismissible?, onClose? })` / `close()`
  in Blockli's bottom sheet. For share or gift sheets, quick actions, a filter
  picker, a confirm step.
- `<ExtensionVideo uri poster … />`: Blockli's video player, with `autoPlay`,
  `muted`, `loop`, `seekTo` and `onProgress` / `onPlay` / `onPause` / `onEnd`.
- `useExtensionToast().show(message, "success" | "error" | "info")`: "Saved",
  "Copied", "Couldn't save, try again".
- `useExtensionMember()`: `{ signedIn, id, displayName, avatarUrl }`. Greet by
  name, ask signed-out members to sign in before saving progress.

## App tools (tools 1.2)

- **Signed-out reads:** `useSiteQuery(path, { public: true })` or
  `useExtensionApi().apiFetch(path, { public: true })` reads a route your
  plugin serves to everyone, so a signed-out member still sees the content.
  Writes always need sign-in.
- **Sign in:** `useExtensionNavigation().openSignIn()` opens the app's sign-in
  screen. Put it behind a "Sign in" button on signed-out cards and screens.
- **Post with an image:** `useExtensionNavigation().createPost({ image: { uri,
  name?, mimeType? } })` opens the app's Create Post screen with the image
  attached; the member chooses their feed or a group and adds text. Capture a
  view with `react-native-view-shot` for `uri`. A signed-out member is sent to
  sign in.
- **Video without the centre button:** `<ExtensionVideo tapOverlay={false} />`
  hides the centred play/pause button, for story pages where taps move between
  pages.

Code using any of these sets `toolsVersion: "1.2"`.

## Icons (tools 1.4)

- `<ExtensionIcon name="hubline-type-paragraph-character-translate" />` draws one
  of Blockli's app icons, the same ones the app's tab bar, More menu and Quick
  Links use, so your screens match the rest of the app. Use it instead of
  drawing icons by hand.
- `name` is the icon's name as the app's icon picker shows it (the site's
  `list-icons` AI tool also lists them). `variant="filled"` for the filled
  style; `size` (default 24) and `color` (default: the theme's heading color).
- Outside the app, or with a name that isn't an icon name, it keeps an empty
  space of the same size.

Code using it sets `toolsVersion: "1.4"`. An app whose template has older tools
refuses it, so check the tools version `get_sdk_coding_guide` (topic
`extensions`) reports first; on older tools draw the icon with
`react-native-svg`.

## Your own APIs (tools 1.5)

For data from the customer's own server (not the WordPress site), such as a
workouts or bookings API:

- Declare each server once, in a `src/shared/services.ts` you add:
  `export const bookings = defineService({ baseUrl: "https://api.example.com/v1", auth: "none" })`.
  The address must be https. This is the only place an address may appear.
- Read with `useServiceQuery(service, path)` and write with
  `useServiceMutation(service, path, method)`; the path is relative to the base
  address (`"classes/today"`). Wrap each call in one small hook so components
  never repeat paths. Never use `fetch`.
- **Sign-in:** `auth: "member"` (the default) sends the member's sign-in from the
  app's own sign-in service (such as Clerk), not the WordPress one, and the
  service is only called while a member is signed in there. In an app where
  members sign in with WordPress, such a service is never called and its hooks
  report `unavailable` with reason `"not-signed-in"`. So:
  - public data: `auth: "none"`;
  - anything about the signed-in member: a route on the site through
    `useSiteQuery` / `useSiteMutation`, which the site's plugin checks (it can
    call the customer's server itself).
- Show loading, error and `unavailable` states. `unavailable` means nothing was
  sent: show a placeholder, don't hide the section. Reason `"invalid-address"`
  or `"invalid-path"` needs a fix in the code; `"not-signed-in"` needs a sign-in
  note (`useExtensionNavigation().openSignIn()` when the member is signed out).
- Never put a secret key in the extension: anything in an app can be read out
  of it.

Code using these sets `toolsVersion: "1.5"`. An app whose template has older
tools refuses it, so check the tools version `get_sdk_coding_guide` (topic
`extensions`) reports first; topic `services` has the full guide.

## Allowed imports

- **Blockli:** only the tools made for extensions, from the package root:
  - `@blocklienterprise/runtime`: `useCollection`, `useDetail`, `useSiteQuery`,
    `useSiteMutation`, `defineService`, `useServiceQuery`, `useServiceMutation`,
    `useExtensionApi`, `useExtensionTheme`,
    `useExtensionStyles`, `useExtensionNavigation`, `useExtensionStorage`,
    `useExtensionSheet`, `useExtensionToast`, `useExtensionMember`,
    `ExtensionVideo`, `ExtensionIcon`, `defineExtension`, and their types;
  - `@blocklienterprise/core`: `scaleExtensionFontSize`, the theme types, the
    navigation request types, `BLOCKLI_EXTENSION_API_VERSION`, `CptBlockData`
    and `CustomComponentBlockSettings`.

  Anything else from Blockli (`useBlockli`, deep imports, the app's own `@theme`,
  `@hooks/*`, `@components/*`, `@context/*`…) is refused at build time. Don't
  add `@react-native-async-storage/async-storage` either: use
  `useExtensionStorage`, which keeps each member's values apart.
- **Packages in every app:** `react`, `react-native`,
  `react-native-safe-area-context` and Blockli's standard native packages
  (`get_sdk_coding_guide` with topic `extensions` lists them), for example
  `react-native-reanimated`, `react-native-gesture-handler`, `react-native-svg`,
  `expo-image`, `expo-linear-gradient`, `expo-video`,
  `react-native-view-shot` + `expo-sharing` (shareable images), `expo-camera`.
  Import them with no setup; use them first.
- **Any other package:** add it to `dependencies` in this repository's
  `package.json` with a version range (`"date-fns": "^4.1.0"`); Studio installs
  it. Registry packages only (no git, web or local sources). Studio skips
  `react`, `react-native`, `expo`, `@blocklienterprise/*` and
  `@react-navigation/*` there: the app's own versions are always used (the
  entries already in the file are only for your editor's type checks).
  - A JavaScript-only package (`date-fns`, `zod`, `fuse.js`…) works in On-Air
    updates and live previews straight away.
  - A package with native code (`react-native-maps`, `expo-calendar`,
    `lottie-react-native`…) needs a
    **new app build** and a **new development build** before it works: tell the
    user. Put its config plugin settings (permission text) under
    `"blockli": { "plugins": [["expo-calendar", { "calendarPermission": "…" }]] }`
    in `package.json`.
  - Prefer a standard or JavaScript-only package when either does the job.
- **Inside the repo:** relative imports within `src` only.

When you use a newer tool, raise `toolsVersion` to the version that added it
(`inspect_sdk_symbol` says).

## Rules

- **Look:** style everything with `useExtensionStyles((theme) => …)` and the
  theme's colors and fonts, and size text with `scaleExtensionFontSize`. Never
  hardcode colors or font names.
- **Data:** Blockli content through `useCollection` / `useDetail`; the site's own
  REST routes through `useSiteQuery` / `useSiteMutation` or `useExtensionApi()`
  (paths only, e.g. `"myplugin/v1/items"`); the customer's own server through
  `useServiceQuery` / `useServiceMutation` with the service declared in
  `src/shared/services.ts`. Never use `fetch` or write site addresses into the code.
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
