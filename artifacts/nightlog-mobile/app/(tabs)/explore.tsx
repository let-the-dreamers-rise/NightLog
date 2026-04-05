import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useListRepository, type ListRepositoryQueryResult } from "@workspace/api-client-react";

type PublicDreamItem = NonNullable<ListRepositoryQueryResult>["dreams"][number];

const EMOTION_COLORS: Record<string, string> = {
  joy: "#22C55E",
  fear: "#EF4444",
  sadness: "#818CF8",
  anger: "#F97316",
  surprise: "#F59E0B",
  anticipation: "#60A5FA",
  trust: "#10B981",
  disgust: "#A855F7",
};

function PublicDreamCard({ dream }: { dream: PublicDreamItem }) {
  const colors = useColors();
  const emotionColor =
    dream.emotions?.[0] ? EMOTION_COLORS[dream.emotions[0]] ?? colors.primary : colors.primary;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      {dream.imageUrl && (
        <Image
          source={{ uri: dream.imageUrl }}
          style={[styles.dreamImage, { borderRadius: colors.radius - 2 }]}
          resizeMode="cover"
        />
      )}
      <View style={styles.cardBody}>
        <View style={styles.cardMeta}>
          {dream.lucid && (
            <View
              style={[styles.badge, { backgroundColor: colors.primary + "25" }]}
            >
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                Lucid
              </Text>
            </View>
          )}
          {dream.emotions?.[0] && (
            <View
              style={[styles.badge, { backgroundColor: emotionColor + "25" }]}
            >
              <Text style={[styles.badgeText, { color: emotionColor }]}>
                {dream.emotions[0]}
              </Text>
            </View>
          )}
          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
            {new Date(dream.dreamedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </Text>
        </View>
        <Text
          style={[styles.dreamTitle, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {dream.title}
        </Text>
        {dream.interpretation && (
          <Text
            style={[styles.interpretation, { color: colors.mutedForeground }]}
            numberOfLines={3}
          >
            {dream.interpretation}
          </Text>
        )}
        {dream.symbols && dream.symbols.length > 0 && (
          <View style={styles.tags}>
            {dream.symbols.slice(0, 4).map((s: string) => (
              <View
                key={s}
                style={[
                  styles.tag,
                  {
                    backgroundColor: colors.secondary,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                  {s}
                </Text>
              </View>
            ))}
          </View>
        )}
        {dream.authorName && (
          <View style={styles.authorRow}>
            <Feather name="user" size={12} color={colors.mutedForeground} />
            <Text style={[styles.authorText, { color: colors.mutedForeground }]}>
              {dream.authorName}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topInset = isWeb ? 67 : insets.top;
  const [search, setSearch] = useState("");
  const [page] = useState(1);

  const { data, isLoading, refetch, isRefetching } = useListRepository({
    page,
    limit: 20,
    search: search || undefined,
  });

  const dreams = data?.dreams ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topInset + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Explore
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          Community dream repository
        </Text>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search public dreams..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : dreams.length === 0 ? (
        <View style={styles.emptyState}>
          <Feather name="globe" size={48} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            {search ? "No dreams found" : "No public dreams yet"}
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            {search
              ? "Try different keywords"
              : "Share a dream to start the community repository"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={dreams}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            {
              paddingBottom: isWeb ? 84 + 34 : insets.bottom + 100,
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => <PublicDreamCard dream={item} />}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!dreams.length}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 0,
  },
  dreamImage: {
    width: "100%",
    height: 160,
  },
  cardBody: {
    padding: 14,
    gap: 8,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
  dateText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginLeft: "auto",
  },
  dreamTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  interpretation: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  authorText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
