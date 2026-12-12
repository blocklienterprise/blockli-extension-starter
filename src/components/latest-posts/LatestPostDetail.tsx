// Sample detail screen for the "latest-posts" component: one blog post.
// Opened with navigation.openItem({ component: "latest-posts", itemId }).
import { RefreshControl, ScrollView } from "react-native";
import {
  useDetail,
  useExtensionStyles,
  useExtensionTheme,
  type CustomComponentDetailProps,
} from "@blocklienterprise/runtime";
import { itemBody } from "../../shared/content";
import { ListState, PostArticle } from "../../shared/ui";

export function LatestPostDetail({ itemId }: CustomComponentDetailProps) {
  const { item, loading, error, refreshing, refresh } = useDetail("post", { id: itemId });
  const theme = useExtensionTheme();
  const styles = useExtensionStyles((t) => ({ screen: { flex: 1, backgroundColor: t.colors.background } }));

  return (
    <ScrollView
      style={styles.screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} />}
    >
      {item ? (
        <PostArticle item={item} body={itemBody(item)} />
      ) : (
        <ListState loading={loading} error={error} empty emptyText="This post isn't available." />
      )}
    </ScrollView>
  );
}
