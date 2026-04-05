import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  useGetDreamStats,
  useListWeeklyReports,
  useGenerateWeeklyReport,
} from "@workspace/api-client-react";

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        statStyles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={[statStyles.iconWrap, { backgroundColor: color + "22" }]}>
        <Feather name={icon} size={20} color={color} />
      </View>
      <Text style={[statStyles.value, { color: colors.foreground }]}>{value}</Text>
      <Text style={[statStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
    minWidth: 90,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    letterSpacing: 0.3,
  },
});

function TagBar({
  tag,
  count,
  maxCount,
  color,
}: {
  tag: string;
  count: number;
  maxCount: number;
  color: string;
}) {
  const colors = useColors();
  const pct = maxCount > 0 ? count / maxCount : 0;
  return (
    <View style={barStyles.row}>
      <Text style={[barStyles.tag, { color: colors.foreground }]}>{tag}</Text>
      <View style={[barStyles.track, { backgroundColor: colors.muted }]}>
        <View
          style={[
            barStyles.fill,
            { flex: pct, backgroundColor: color },
          ]}
        />
        <View style={{ flex: 1 - pct }} />
      </View>
      <Text style={[barStyles.count, { color: colors.mutedForeground }]}>{count}</Text>
    </View>
  );
}

const barStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tag: {
    width: 90,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textTransform: "capitalize",
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    flexDirection: "row",
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
  count: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    width: 20,
    textAlign: "right",
  },
});

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const topInset = isWeb ? 67 : insets.top;
  const bottomInset = isWeb ? 84 + 34 : insets.bottom + 100;

  const { data: stats, isLoading } = useGetDreamStats();
  const { data: reports, refetch: refetchReports } = useListWeeklyReports();
  const generateReport = useGenerateWeeklyReport();
  const [generating, setGenerating] = useState(false);

  async function handleGenerate() {
    setGenerating(true);
    try {
      await generateReport.mutateAsync();
      refetchReports();
    } catch {}
    setGenerating(false);
  }

  const maxEmotion = Math.max(...(stats?.topEmotions?.map((e) => e.count) ?? [1]));
  const maxSymbol = Math.max(...(stats?.topSymbols?.map((s) => s.count) ?? [1]));
  const maxArchetype = Math.max(...(stats?.topArchetypes?.map((a) => a.count) ?? [1]));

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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Insights</Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          Your subconscious patterns
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottomInset }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.statsRow}>
            <StatCard
              label="Dreams"
              value={stats?.totalDreams ?? 0}
              icon="moon"
              color={colors.primary}
            />
            <StatCard
              label="Analyzed"
              value={stats?.analyzedDreams ?? 0}
              icon="cpu"
              color="#60A5FA"
            />
            <StatCard
              label="Lucid"
              value={stats?.lucidDreams ?? 0}
              icon="eye"
              color="#F59E0B"
            />
            <StatCard
              label="Streak"
              value={`${stats?.streakDays ?? 0}d`}
              icon="zap"
              color="#22C55E"
            />
          </View>

          {(stats?.topEmotions?.length ?? 0) > 0 && (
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
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Top Emotions
              </Text>
              <View style={styles.bars}>
                {stats!.topEmotions.slice(0, 5).map((e) => (
                  <TagBar
                    key={e.tag}
                    tag={e.tag}
                    count={e.count}
                    maxCount={maxEmotion}
                    color={colors.primary}
                  />
                ))}
              </View>
            </View>
          )}

          {(stats?.topSymbols?.length ?? 0) > 0 && (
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
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Dream Symbols
              </Text>
              <View style={styles.bars}>
                {stats!.topSymbols.slice(0, 5).map((s) => (
                  <TagBar
                    key={s.tag}
                    tag={s.tag}
                    count={s.count}
                    maxCount={maxSymbol}
                    color="#F59E0B"
                  />
                ))}
              </View>
            </View>
          )}

          {(stats?.topArchetypes?.length ?? 0) > 0 && (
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
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Archetypes
              </Text>
              <View style={styles.bars}>
                {stats!.topArchetypes.slice(0, 5).map((a) => (
                  <TagBar
                    key={a.tag}
                    tag={a.tag}
                    count={a.count}
                    maxCount={maxArchetype}
                    color="#60A5FA"
                  />
                ))}
              </View>
            </View>
          )}

          <View style={styles.reportSection}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Weekly Reports
            </Text>
            <Pressable
              onPress={handleGenerate}
              disabled={generating}
              style={({ pressed }) => [
                styles.generateBtn,
                {
                  backgroundColor: generating ? colors.muted : colors.primary,
                  borderRadius: colors.radius,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              {generating ? (
                <View style={styles.btnRow}>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.btnText}>Generating...</Text>
                </View>
              ) : (
                <View style={styles.btnRow}>
                  <Feather name="zap" size={16} color="#fff" />
                  <Text style={styles.btnText}>Generate This Week's Report</Text>
                </View>
              )}
            </Pressable>

            {reports && reports.length > 0 ? (
              reports.map((r) => (
                <View
                  key={r.id}
                  style={[
                    styles.reportCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <View style={styles.reportHeader}>
                    <Text style={[styles.reportWeek, { color: colors.foreground }]}>
                      {new Date(r.weekStart).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      —{" "}
                      {new Date(r.weekEnd).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </Text>
                    <View
                      style={[
                        styles.dreamCountBadge,
                        { backgroundColor: colors.primary + "25" },
                      ]}
                    >
                      <Text style={[styles.dreamCountText, { color: colors.primary }]}>
                        {r.dreamCount} dreams
                      </Text>
                    </View>
                  </View>
                  {r.dominantEmotion && (
                    <Text style={[styles.reportMeta, { color: colors.mutedForeground }]}>
                      Dominant: {r.dominantEmotion}
                    </Text>
                  )}
                  {r.summary && (
                    <Text
                      style={[styles.reportSummary, { color: colors.foreground }]}
                      numberOfLines={3}
                    >
                      {r.summary}
                    </Text>
                  )}
                  {r.insights && r.insights.length > 0 && (
                    <View style={styles.insights}>
                      {r.insights.slice(0, 2).map((insight, i) => (
                        <View key={i} style={styles.insightRow}>
                          <View
                            style={[styles.insightDot, { backgroundColor: colors.accent }]}
                          />
                          <Text
                            style={[styles.insightText, { color: colors.mutedForeground }]}
                            numberOfLines={2}
                          >
                            {insight}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))
            ) : (
              <View style={[styles.emptyReport, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Feather name="file-text" size={32} color={colors.border} />
                <Text style={[styles.emptyReportText, { color: colors.mutedForeground }]}>
                  No reports yet. Log at least 2 dreams to generate your first weekly mind report.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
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
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 16,
    gap: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  section: {
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  bars: {
    gap: 10,
  },
  reportSection: {
    gap: 12,
  },
  generateBtn: {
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
  reportCard: {
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  reportHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reportWeek: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  dreamCountBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  dreamCountText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  reportMeta: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "capitalize",
  },
  reportSummary: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  insights: {
    gap: 6,
    marginTop: 4,
  },
  insightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  insightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  emptyReport: {
    padding: 24,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  emptyReportText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
