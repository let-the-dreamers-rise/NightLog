import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  useCreateDream,
  useAnalyzeDream,
} from "@workspace/api-client-react";

const MOODS = [
  { key: "peaceful", label: "Peaceful", icon: "cloud" as const, color: "#60A5FA" },
  { key: "happy", label: "Happy", icon: "sun" as const, color: "#22C55E" },
  { key: "anxious", label: "Anxious", icon: "wind" as const, color: "#F59E0B" },
  { key: "sad", label: "Sad", icon: "cloud-drizzle" as const, color: "#818CF8" },
  { key: "terrified", label: "Terrified", icon: "alert-triangle" as const, color: "#EF4444" },
  { key: "neutral", label: "Neutral", icon: "minus" as const, color: "#6B7280" },
];

export default function RecordScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isWeb = Platform.OS === "web";
  const topInset = isWeb ? 67 : insets.top;
  const bottomInset = isWeb ? 84 + 34 : insets.bottom + 100;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [lucid, setLucid] = useState(false);
  const [dreamedAt, setDreamedAt] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [analyzing, setAnalyzing] = useState(false);

  const createDream = useCreateDream();
  const analyzeDream = useAnalyzeDream();

  const canSubmit = title.trim().length > 0 && content.trim().length > 0;

  async function handleRecord() {
    if (!canSubmit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const dream = await createDream.mutateAsync({
        data: {
          title: title.trim(),
          content: content.trim(),
          dreamedAt,
          mood: mood ?? undefined,
          lucid,
        },
      });

      setAnalyzing(true);
      try {
        await analyzeDream.mutateAsync({ id: dream.id });
      } catch {
      }
      setAnalyzing(false);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push({ pathname: "/dream/[id]", params: { id: dream.id } });
    } catch (err) {
      setAnalyzing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  const isLoading = createDream.isPending || analyzing;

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
          Record Dream
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          Capture your dream while it's fresh
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.form, { paddingBottom: bottomInset }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>DREAM TITLE</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.foreground,
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
            placeholder="Give your dream a name..."
            placeholderTextColor={colors.mutedForeground}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>DATE DREAMED</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.foreground,
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.mutedForeground}
            value={dreamedAt}
            onChangeText={setDreamedAt}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>HOW DID IT FEEL?</Text>
          <View style={styles.moods}>
            {MOODS.map((m) => (
              <Pressable
                key={m.key}
                onPress={() => {
                  setMood(mood === m.key ? null : m.key);
                  Haptics.selectionAsync();
                }}
                style={[
                  styles.moodBtn,
                  {
                    backgroundColor:
                      mood === m.key ? m.color + "30" : colors.card,
                    borderColor: mood === m.key ? m.color : colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Feather
                  name={m.icon}
                  size={18}
                  color={mood === m.key ? m.color : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.moodLabel,
                    {
                      color:
                        mood === m.key ? m.color : colors.mutedForeground,
                    },
                  ]}
                >
                  {m.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.lucidRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              LUCID DREAM
            </Text>
            <Pressable
              onPress={() => {
                setLucid(!lucid);
                Haptics.selectionAsync();
              }}
              style={[
                styles.toggle,
                {
                  backgroundColor: lucid ? colors.primary : colors.card,
                  borderColor: lucid ? colors.primary : colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  {
                    backgroundColor: "#fff",
                    transform: [{ translateX: lucid ? 20 : 2 }],
                  },
                ]}
              />
            </Pressable>
          </View>
          {lucid && (
            <Text style={[styles.lucidNote, { color: colors.primary }]}>
              You were aware this was a dream
            </Text>
          )}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>DESCRIBE YOUR DREAM</Text>
          <TextInput
            style={[
              styles.textArea,
              {
                color: colors.foreground,
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
            placeholder="Write everything you remember — people, places, feelings, events..."
            placeholderTextColor={colors.mutedForeground}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            maxLength={5000}
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
            {content.length}/5000
          </Text>
        </View>

        <Pressable
          onPress={handleRecord}
          disabled={!canSubmit || isLoading}
          style={({ pressed }) => [
            styles.recordBtn,
            {
              backgroundColor:
                !canSubmit || isLoading
                  ? colors.muted
                  : colors.primary,
              borderRadius: colors.radius,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
          testID="record-dream-button"
        >
          {isLoading ? (
            <View style={styles.btnContent}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.btnText}>
                {analyzing ? "Analyzing with AI..." : "Saving..."}
              </Text>
            </View>
          ) : (
            <View style={styles.btnContent}>
              <Feather name="moon" size={18} color="#fff" />
              <Text style={styles.btnText}>Record Dream</Text>
            </View>
          )}
        </Pressable>

        {!canSubmit && (
          <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
            Add a title and description to record
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  form: {
    padding: 20,
    gap: 20,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  textArea: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
    minHeight: 160,
  },
  charCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
  },
  moods: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  moodBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  moodLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  lucidRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: "center",
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  lucidNote: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  recordBtn: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  btnContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  hintText: {
    textAlign: "center",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
});
