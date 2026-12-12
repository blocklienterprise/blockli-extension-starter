// Sample detail screen for the "sample-card" design: one post of the post type.
// The app only opens it after checking the member can see the post.
import { Pressable, RefreshControl, ScrollView, Text } from "react-native";
import {
  useDetail,
  useExtensionNavigation,
  useExtensionStyles,
  useExtensionTheme,
  type CustomRendererDetailProps,
} from "@blocklienterprise/runtime";
import { scaleExtensionFontSize } from "@blocklienterprise/core";
import { itemBody, itemLink } from "../../shared/content";
import { ListState, PostArticle } from "../../shared/ui";

export function SampleCardDetail({ source, itemId }: CustomRendererDetailProps) {
  // `source` is the content source the post comes from (from CPT Sources).
  const { item, loading, error, refreshing, refresh } = useDetail(source, { id: itemId });
  const navigation = useExtensionNavigation();
  const theme = useExtensionTheme();
  const styles = useExtensionStyles((t) => ({
    screen: { flex: 1, backgroundColor: t.colors.background },
    button: {
      marginTop: 16,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: "center" as const,
      backgroundColor: t.colors.primaryButtonBackground,
    },
    buttonText: {
      color: t.colors.primaryButtonText,
      fontFamily: t.fonts.semiBold,
      fontSize: scaleExtensionFontSize(15, t),
    },
  }));
  const link = itemLink(item);

  return (
    <ScrollView
      style={styles.screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} />}
    >
      {item ? (
        <PostArticle
          item={item}
          body={itemBody(item)}
          footer={
            link ? (
              <Pressable accessibilityRole="link" style={styles.button} onPress={() => navigation.openLink(link)}>
                <Text style={styles.buttonText}>Open on the website</Text>
              </Pressable>
            ) : null
          }
        />
      ) : (
        <ListState loading={loading} error={error} empty emptyText="This post isn't available." />
      )}
    </ScrollView>
  );
}
