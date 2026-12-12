// Sample View all screen for the "latest-posts" component: every blog post,
// loading more as the member scrolls. Opened from the block's View all link; the
// app draws the screen's header and back button.
import { FlatList, RefreshControl } from "react-native";
import {
  useCollection,
  useExtensionNavigation,
  useExtensionStyles,
  useExtensionTheme,
  type CustomComponentViewAllProps,
} from "@blocklienterprise/runtime";
import { ListState, PostRow } from "../../shared/ui";

export function LatestPostsScreen({ component }: CustomComponentViewAllProps) {
  const { items, loading, loadingMore, error, refreshing, hasMore, refresh, loadMore } = useCollection("posts", {
    perPage: 10,
  });
  const navigation = useExtensionNavigation();
  const theme = useExtensionTheme();
  const styles = useExtensionStyles((t) => ({ list: { flex: 1, backgroundColor: t.colors.background } }));

  return (
    <FlatList
      style={styles.list}
      data={items}
      keyExtractor={(item, index) => String(item.id ?? index)}
      renderItem={({ item }) => (
        <PostRow
          item={item}
          onPress={() => {
            if (item.id != null) navigation.openItem({ component, itemId: item.id });
          }}
        />
      )}
      ListEmptyComponent={<ListState loading={loading} error={error} empty emptyText="No posts yet." />}
      ListFooterComponent={loadingMore ? <ListState loading error="" empty /> : undefined}
      onEndReached={() => {
        if (hasMore && !loadingMore) loadMore();
      }}
      onEndReachedThreshold={0.5}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} />}
    />
  );
}
