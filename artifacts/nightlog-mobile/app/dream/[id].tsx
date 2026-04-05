import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  useGetDream,
  useAnalyzeDream,
  useShareDream,
  useDeleteDream,
} from "@workspace/api-client-react";

const MOOD_COLORS: Record<string, string> = {
  happy: "#22C55E",
  peaceful: "#60A5FA",
  anxious: "#F59E0B",
  sad: "#818CF8",
  terrified: "#EF4444",
  neutral: "#6B7280",
};

export default function DreamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isWeb = Platform.OS === "web";
  const bottomInset = isWeb ? 34 : insets.bottom + 20;

  const { data: dream, isLoading, refetch } = useGetDream({ path: { id: id! } });
  const analyzeDream = useAnalyzeDream();
  const shareDream = useShareDream();
  const deleteDream = useDeleteDream();

  const [analyzing, setAnalyzing] = useState(false);

  async function handleAnalyze() {
    if (!dream) return;
    setAnalyzing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await analyzeDream.mutateAsync({ path: { id: dream.id } });
      refetch();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setAnalyzing(false);
  }

  async function handleShare() {
    if (!dream) return;
    try {
      const updated = await shareDream.mutateAsync({
        path: { id: dream.id },
        body: { isPublic: !dream.isPublic, isAnonymous: true },
      });
      refetch();
      if (updated.shareToken) {
        if (Platform.OS !== "web") {
          Share.share({
            message: `Check out my dream on NightLog! "${dream.title}"`,
            url: `https://nightlog.app/dreams/${updated.shareToken}`,
          });
        }
      }
      Haptics.selectionAsync();
    } catch {}
  }

  async function handleDelete() {
    if (!dream) return;
    if (Platform.OS === "web") {
      await deleteDream.mutateAsync({ path: { id: dream.id } });
      router.back();
      return;
    }
    Alert.alert(
      "Delete Dream",
      "This dream will be permanently deleted. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDream.mutateAsync({ path: { id: dream.id } });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            } catch {}
          },
        },
      ]
    );
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!dream) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
          Dream not found
        </Text>
      </View>
    );
  }

  const moodColor = dream.mood ? MOOD_COLORS[dream.mood] ?? colors.primary : colors.primary;
  const analysisComplete = dream.analysisStatus === "complete";
  const analysisPending =
    dream.analysisStatus === "pending" || dream.analysisStatus === "processing";

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
      showsVerticalScrollIndicator={false}
    >
      {dream.imageUrl ? (
        <Image
          source={{ uri: dream.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.heroPlaceholder,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Feather name="moon" size={48} color={colors.border} />
          <Text style={[styles.heroPlaceholderText, { color: colors.mutedForeground }]}>
            {analysisPending || analyzing ? "Generating artwork..." : "No artwork yet"}
          </Text>
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>{dream.title}</Text>
          <View style={styles.actions}>
            <Pressable
              onPress={handleShare}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: dream.isPublic
                    ? colors.primary + "25"
                    : colors.card,
                  borderColor: dream.isPublic ? colors.primary : colors.border,
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <Feather
                name={dream.isPublic ? "share-2" : "share"}
                size={16}
                color={dream.isPublic ? colors.primary : colors.mutedForeground}
              />
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <Feather name="trash-2" size={16} color={colors.destructive} />
            </Pressable>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {new Date(dream.dreamedAt).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </Text>
          {dream.mood && (
            <View
              style={[styles.moodPill, { backgroundColor: moodColor + "25" }]}
            >
              <Text style={[styles.moodText, { color: moodColor }]}>
                {dream.mood}
              </Text>
            </View>
          )}
          {dream.lucid && (
            <View
              style={[styles.lucidPill, { backgroundColor: colors.primary + "25" }]}
            >
              <Text style={[styles.lucidText, { color: colors.primary }]}>Lucid</Text>
            </View>
          )}
        </View>

        <View
          style={[
            styles.section,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            DREAM JOURNAL
          </Text>
          <Text style={[styles.content_, { color: colors.foreground }]}>
            {dream.content}
          </Text>
        </View>

        {!analysisComplete && (
          <Pressable
            onPress={handleAnalyze}
            disabled={analyzing || analysisPending}
            style={({ pressed }) => [
              styles.analyzeBtn,
              {
                backgroundColor:
                  analyzing || analysisPending ? colors.muted : colors.primary,
                borderRadius: colors.radius,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            {analyzing || analysisPending ? (
              <View style={styles.btnRow}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.btnText}>Analyzing dream...</Text>
              </View>
            ) : (
              <View style={styles.btnRow}>
                <Feather name="zap" size={16} color="#fff" />
                <Text style={styles.btnText}>Analyze with AI</Text>
              </View>
            )}
          </Pressable>
        )}

        {analysisComplete && (
          <>
            {dream.interpretation && (
              <View
                style={[
                  styles.section,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.primary + "40",
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Text style={[styles.sectionLabel, { color: colors.primary }]}>
                  AI INTERPRETATION
                </Text>
                <Text style={[styles.content_, { color: colors.foreground }]}>
                  {dream.interpretation}
                </Text>
              </View>
            )}

            {dream.emotions && dream.emotions.length > 0 && (
              <View style={styles.tagGroup}>
                <Text style={[styles.tagGroupLabel, { color: colors.mutedForeground }]}>
                  EMOTIONS
                </Text>
                <View style={styles.tags}>
                  {dream.emotions.map((e) => (
                    <View
                      key={e}
                      style={[
                        styles.tag,
                        { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" },
                      ]}
                    >
                      <Text style={[styles.tagText, { color: colors.primary }]}>{e}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {dream.symbols && dream.symbols.length > 0 && (
              <View style={styles.tagGroup}>
                <Text style={[styles.tagGroupLabel, { color: colors.mutedForeground }]}>
                  SYMBOLS
                </Text>
                <View style={styles.tags}>
                  {dream.symbols.map((s) => (
                    <View
                      key={s}
                      style={[
                        styles.tag,
                        { backgroundColor: colors.accent + "20", borderColor: colors.accent + "40" },
                      ]}
                    >
                      <Text style={[styles.tagText, { color: colors.accent }]}>{s}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {dream.archetypes && dream.archetypes.length > 0 && (
              <View style={styles.tagGroup}>
                <Text style={[styles.tagGroupLabel, { color: colors.mutedForeground }]}>
                  ARCHETYPES
                </Text>
                <View style={styles.tags}>
                  {dream.archetypes.map((a) => (
                    <View
                      key={a}
                      style={[
                        styles.tag,
                        { backgroundColor: "#60A5FA20", borderColor: "#60A5FA40" },
                      ]}
                    >
                      <Text style={[styles.tagText, { color: "#60A5FA" }]}>{a}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  heroImage: {
    width: "100%",
    height: 280,
  },
  heroPlaceholder: {
    width: "100%",
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderBottomWidth: 1,
  },
  heroPlaceholderText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  body: {
    padding: 20,
    gap: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 28,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 2,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  date: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  moodPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  moodText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
  lucidPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  lucidText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
  },
  content_: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  analyzeBtn: {
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  btnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  tagGroup: {
    gap: 8,
  },
  tagGroupLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "capitalize",
  },
});
