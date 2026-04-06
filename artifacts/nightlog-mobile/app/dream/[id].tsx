import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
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
} from "@workspace/api-client-react";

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

export default function DreamDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isWeb = Platform.OS === "web";
  const bottomInset = isWeb ? 34 : insets.bottom + 20;

  const { data: dream, isLoading, refetch } = useGetDream(id!);
  const analyzeDream = useAnalyzeDream();
  const shareDream = useShareDream();
  const [analyzing, setAnalyzing] = useState(false);

  async function handleAnalyze() {
    if (!dream) return;
    setAnalyzing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await analyzeDream.mutateAsync({ id: dream.id });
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
        id: dream.id,
        data: { isPublic: !dream.isPublic, isAnonymous: true },
      });
      refetch();
      if (updated.shareToken && Platform.OS !== "web") {
        Share.share({
          message: `Check out my dream on NightLog! "${dream.title}"`,
          url: `https://nightlog.app/dreams/${updated.shareToken}`,
        });
      }
      Haptics.selectionAsync();
    } catch {}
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
        <Text style={[styles.errorText, { color: colors.mutedForeground }]}>Dream not found</Text>
      </View>
    );
  }

  const moodColor = dream.mood ? MOOD_COLORS[dream.mood] ?? colors.primary : colors.primary;
  const moodEmoji = dream.mood ? MOOD_EMOJI[dream.mood] ?? "🌙" : "🌙";
  const analysisComplete = dream.analysisStatus === "complete";
  const analysisPending = dream.analysisStatus === "pending" || dream.analysisStatus === "processing";

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: bottomInset }}
      showsVerticalScrollIndicator={false}
    >
      {/* Back button */}
      <View style={[styles.backRow, { paddingTop: isWeb ? 70 : insets.top + 10 }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card + "CC", borderColor: colors.border }]}
        >
          <Feather name="arrow-left" size={16} color={colors.foreground} />
        </Pressable>
        <View style={styles.backActions}>
          <Pressable
            onPress={handleShare}
            style={[
              styles.backBtn,
              {
                backgroundColor: dream.isPublic ? colors.primary + "CC" : colors.card + "CC",
                borderColor: dream.isPublic ? colors.primary : colors.border,
              },
            ]}
          >
            <Feather
              name="share-2"
              size={16}
              color={dream.isPublic ? "#fff" : colors.mutedForeground}
            />
          </Pressable>
        </View>
      </View>

      {/* Hero image or placeholder */}
      {dream.imageUrl ? (
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: dream.imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroGradient} />
        </View>
      ) : (
        <View style={[styles.heroPlaceholder, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={[styles.placeholderIconWrap, { borderColor: colors.border }]}>
            <Feather name="moon" size={40} color={colors.primary} style={{ opacity: 0.5 }} />
          </View>
          <Text style={[styles.placeholderText, { color: colors.mutedForeground }]}>
            {analysisPending || analyzing ? "Generating dream artwork..." : "No artwork yet"}
          </Text>
        </View>
      )}

      <View style={styles.body}>
        {/* Title + meta */}
        <View style={styles.titleSection}>
          <Text style={[styles.title, { color: colors.foreground }]}>{dream.title}</Text>
          <View style={styles.metaRow}>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>
              {new Date(dream.dreamedAt).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
          <View style={styles.pillRow}>
            {dream.mood && (
              <View style={[styles.pill, { backgroundColor: moodColor + "22", borderColor: moodColor + "40" }]}>
                <Text style={styles.pillEmoji}>{moodEmoji}</Text>
                <Text style={[styles.pillText, { color: moodColor }]}>
                  {dream.mood.charAt(0).toUpperCase() + dream.mood.slice(1)}
                </Text>
              </View>
            )}
            {dream.lucid && (
              <View style={[styles.pill, { backgroundColor: colors.primary + "22", borderColor: colors.primary + "40" }]}>
                <Feather name="eye" size={10} color={colors.primary} />
                <Text style={[styles.pillText, { color: colors.primary }]}>Lucid</Text>
              </View>
            )}
            {analysisComplete && (
              <View style={[styles.pill, { backgroundColor: "#22C55E22", borderColor: "#22C55E40" }]}>
                <View style={[styles.dot, { backgroundColor: "#22C55E" }]} />
                <Text style={[styles.pillText, { color: "#22C55E" }]}>AI Analyzed</Text>
              </View>
            )}
          </View>
        </View>

        {/* Dream content */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>DREAM JOURNAL</Text>
          <Text style={[styles.cardText, { color: colors.foreground }]}>{dream.content}</Text>
        </View>

        {/* Analyze button */}
        {!analysisComplete && (
          <Pressable
            onPress={handleAnalyze}
            disabled={analyzing || analysisPending}
            style={({ pressed }) => [
              styles.analyzeBtn,
              {
                backgroundColor: analyzing || analysisPending ? colors.muted : colors.primary,
                borderRadius: colors.radius,
                opacity: pressed ? 0.85 : 1,
                shadowColor: colors.primary,
                shadowOpacity: analyzing || analysisPending ? 0 : 0.4,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 4 },
                elevation: 8,
              },
            ]}
          >
            {analyzing || analysisPending ? (
              <View style={styles.btnRow}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.btnText}>Analyzing with Claude AI...</Text>
              </View>
            ) : (
              <View style={styles.btnRow}>
                <Feather name="zap" size={16} color="#fff" />
                <Text style={styles.btnText}>Analyze with AI</Text>
              </View>
            )}
          </Pressable>
        )}

        {/* Analysis results */}
        {analysisComplete && (
          <View style={styles.analysisSection}>
            {dream.interpretation && (
              <View
                style={[
                  styles.interpretationCard,
                  {
                    backgroundColor: colors.primary + "0D",
                    borderColor: colors.primary + "30",
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <View style={[styles.accentBar, { backgroundColor: colors.primary }]} />
                <View style={styles.interpretationBody}>
                  <Text style={[styles.cardLabel, { color: colors.primary }]}>JUNGIAN INTERPRETATION</Text>
                  <Text style={[styles.interpretationText, { color: colors.foreground }]}>
                    {dream.interpretation}
                  </Text>
                </View>
              </View>
            )}

            {/* Tag groups */}
            {dream.emotions && dream.emotions.length > 0 && (
              <View style={styles.tagGroup}>
                <Text style={[styles.tagGroupLabel, { color: colors.mutedForeground }]}>EMOTIONS</Text>
                <View style={styles.tags}>
                  {dream.emotions.map((e) => (
                    <View
                      key={e}
                      style={[styles.tag, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "35" }]}
                    >
                      <Text style={[styles.tagText, { color: colors.primary }]}>{e}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {dream.symbols && dream.symbols.length > 0 && (
              <View style={styles.tagGroup}>
                <Text style={[styles.tagGroupLabel, { color: colors.mutedForeground }]}>SYMBOLS</Text>
                <View style={styles.tags}>
                  {dream.symbols.map((s) => (
                    <View
                      key={s}
                      style={[styles.tag, { backgroundColor: colors.accent + "18", borderColor: colors.accent + "35" }]}
                    >
                      <Text style={[styles.tagText, { color: colors.accent }]}>{s}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {dream.archetypes && dream.archetypes.length > 0 && (
              <View style={styles.tagGroup}>
                <Text style={[styles.tagGroupLabel, { color: colors.mutedForeground }]}>ARCHETYPES</Text>
                <View style={styles.tags}>
                  {dream.archetypes.map((a) => (
                    <View
                      key={a}
                      style={[styles.tag, { backgroundColor: "#60A5FA18", borderColor: "#60A5FA35" }]}
                    >
                      <Text style={[styles.tagText, { color: "#60A5FA" }]}>{a}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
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
  backRow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backActions: {
    flexDirection: "row",
    gap: 8,
  },
  heroWrap: {
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: 320,
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: "transparent",
  },
  heroPlaceholder: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderBottomWidth: 1,
  },
  placeholderIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  body: {
    padding: 20,
    gap: 16,
  },
  titleSection: {
    gap: 6,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  date: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  pillEmoji: {
    fontSize: 11,
  },
  pillText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  cardLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
  },
  cardText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  analyzeBtn: {
    paddingVertical: 16,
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
  analysisSection: {
    gap: 14,
  },
  interpretationCard: {
    borderWidth: 1,
    flexDirection: "row",
    overflow: "hidden",
  },
  accentBar: {
    width: 4,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  interpretationBody: {
    flex: 1,
    padding: 16,
    gap: 8,
  },
  interpretationText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
    fontStyle: "italic",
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
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "capitalize",
  },
});
