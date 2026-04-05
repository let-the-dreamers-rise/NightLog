import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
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

const MOOD_ICONS: Record<string, string> = {
  happy: "sun",
  peaceful: "cloud",
  anxious: "wind",
  sad: "cloud-drizzle",
  terrified: "alert-triangle",
  neutral: "minus",
};

function DreamCard({ dream, onPress }: { dream: GetDreamQueryResult; onPress: () => void }) {
  const colors = useColors();
  const moodColor = dream.mood ? MOOD_COLORS[dream.mood] ?? colors.primary : colors.primary;
  const moodIcon = (dream.mood ? MOOD_ICONS[dream.mood] ?? "moon" : "moon") as keyof typeof Feather.glyphMap;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      testID="dream-card"
    >
      <View style={styles.cardHeader}>
        <View style={[styles.moodBadge, { backgroundColor: moodColor + "25" }]}>
          <Feather name={moodIcon} size={14} color={moodColor} />
        </View>
        <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
          {new Date(dream.dreamedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </Text>
        {dream.lucid && (
          <View style={[styles.lucidBadge, { backgroundColor: colors.primary + "25" }]}>
            <Text style={[styles.lucidText, { color: colors.primary }]}>Lucid</Text>
          </View>
        )}
      </View>
      <Text style={[styles.dreamTitle, { color: colors.foreground }]} numberOfLines={1}>
        {dream.title}
      </Text>
      <Text style={[styles.dreamContent, { color: colors.mutedForeground }]} numberOfLines={2}>
        {dream.content}
      </Text>
      {dream.symbols && dream.symbols.length > 0 && (
        <View style={styles.tags}>
          {dream.symbols.slice(0, 3).map((s: string) => (
            <View
              key={s}
              style={[styles.tag, { backgroundColor: colors.secondary, borderColor: colors.border }]}
            >
              <Text style={[styles.tagText, { color: colors.mutedForeground }]}>{s}</Text>
            </View>
          ))}
          {dream.symbols.length > 3 && (
            <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
              +{dream.symbols.length - 3}
            </Text>
          )}
        </View>
      )}
      {dream.analysisStatus === "complete" && dream.imageUrl && (
        <View style={[styles.analyzedDot, { backgroundColor: colors.primary }]} />
      )}
    </Pressable>
  );
}

export default function DreamsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch, isRefetching } = useListDreams({
    page,
    limit: 12,
    search: search || undefined,
  });

  const dreams = data?.dreams ?? [];
  const isWeb = Platform.OS === "web";
  const topInset = isWeb ? 67 : insets.top;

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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>NightLog</Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          Your dream journal
        </Text>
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
            onChangeText={(t) => {
              setSearch(t);
              setPage(1);
            }}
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
          <Feather name="moon" size={48} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            {search ? "No dreams found" : "No dreams yet"}
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            {search
              ? "Try a different search"
              : "Tap Record to log your first dream"}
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
          scrollEnabled={dreams.length > 0}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 0,
    position: "relative",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  moodBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  dateText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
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
    marginBottom: 4,
  },
  dreamContent: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    marginBottom: 10,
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
  analyzedDot: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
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
