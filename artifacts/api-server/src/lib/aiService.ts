import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

const anthropic = new Anthropic({
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
});

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

export interface DreamAnalysis {
  symbols: string[];
  emotions: string[];
  archetypes: string[];
  interpretation: string;
}

export async function analyzeDreamWithAI(title: string, content: string): Promise<DreamAnalysis> {
  const prompt = `You are a Jungian dream analyst with deep knowledge of symbols, archetypes, and the collective unconscious.

Analyze the following dream and extract:
1. Key SYMBOLS (concrete objects, places, or figures that carry symbolic meaning) — up to 8 symbols
2. EMOTIONS present in the dream — up to 6 emotions  
3. Jungian ARCHETYPES detected (e.g. The Shadow, The Anima/Animus, The Self, The Trickster, The Hero, The Wise Old Man, The Great Mother, The Child, The Persona) — up to 4 archetypes
4. A rich INTERPRETATION (2-3 paragraphs) connecting the dream's symbols and archetypes to the dreamer's inner world, using Jungian psychology

Dream Title: ${title}
Dream Content: ${content}

Respond ONLY with valid JSON in this exact format:
{
  "symbols": ["symbol1", "symbol2", ...],
  "emotions": ["emotion1", "emotion2", ...],
  "archetypes": ["archetype1", "archetype2", ...],
  "interpretation": "Full interpretation text here..."
}`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1500,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse AI analysis response");
  }

  const analysis = JSON.parse(jsonMatch[0]) as DreamAnalysis;
  return analysis;
}

export async function generateDreamImage(title: string, symbols: string[], archetypes: string[]): Promise<string | null> {
  try {
    const symbolsText = symbols.slice(0, 4).join(", ");
    const archetypeText = archetypes.slice(0, 2).join(", ");
    
    const prompt = `Surreal dreamscape artwork depicting: ${title}. 
Key symbols: ${symbolsText}. 
Archetypes present: ${archetypeText}.
Style: ethereal, deeply symbolic, Jungian surrealism. Dark and luminous. Rich deep blues, purples, and indigos with golden accents. Painterly, otherworldly, mysterious. No text, no words.`;

    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "1024x1024",
      quality: "medium",
    });

    const imageData = response.data?.[0];
    if (!imageData) return null;

    if (imageData.b64_json) {
      return `data:image/png;base64,${imageData.b64_json}`;
    }
    
    return imageData.url ?? null;
  } catch (err) {
    console.error("Image generation failed:", err);
    return null;
  }
}

export interface WeeklyReportContent {
  summary: string;
  insights: string[];
  dominantEmotion: string | null;
  dominantArchetype: string | null;
  topSymbols: string[];
}

export async function generateTonightsBriefWithAI(
  recent: Array<{ title: string; symbols: string[]; archetypes: string[]; emotions: string[] }>
): Promise<string> {
  const summary = recent
    .slice(0, 5)
    .map(
      (d, i) =>
        `${i + 1}. "${d.title}" — symbols: ${d.symbols.slice(0, 3).join(", ")}; archetypes: ${d.archetypes.slice(0, 2).join(", ")}; emotions: ${d.emotions.slice(0, 2).join(", ")}`,
    )
    .join("\n");

  const prompt = `You are a Jungian dream analyst writing a single short, evocative paragraph (2-3 sentences, max 60 words) titled "Tonight's Brief" — a poetic prediction of what the dreamer's subconscious might explore tonight, based on patterns in their recent dreams. Be specific, intimate, and a little mysterious. Do NOT use the dreamer's name or the words "tonight your mind" verbatim.

Recent dreams:
${summary}

Respond with ONLY the brief text, no quotes, no preamble.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 200,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return text.trim().replace(/^["']|["']$/g, "");
}

export async function generateWeeklyReportWithAI(
  dreams: Array<{ title: string; content: string; symbols: string[]; emotions: string[]; archetypes: string[] }>
): Promise<WeeklyReportContent> {
  const dreamsText = dreams.map((d, i) => 
    `Dream ${i + 1}: "${d.title}"\nContent: ${d.content.slice(0, 500)}...\nSymbols: ${d.symbols.join(", ")}\nEmotions: ${d.emotions.join(", ")}\nArchetypes: ${d.archetypes.join(", ")}`
  ).join("\n\n---\n\n");

  const prompt = `You are a Jungian analyst creating a weekly dream report — "Spotify Wrapped for the subconscious."

Analyze these ${dreams.length} dreams from the past week and produce a weekly mind report:

${dreamsText}

Respond ONLY with valid JSON in this exact format:
{
  "summary": "2-3 paragraph narrative summary of the week's dream themes and their psychological significance",
  "insights": ["Insight 1 (1-2 sentences)", "Insight 2", "Insight 3", "Insight 4", "Insight 5"],
  "dominantEmotion": "The single most prevalent emotion across all dreams or null",
  "dominantArchetype": "The single most significant Jungian archetype or null",
  "topSymbols": ["symbol1", "symbol2", "symbol3", "symbol4", "symbol5"]
}`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse weekly report response");
  }

  return JSON.parse(jsonMatch[0]) as WeeklyReportContent;
}
