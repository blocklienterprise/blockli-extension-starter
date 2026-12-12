// Sample custom component: the site's three latest blog posts.
//
// Drawn where a Custom Component block set to "latest-posts" sits on an app page.
// The app draws the block's heading and its View all link (which opens
// LatestPostsScreen), so this only draws the posts.
import { View } from "react-native";
import { useCollection, useExtensionNavigation, type CustomComponentBlockProps } from "@blocklienterprise/runtime";
import { ListState, PostRow, useRefreshOnToken } from "../../shared/ui";

export function LatestPostsBlock({ settings, refreshToken }: CustomComponentBlockProps) {
  const { items, loading, error, refresh } = useCollection("posts", { perPage: 3 });
  const navigation = useExtensionNavigation();
  useRefreshOnToken(refreshToken, refresh);

  return (
    <View>
      <ListState loading={loading} error={error} empty={items.length === 0} emptyText="No posts yet." />
      {items.map((item) => (
        <PostRow
          key={String(item.id)}
          item={item}
          onPress={() => {
            if (item.id == null) return;
            // Opens this component's own detail screen (LatestPostDetail).
            navigation.openItem({ component: settings.component, itemId: item.id });
          }}
        />
      ))}
    </View>
  );
}
