import type { Lang } from "./data";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
};

export function createRecognition(lang: Lang): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!SR) return null;
  const rec: Recognition = new SR();
  rec.lang = lang === "te" ? "te-IN" : "en-IN";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.continuous = false;
  return rec;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

export function speak(text: string, lang: Lang, onEnd?: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const code = lang === "te" ? "te-IN" : "en-IN";
  u.lang = code;
  const voices = synth.getVoices();
  const match =
    voices.find((v) => v.lang === code) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang === "te" ? "te" : "en-in")) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang));
  if (match) u.voice = match;
  u.rate = 0.92;
  if (onEnd) {
    u.onend = () => onEnd();
    u.onerror = () => onEnd();
  }
  synth.speak(u);
  return true;
}

const numberWords: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
  ఒకటి: 1, ఒక: 1, రెండు: 2, మూడు: 3, నాలుగు: 4, ఐదు: 5, అయిదు: 5, ఆరు: 6, ఏడు: 7, ఎనిమిది: 8,
  తొమ్మిది: 9, పది: 10, పదిహేను: 15, ఇరవై: 20, ముప్పై: 30, నలభై: 40, యాభై: 50, వంద: 100,
};

/** Turn a spoken phrase into digits: handles Telugu numerals and simple number words. */
export function spokenToDigits(text: string): string {
  const normalized = text.replace(/[౦-౯]/g, (d) => String(d.charCodeAt(0) - 0x0c66));
  const digits = normalized.replace(/[^0-9]/g, "");
  if (digits) return digits;
  for (const word of normalized.toLowerCase().split(/\s+/)) {
    if (numberWords[word] !== undefined) return String(numberWords[word]);
  }
  return "";
}
