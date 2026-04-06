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
  sublabel,
}: {
  label: string;
  value: string | number;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  sublabel?: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        statStyles.card,
        {
          backgroundColor: colors.card,
          borderColor: color + "30",
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={[statStyles.iconWrap, { backgroundColor: color + "18" }]}>
        <Feather name={icon} size={18} color={color} />
      </View>
      <Text style={[statStyles.value, { color: colors.foreground }]}>{value}</Text>
      <Text style={[statStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
      {sublabel && (
        <Text style={[statStyles.sublabel, { color: color }]}>{sublabel}</Text>
      )}
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
    minWidth: 80,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  value: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  sublabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
});

function TagBar({
  tag,
  count,
  maxCount,
  color,
  rank,
}: {
  tag: string;
  count: number;
  maxCount: number;
  color: string;
  rank: number;
}) {
  const colors = useColors();
  const pct = maxCount > 0 ? count / maxCount : 0;
  return (
    <View style={barStyles.row}>
      <Text style={[barStyles.rank, { color: colors.mutedForeground }]}>
        {rank < 10 ? `0${rank}` : rank}
      </Text>
      <Text style={[barStyles.tag, { color: colors.foreground }]}>{tag}</Text>
      <View style={[barStyles.track, { backgroundColor: colors.border }]}>
        <View
          style={[barStyles.fill, { width: `${Math.round(pct * 100)}%`, backgroundColor: color }]}
        />
      </View>
      <View style={[barStyles.countBadge, { backgroundColor: color + "18" }]}>
        <Text style={[barStyles.count, { color }]}>{count}</Text>
      </View>
    </View>
  );
}

const barStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rank: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    width: 18,
    letterSpacing: 0.3,
  },
  tag: {
    width: 88,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textTransform: "capitalize",
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: 6,
    borderRadius: 3,
  },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
    minWidth: 28,
    alignItems: "center",
  },
  count: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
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
          {/* Stats grid */}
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

          {/* Top emotions */}
          {(stats?.topEmotions?.length ?? 0) > 0 && (
            <View
              style={[
                styles.section,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.primary + "25",
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIconWrap, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="heart" size={14} color={colors.primary} />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Emotions</Text>
              </View>
              <View style={styles.bars}>
                {stats!.topEmotions.slice(0, 5).map((e, i) => (
                  <TagBar
                    key={e.tag}
                    tag={e.tag}
                    count={e.count}
                    maxCount={maxEmotion}
                    color={colors.primary}
                    rank={i + 1}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Top symbols */}
          {(stats?.topSymbols?.length ?? 0) > 0 && (
            <View
              style={[
                styles.section,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.accent + "25",
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIconWrap, { backgroundColor: colors.accent + "15" }]}>
                  <Feather name="hash" size={14} color={colors.accent} />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Dream Symbols</Text>
              </View>
              <View style={styles.bars}>
                {stats!.topSymbols.slice(0, 5).map((s, i) => (
                  <TagBar
                    key={s.tag}
                    tag={s.tag}
                    count={s.count}
                    maxCount={maxSymbol}
                    color={colors.accent}
                    rank={i + 1}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Archetypes */}
          {(stats?.topArchetypes?.length ?? 0) > 0 && (
            <View
              style={[
                styles.section,
                {
                  backgroundColor: colors.card,
                  borderColor: "#60A5FA" + "25",
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIconWrap, { backgroundColor: "#60A5FA18" }]}>
                  <Feather name="user" size={14} color="#60A5FA" />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Archetypes</Text>
              </View>
              <View style={styles.bars}>
                {stats!.topArchetypes.slice(0, 5).map((a, i) => (
                  <TagBar
                    key={a.tag}
                    tag={a.tag}
                    count={a.count}
                    maxCount={maxArchetype}
                    color="#60A5FA"
                    rank={i + 1}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Weekly reports */}
          <View style={styles.reportSection}>
            <View style={styles.reportTitleRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Weekly Mind Reports</Text>
              <Pressable
                onPress={handleGenerate}
                disabled={generating}
                style={({ pressed }) => [
                  styles.generateBtnSmall,
                  {
                    backgroundColor: generating ? colors.muted : colors.primary,
                    borderRadius: 99,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                {generating ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <View style={styles.btnRow}>
                    <Feather name="zap" size={12} color="#fff" />
                    <Text style={styles.generateBtnText}>Generate</Text>
                  </View>
                )}
              </Pressable>
            </View>

            {reports && reports.length > 0 ? (
              reports.map((r) => (
                <View
                  key={r.id}
                  style={[
                    styles.reportCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.primary + "25",
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <View style={styles.reportHeader}>
                    <View style={styles.reportDateWrap}>
                      <Feather name="calendar" size={12} color={colors.mutedForeground} />
                      <Text style={[styles.reportWeek, { color: colors.foreground }]}>
                        {new Date(r.weekStart).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}{" — "}
                        {new Date(r.weekEnd).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </Text>
                    </View>
                    <View style={[styles.dreamCountBadge, { backgroundColor: colors.primary + "20" }]}>
                      <Text style={[styles.dreamCountText, { color: colors.primary }]}>
                        {r.dreamCount}d
                      </Text>
                    </View>
                  </View>

                  <View style={styles.reportPills}>
                    {r.dominantEmotion && (
                      <View style={[styles.reportPill, { backgroundColor: colors.accent + "15", borderColor: colors.accent + "30" }]}>
                        <Text style={[styles.reportPillText, { color: colors.accent }]}>
                          {r.dominantEmotion}
                        </Text>
                      </View>
                    )}
                    {r.dominantArchetype && (
                      <View style={[styles.reportPill, { backgroundColor: "#60A5FA18", borderColor: "#60A5FA30" }]}>
                        <Text style={[styles.reportPillText, { color: "#60A5FA" }]}>
                          {r.dominantArchetype}
                        </Text>
                      </View>
                    )}
                  </View>

                  {r.summary && (
                    <Text
                      style={[styles.reportSummary, { color: colors.mutedForeground }]}
                      numberOfLines={3}
                    >
                      {r.summary}
                    </Text>
                  )}
                  {r.insights && r.insights.length > 0 && (
                    <View style={styles.insights}>
                      {r.insights.slice(0, 2).map((insight, i) => (
                        <View key={i} style={styles.insightRow}>
                          <View style={[styles.insightDot, { backgroundColor: colors.primary }]} />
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
                <View style={[styles.emptyReportIcon, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="file-text" size={28} color={colors.primary} style={{ opacity: 0.6 }} />
                </View>
                <Text style={[styles.emptyReportTitle, { color: colors.foreground }]}>
                  No reports yet
                </Text>
                <Text style={[styles.emptyReportText, { color: colors.mutedForeground }]}>
                  Analyze at least 2 dreams to generate your first weekly Mind Report.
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
    fontSize: 13,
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
    gap: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  section: {
    padding: 16,
    borderWidth: 1,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  bars: {
    gap: 11,
  },
  reportSection: {
    gap: 12,
  },
  reportTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  generateBtnSmall: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  generateBtnText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  reportCard: {
    padding: 14,
    borderWidth: 1,
    gap: 10,
  },
  reportHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reportDateWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  reportWeek: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  dreamCountBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  dreamCountText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  reportPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  reportPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
  },
  reportPillText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
  reportSummary: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  insights: {
    gap: 6,
  },
  insightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  insightDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 7,
  },
  insightText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  emptyReport: {
    padding: 24,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
  emptyReportIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyReportTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptyReportText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 19,
  },
});
