import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Audio } from "expo-av";
import { useRouter } from "expo-router";
import React, { useState, useRef, useEffect } from "react";
import {
  ActivityIndicator,
  Animated,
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
  { key: "peaceful", label: "Peaceful", emoji: "🌙", color: "#60A5FA" },
  { key: "happy", label: "Happy", emoji: "☀️", color: "#22C55E" },
  { key: "anxious", label: "Anxious", emoji: "🌀", color: "#F59E0B" },
  { key: "sad", label: "Sad", emoji: "🌧️", color: "#818CF8" },
  { key: "terrified", label: "Terrified", emoji: "⚡", color: "#EF4444" },
  { key: "neutral", label: "Neutral", emoji: "○", color: "#6B7280" },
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
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (recording) {
      pulseLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.18, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        ])
      );
      pulseLoop.current.start();
    } else {
      pulseLoop.current?.stop();
      Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    }
  }, [recording]);

  const createDream = useCreateDream();
  const analyzeDream = useAnalyzeDream();

  async function startVoiceRecording() {
    if (Platform.OS === "web") return;
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) return;
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = rec;
      setRecording(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  }

  async function stopVoiceRecording() {
    if (!recordingRef.current) return;
    setRecording(false);
    setTranscribing(true);
    try {
      await recordingRef.current.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      if (!uri) { setTranscribing(false); return; }
      const formData = new FormData();
      formData.append("file", { uri, name: "dream-voice.m4a", type: "audio/m4a" } as unknown as Blob);
      const baseUrl = process.env.EXPO_PUBLIC_DOMAIN
        ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
        : "http://localhost:8080";
      const resp = await fetch(`${baseUrl}/api/transcribe`, {
        method: "POST",
        body: formData,
      });
      if (resp.ok) {
        const data = await resp.json() as { text: string };
        setContent((prev) => prev ? prev + "\n" + data.text : data.text);
      }
    } catch {}
    finally { setTranscribing(false); }
  }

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
      } catch {}
      setAnalyzing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push({ pathname: "/dream/[id]", params: { id: dream.id } });
    } catch {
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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Record Dream</Text>
        <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>
          Capture your dream while it's fresh
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.form, { paddingBottom: bottomInset }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>DREAM TITLE</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.foreground,
                backgroundColor: colors.card,
                borderColor: title.length > 0 ? colors.primary + "50" : colors.border,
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

        {/* Date */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>DATE DREAMED</Text>
          <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name="calendar" size={15} color={colors.mutedForeground} />
            <TextInput
              style={[styles.inputInner, { color: colors.foreground }]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.mutedForeground}
              value={dreamedAt}
              onChangeText={setDreamedAt}
            />
          </View>
        </View>

        {/* Mood */}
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
                    backgroundColor: mood === m.key ? m.color + "22" : colors.card,
                    borderColor: mood === m.key ? m.color : colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text
                  style={[
                    styles.moodLabel,
                    { color: mood === m.key ? m.color : colors.mutedForeground },
                  ]}
                >
                  {m.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Lucid toggle */}
        <View style={styles.field}>
          <View style={styles.lucidRow}>
            <View>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>LUCID DREAM</Text>
              {lucid && (
                <Text style={[styles.lucidNote, { color: colors.primary }]}>
                  You knew you were dreaming
                </Text>
              )}
            </View>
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
                  { transform: [{ translateX: lucid ? 20 : 2 }] },
                ]}
              />
            </Pressable>
          </View>
        </View>

        {/* Dream content */}
        <View style={styles.field}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>DESCRIBE YOUR DREAM</Text>
            {!isWeb ? (
              <Pressable
                onPress={recording ? stopVoiceRecording : startVoiceRecording}
                disabled={transcribing}
                style={({ pressed }) => [
                  styles.voiceBtn,
                  {
                    backgroundColor: recording ? "#EF4444" + "18" : colors.primary + "18",
                    borderColor: recording ? "#EF4444" : colors.primary + "60",
                    borderRadius: 99,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Animated.View style={[styles.voiceBtnInner, { transform: [{ scale: pulseAnim }] }]}>
                  {transcribing ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <>
                      <Feather
                        name={recording ? "stop-circle" : "mic"}
                        size={13}
                        color={recording ? "#EF4444" : colors.primary}
                      />
                      <Text style={[styles.voiceBtnText, { color: recording ? "#EF4444" : colors.primary }]}>
                        {recording ? "Stop" : "Voice"}
                      </Text>
                    </>
                  )}
                </Animated.View>
              </Pressable>
            ) : (
              <View style={[styles.webVoiceNote, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "30", borderRadius: 99 }]}>
                <Feather name="mic-off" size={11} color={colors.mutedForeground} />
                <Text style={[styles.webVoiceText, { color: colors.mutedForeground }]}>
                  Voice on mobile
                </Text>
              </View>
            )}
          </View>
          <TextInput
            style={[
              styles.textArea,
              {
                color: colors.foreground,
                backgroundColor: colors.card,
                borderColor: content.length > 0 ? colors.primary + "40" : colors.border,
                borderRadius: colors.radius,
              },
            ]}
            placeholder="Write everything you remember — people, places, feelings, symbols..."
            placeholderTextColor={colors.mutedForeground}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            maxLength={5000}
          />
          <Text style={[styles.charCount, { color: content.length > 4500 ? "#F59E0B" : colors.mutedForeground }]}>
            {content.length}/5000
          </Text>
        </View>

        {/* Submit */}
        <Pressable
          onPress={handleRecord}
          disabled={!canSubmit || isLoading}
          style={({ pressed }) => [
            styles.recordBtn,
            {
              backgroundColor: !canSubmit || isLoading ? colors.muted : colors.primary,
              borderRadius: colors.radius,
              opacity: pressed ? 0.85 : 1,
              shadowColor: colors.primary,
              shadowOpacity: canSubmit ? 0.4 : 0,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 4 },
            },
          ]}
          testID="record-dream-button"
        >
          {isLoading ? (
            <View style={styles.btnContent}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.btnText}>
                {analyzing ? "AI is analyzing..." : "Saving..."}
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
            Add a title and description to continue
          </Text>
        )}

        <View style={[styles.aiNotice, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Feather name="zap" size={13} color={colors.primary} />
          <Text style={[styles.aiNoticeText, { color: colors.mutedForeground }]}>
            Claude AI will analyze your dream for Jungian archetypes, symbols, and emotional patterns.
          </Text>
        </View>
      </ScrollView>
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
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
    borderWidth: 1,
  },
  inputInner: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  textArea: {
    paddingHorizontal: 14,
    paddingVertical: 13,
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
    paddingVertical: 9,
    borderWidth: 1,
  },
  moodEmoji: {
    fontSize: 14,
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
  lucidNote: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 3,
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
    backgroundColor: "#fff",
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  voiceBtn: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  voiceBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  voiceBtnText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  webVoiceNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
  },
  webVoiceText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  recordBtn: {
    paddingVertical: 17,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    elevation: 8,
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
    marginTop: -8,
  },
  aiNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderWidth: 1,
    marginTop: 4,
  },
  aiNoticeText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
});
