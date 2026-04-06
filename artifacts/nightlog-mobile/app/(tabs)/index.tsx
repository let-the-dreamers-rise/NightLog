import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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
import { useListDreams, type GetDreamQueryResult } from "@workspace/api-client-react";

const MOOD_COLORS: Record<string, string> = {
  happy: "#22C55E",
  peaceful: "#60A5FA",
  anxious: "#F59E0B",
  sad: "#818CF8",
  terrified: "#EF4444",
  neutral: "#6B7280",
};

const MOOD_EMOJI: Record<string, string> = {
  happy: "☀️",
  peaceful: "🌙",
  anxious: "🌀",
  sad: "🌧️",
  terrified: "⚡",
  neutral: "○",
};

function DreamCard({ dream, onPress }: { dream: GetDreamQueryResult; onPress: () => void }) {
  const colors = useColors();
  const moodColor = dream.mood ? MOOD_COLORS[dream.mood] ?? colors.primary : colors.primary;
  const moodEmoji = dream.mood ? MOOD_EMOJI[dream.mood] ?? "🌙" : "🌙";
  const hasImage = !!dream.imageUrl;
  const analysisComplete = dream.analysisStatus === "complete";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: analysisComplete ? colors.primary + "30" : colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
      testID="dream-card"
    >
      {hasImage && (
        <View style={styles.imageWrap}>
          <Image
            source={{ uri: dream.imageUrl! }}
            style={styles.cardImage}
            resizeMode="cover"
          />
          <View style={styles.imageGradient} />
          {dream.lucid && (
            <View style={[styles.lucidOverlay, { backgroundColor: colors.primary + "DD" }]}>
              <Text style={styles.lucidOverlayText}>Lucid</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <View style={[styles.moodPill, { backgroundColor: moodColor + "22", borderColor: moodColor + "40" }]}>
            <Text style={styles.moodEmoji}>{moodEmoji}</Text>
            {dream.mood && (
              <Text style={[styles.moodText, { color: moodColor }]}>
                {dream.mood.charAt(0).toUpperCase() + dream.mood.slice(1)}
              </Text>
            )}
          </View>
          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
            {new Date(dream.dreamedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </Text>
          {!hasImage && dream.lucid && (
            <View style={[styles.lucidBadge, { backgroundColor: colors.primary + "25" }]}>
              <Text style={[styles.lucidText, { color: colors.primary }]}>Lucid</Text>
            </View>
          )}
        </View>

        <Text style={[styles.dreamTitle, { color: colors.foreground }]} numberOfLines={1}>
          {dream.title}
        </Text>

        {!hasImage && (
          <Text style={[styles.dreamContent, { color: colors.mutedForeground }]} numberOfLines={2}>
            {dream.content}
          </Text>
        )}

        {dream.symbols && dream.symbols.length > 0 && (
          <View style={styles.tags}>
            {dream.symbols.slice(0, 3).map((s: string) => (
              <View
                key={s}
                style={[styles.tag, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}
              >
                <Text style={[styles.tagText, { color: colors.primary }]}>{s}</Text>
              </View>
            ))}
            {dream.symbols.length > 3 && (
              <Text style={[styles.tagMore, { color: colors.mutedForeground }]}>
                +{dream.symbols.length - 3}
              </Text>
            )}
          </View>
        )}

        {analysisComplete && (
          <View style={styles.analyzedRow}>
            <View style={[styles.analyzedDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.analyzedText, { color: colors.primary }]}>AI analyzed</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function DreamsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page] = useState(1);
  const isWeb = Platform.OS === "web";
  const topInset = isWeb ? 67 : insets.top;

  const { data, isLoading, refetch, isRefetching } = useListDreams({
    page,
    limit: 12,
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
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>NightLog</Text>
            <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
              {dreams.length > 0
                ? `${dreams.length} dream${dreams.length !== 1 ? "s" : ""} recorded`
                : "Your dream journal"}
            </Text>
          </View>
          <View style={[styles.moonIcon, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
            <Feather name="moon" size={20} color={colors.primary} />
          </View>
        </View>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search dreams..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={(t) => setSearch(t)}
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
          <View style={[styles.emptyIconWrap, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "25" }]}>
            <Feather name="moon" size={40} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            {search ? "No dreams found" : "Your first dream awaits"}
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            {search
              ? `No dreams match "${search}"`
              : "Tap Record to begin your subconscious journey"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={dreams}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: isWeb ? 84 + 34 : insets.bottom + 100 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <DreamCard
              dream={item}
              onPress={() => router.push({ pathname: "/dream/[id]", params: { id: item.id } })}
            />
          )}
          showsVerticalScrollIndicator={false}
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
    gap: 12,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  moonIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 0,
  },
  imageWrap: {
    height: 160,
    position: "relative",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  imageGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: "transparent",
  },
  lucidOverlay: {
    position: "absolute",
    top: 10,
    right: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  lucidOverlayText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  cardBody: {
    padding: 14,
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  moodPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
  },
  moodEmoji: {
    fontSize: 11,
  },
  moodText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  dateText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginLeft: "auto",
  },
  lucidBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  lucidText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  dreamTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  dreamContent: {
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
    textTransform: "capitalize",
  },
  tagMore: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    alignSelf: "center",
  },
  analyzedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  analyzedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  analyzedText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
