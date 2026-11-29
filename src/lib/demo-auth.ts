import type { AuthUser, ProfilePatch } from "./app-context";
import type { Profile } from "./cloud";

export const DEMO_OTP = "123456";
export const DEMO_SESSION_KEY = "agricompare-demo-session-v1";
export const DEMO_PROFILE_KEY = "agricompare-demo-profile-v1";

export type DemoSession = { phone: string; name: string };

/** Accepts a 10-digit Indian mobile, optionally prefixed by 0 or +91. */
export function normalizeDemoPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function isValidDemoPhone(raw: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeDemoPhone(raw));
}

export function isValidDemoOtp(raw: string): boolean {
  return raw === DEMO_OTP;
}

export function demoUser(session: DemoSession): AuthUser {
  return {
    id: `demo-${session.phone}`,
    email: "",
    name: session.name,
    phone: session.phone,
    isDemo: true,
  };
}

export function makeDemoProfile(session: DemoSession): Profile {
  const now = new Date().toISOString();
  return {
    id: `demo-${session.phone}`,
    active_role: "buyer",
    cart: [],
    compare: [],
    created_at: now,
    display_name: session.name,
    lang: "en",
    mandal: "",
    phone: session.phone,
    pincode: "",
    updated_at: now,
    village: "",
  };
}

export function readDemoSession(): DemoSession | null {
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<DemoSession>;
    if (typeof value.phone !== "string" || !isValidDemoPhone(value.phone)) return null;
    return { phone: normalizeDemoPhone(value.phone), name: typeof value.name === "string" ? value.name.slice(0, 80) : "Demo Farmer" };
  } catch {
    return null;
  }
}

export function writeDemoSession(phone: string, name: string): DemoSession {
  const previous = readDemoSession();
  const normalized = normalizeDemoPhone(phone);
  const session = {
    phone: normalized,
    name: name.trim().slice(0, 80) || (previous?.phone === normalized ? previous.name : "Demo Farmer"),
  };
  window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  return session;
}

export function clearDemoSession() {
  window.localStorage.removeItem(DEMO_SESSION_KEY);
  window.localStorage.removeItem(DEMO_PROFILE_KEY);
}

export function readDemoProfile(session: DemoSession): Profile {
  try {
    const raw = window.localStorage.getItem(DEMO_PROFILE_KEY);
    if (raw) {
      const value = JSON.parse(raw) as Profile;
      if (value.id === `demo-${session.phone}`) return { ...value, display_name: value.display_name || session.name, phone: session.phone };
    }
  } catch {
    // A damaged demo profile is replaced with a clean one.
  }
  return makeDemoProfile(session);
}

export function writeDemoProfile(profile: Profile) {
  window.localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(profile));
}

export function updateDemoProfile(profile: Profile, patch: ProfilePatch): Profile {
  const next = { ...profile, ...patch, updated_at: new Date().toISOString() };
  writeDemoProfile(next);
  return next;
}
