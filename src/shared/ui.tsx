// Building blocks shared by the samples. Everything is drawn with the app's own
// colors, fonts and text size (useExtensionStyles), so it follows the site's
// look and light/dark mode.
import { useEffect, useRef, type ReactNode } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { useExtensionStyles, useExtensionTheme, type ContentItem } from "@blocklienterprise/runtime";
import { scaleExtensionFontSize } from "@blocklienterprise/core";
import { itemDate, itemImage, itemSummary, itemTitle } from "./content";

/**
 * Calls `refresh` each time the member pulls to refresh the page. Blocks get a
 * `refreshToken` that goes up on every pull; screens don't need this.
 */
export function useRefreshOnToken(refreshToken: number, refresh: () => void): void {
  const first = useRef(true);
  const latest = useRef(refresh);
  latest.current = refresh;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    latest.current();
  }, [refreshToken]);
}

/** Loading, error and empty states in one place. Returns null when there are items to show. */
export function ListState({
  loading,
  error,
  empty,
  emptyText = "Nothing to show yet.",
}: {
  loading: boolean;
  error: string;
  empty: boolean;
  emptyText?: string;
}) {
  const theme = useExtensionTheme();
  const styles = useExtensionStyles((t) => ({
    box: { paddingVertical: 24, paddingHorizontal: 16, alignItems: "center" as const },
    text: { color: t.colors.muted, fontFamily: t.fonts.regular, fontSize: scaleExtensionFontSize(14, t), textAlign: "center" as const },
  }));
  if (loading && empty) {
    return (
      <View style={styles.box}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }
  if (error && empty) {
    return (
      <View style={styles.box}>
        <Text style={styles.text}>Couldn't load this right now. Pull down to try again.</Text>
      </View>
    );
  }
  if (empty) {
    return (
      <View style={styles.box}>
        <Text style={styles.text}>{emptyText}</Text>
      </View>
    );
  }
  return null;
}

/** One post as a row: picture, title, summary and date. */
export function PostRow({ item, onPress }: { item: ContentItem; onPress: () => void }) {
  const image = itemImage(item);
  const summary = itemSummary(item);
  const date = itemDate(item);
  const styles = useExtensionStyles((t) => ({
    row: {
      flexDirection: "row" as const,
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: t.colors.border,
      backgroundColor: t.colors.background,
    },
    image: { width: 64, height: 64, borderRadius: 8, backgroundColor: t.colors.surface },
    body: { flex: 1, gap: 4 },
    title: { color: t.colors.heading, fontFamily: t.fonts.semiBold, fontSize: scaleExtensionFontSize(16, t) },
    summary: { color: t.colors.text, fontFamily: t.fonts.regular, fontSize: scaleExtensionFontSize(14, t) },
    date: { color: t.colors.meta, fontFamily: t.fonts.regular, fontSize: scaleExtensionFontSize(12, t) },
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      {image ? <Image source={{ uri: image }} style={styles.image} /> : null}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {itemTitle(item)}
        </Text>
        {summary ? (
          <Text style={styles.summary} numberOfLines={2}>
            {summary}
          </Text>
        ) : null}
        {date ? <Text style={styles.date}>{date}</Text> : null}
      </View>
    </Pressable>
  );
}

/** A full post: picture, title, date and text. Used by both detail screens. */
export function PostArticle({
  item,
  body,
  footer,
}: {
  item: ContentItem;
  body: string;
  footer?: ReactNode;
}) {
  const image = itemImage(item);
  const date = itemDate(item);
  const styles = useExtensionStyles((t) => ({
    image: { width: "100%" as const, aspectRatio: 16 / 9, backgroundColor: t.colors.surface },
    content: { padding: 16, gap: 8 },
    title: { color: t.colors.heading, fontFamily: t.fonts.bold, fontSize: scaleExtensionFontSize(24, t) },
    date: { color: t.colors.meta, fontFamily: t.fonts.regular, fontSize: scaleExtensionFontSize(13, t) },
    body: {
      color: t.colors.text,
      fontFamily: t.fonts.regular,
      fontSize: scaleExtensionFontSize(16, t),
      lineHeight: scaleExtensionFontSize(24, t),
      marginTop: 8,
    },
  }));
  return (
    <View>
      {image ? <Image source={{ uri: image }} style={styles.image} resizeMode="cover" /> : null}
      <View style={styles.content}>
        <Text style={styles.title}>{itemTitle(item)}</Text>
        {date ? <Text style={styles.date}>{date}</Text> : null}
        {body ? <Text style={styles.body}>{body}</Text> : null}
        {footer}
      </View>
    </View>
  );
}
