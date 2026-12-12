// Sample View all screen for the "sample-card" design: every post of the post
// type as a list. Opened from the design's View all link; the app draws the
// screen's header and back button.
import { FlatList, RefreshControl } from "react-native";
import {
  useCollection,
  useExtensionNavigation,
  useExtensionStyles,
  useExtensionTheme,
  type CustomRendererViewAllProps,
} from "@blocklienterprise/runtime";
import { ListState, PostRow } from "../../shared/ui";

export function SampleCardViewAll({ renderer, postType, source, block }: CustomRendererViewAllProps) {
  const { items, loading, loadingMore, error, refreshing, hasMore, refresh, loadMore } = useCollection(source, {
    perPage: 10,
    // Keep the block's picked posts, when it has some.
    includeIds: block?.specificPosts,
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
            if (item.id != null) navigation.openItem({ source, postType, renderer, itemId: item.id, item });
          }}
        />
      )}
      ListEmptyComponent={<ListState loading={loading} error={error} empty />}
      ListFooterComponent={loadingMore ? <ListState loading error="" empty /> : undefined}
      onEndReached={() => {
        if (hasMore && !loadingMore) loadMore();
      }}
      onEndReachedThreshold={0.5}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} />}
    />
  );
}
