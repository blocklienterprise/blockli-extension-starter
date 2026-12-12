// Sample post type design: posts as a row of picture cards.
//
// Drawn instead of Blockli's cards when a CPT Cards or CPT Directory block's
// Design is "sample-card". The design draws the whole block, heading and View
// all link included, and gets the block's settings as `block`.
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import {
  useCollection,
  useExtensionNavigation,
  useExtensionStyles,
  type ContentItem,
  type CustomRendererBlockProps,
} from "@blocklienterprise/runtime";
import { scaleExtensionFontSize } from "@blocklienterprise/core";
import { itemImage, itemTitle } from "../../shared/content";
import { ListState, useRefreshOnToken } from "../../shared/ui";

export function SampleCardBlock({ renderer, postType, block, refreshToken }: CustomRendererBlockProps) {
  const { items, loading, error, refresh } = useCollection(block.source, {
    perPage: typeof block.perPage === "number" ? block.perPage : 6,
    // Posts the site admin picked in the block, if any.
    includeIds: block.specificPosts,
  });
  const navigation = useExtensionNavigation();
  useRefreshOnToken(refreshToken, refresh);

  const styles = useExtensionStyles((t) => ({
    header: {
      flexDirection: "row" as const,
      alignItems: "center" as const,
      justifyContent: "space-between" as const,
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    title: { color: t.colors.heading, fontFamily: t.fonts.bold, fontSize: scaleExtensionFontSize(18, t) },
    viewAll: { color: t.colors.primary, fontFamily: t.fonts.medium, fontSize: scaleExtensionFontSize(14, t) },
    row: { paddingHorizontal: 16, gap: 12 },
    card: { width: 180, borderRadius: 12, overflow: "hidden" as const, backgroundColor: t.colors.surface },
    image: { width: 180, height: 120, backgroundColor: t.colors.border },
    cardTitle: {
      color: t.colors.heading,
      fontFamily: t.fonts.semiBold,
      fontSize: scaleExtensionFontSize(15, t),
      padding: 10,
    },
  }));

  const openItem = (item: ContentItem) => {
    if (item.id == null) return;
    // The design's own detail screen (SampleCardDetail). The app checks the
    // member can see the post first.
    navigation.openItem({ source: block.source, postType, renderer, itemId: item.id, item });
  };

  return (
    <View style={{ marginBottom: 20 }}>
      <View style={styles.header}>
        {block.title ? <Text style={styles.title}>{block.title}</Text> : <View />}
        {block.hideSeeAll ? null : (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.openViewAll({ source: block.source, postType, renderer, block })}
          >
            <Text style={styles.viewAll}>View all</Text>
          </Pressable>
        )}
      </View>
      <ListState loading={loading} error={error} empty={items.length === 0} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {items.map((item) => {
          const image = itemImage(item);
          return (
            <Pressable
              key={String(item.id)}
              accessibilityRole="button"
              onPress={() => openItem(item)}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
            >
              {image ? <Image source={{ uri: image }} style={styles.image} /> : <View style={styles.image} />}
              <Text style={styles.cardTitle} numberOfLines={2}>
                {itemTitle(item)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
