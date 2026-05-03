import { customFetch } from "@workspace/api-client-react";

export interface TonightsBrief {
  date: string;
  brief: string;
  topSymbol: string | null;
  topArchetype: string | null;
}

export interface WakeUpDream {
  id: string;
  title: string;
  imageUrl: string | null;
  topSymbol: string | null;
  topArchetype: string | null;
  topEmotion: string | null;
  dreamedAt: string;
  analysisStatus: string;
}

export interface ConnectionsGraph {
  nodes: {
    id: string;
    title: string;
    imageUrl: string | null;
    archetype: string | null;
    mood: string | null;
    dreamedAt: string;
    symbolCount: number;
  }[];
  edges: { source: string; target: string; weight: number; shared: string[] }[];
}

export interface DnaProfile {
  userId: string;
  displayName: string | null;
  totalDreams: number;
  analyzedDreams: number;
  lucidDreams: number;
  lucidityRate: number;
  streakDays: number;
  topSymbols: { tag: string; count: number }[];
  topEmotions: { tag: string; count: number }[];
  topArchetypes: { tag: string; count: number }[];
  topMoods: { tag: string; count: number }[];
  firstDreamAt: string | null;
}

export const fetchTonightsBrief = () =>
  customFetch<TonightsBrief>("/api/dreams/tonights-brief");

export const fetchWakeUp = () =>
  customFetch<{ dream: WakeUpDream | null }>("/api/dreams/wake-up");

export const fetchConnections = () =>
  customFetch<ConnectionsGraph>("/api/dreams/connections");

export const fetchDnaProfile = (userId: string) =>
  customFetch<DnaProfile>(`/api/dna/${encodeURIComponent(userId)}`);
