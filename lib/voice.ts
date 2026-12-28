import entries from "@/data/voice.json";
export const voicePath = "/collections/voice-assistants";
export const voiceBySlug = new Map(entries.map((v) => [v.slug, v]));
export const voiceTopic = "AI Voice Assistants";
