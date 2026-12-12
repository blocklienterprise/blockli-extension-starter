// Your Blockli app extension.
//
// Blockli Studio adds this `src` folder to your app every time it builds the app,
// publishes an On-Air update or runs a live preview. The default export below
// lists everything the extension adds:
//
// - components: custom components that go on app pages with the Custom Component
//   block. Each one can also have its own View all screen and detail screen.
// - renderers: designs for your post types, picked in a CPT Cards or CPT Directory
//   block's Design setting. Each one can replace the cards, the View all screen
//   and the detail screen. Leave a screen out to keep Blockli's.
//
// The names ("latest-posts", "sample-card") must match the names on your site's
// custom component list, so the block editor can offer them.
import { defineExtension } from "@blocklienterprise/runtime";
import { LatestPostsBlock } from "./components/latest-posts/LatestPostsBlock";
import { LatestPostsScreen } from "./components/latest-posts/LatestPostsScreen";
import { LatestPostDetail } from "./components/latest-posts/LatestPostDetail";
import { SampleCardBlock } from "./designs/sample-card/SampleCardBlock";
import { SampleCardViewAll } from "./designs/sample-card/SampleCardViewAll";
import { SampleCardDetail } from "./designs/sample-card/SampleCardDetail";

export default defineExtension({
  apiVersion: 1,
  // The lowest version of the Blockli tools this code needs.
  toolsVersion: "1.0",
  components: {
    "latest-posts": {
      label: "Latest posts (sample)",
      block: LatestPostsBlock,
      viewAll: LatestPostsScreen,
      detail: LatestPostDetail,
    },
  },
  renderers: {
    "sample-card": {
      label: "Sample card",
      // Change this to the post types this design draws, e.g. ["exercise"].
      // They must be post types your site lists under CPT Sources.
      postTypes: ["your-post-type"],
      block: SampleCardBlock,
      viewAll: SampleCardViewAll,
      detail: SampleCardDetail,
    },
  },
});
