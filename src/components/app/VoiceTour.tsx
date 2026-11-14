import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Headphones, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/app-context";
import { speak, stopSpeaking } from "@/lib/voice";
import { tourSteps } from "./tour";

/** First element with this data-tour name that is actually visible on screen. */
function findTarget(name: string): HTMLElement | null {
  const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`));
  return els.find((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden") ?? null;
}

export function VoiceTour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, tb, lang } = useApp();
  const [step, setStep] = useState(0);
  const [voice, setVoice] = useState(true);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const last = tourSteps.length - 1;
  const current = tourSteps[step]!;

  const clearTimer = () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = null;
  };

  const narrate = useCallback(
    (i: number) => {
      clearTimer();
      const s = tourSteps[i]!;
      const ok = speak(`${tb(s.title)}. ${tb(s.body)}`, lang, () => {
        // Voice guide moves on by itself after each explanation.
        if (i < last) advanceTimer.current = setTimeout(() => setStep((cur) => (cur === i ? i + 1 : cur)), 1200);
      });
      if (!ok) setVoice(false);
    },
    [tb, lang, last],
  );

  // Reset whenever the tour opens.
  useEffect(() => {
    if (open) {
      setStep(0);
      setVoice(true);
    }
  }, [open]);

  // Highlight the element for this step and read it out.
  useEffect(() => {
    if (!open) return;
    const el = current.target ? findTarget(current.target) : null;
    if (el) {
      el.classList.add("tour-highlight");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (voice) narrate(step);
    return () => {
      el?.classList.remove("tour-highlight");
      clearTimer();
    };
  }, [open, step, voice, current.target, narrate]);

  useEffect(() => {
    if (!open) stopSpeaking();
    return () => stopSpeaking();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const go = (i: number) => {
    stopSpeaking();
    setStep(Math.max(0, Math.min(last, i)));
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="tour-title"
      className="fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[60] px-3 lg:bottom-6"
    >
      <div className="mx-auto max-w-lg rounded-3xl border-2 border-accent bg-card p-4 text-card-foreground shadow-lift animate-in fade-in slide-in-from-bottom-4 duration-300 md:p-5">
        <div className="flex items-center gap-2">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold text-accent-foreground">
            <Headphones className="size-5" />
          </span>
          <p className="text-sm font-bold text-muted-foreground">
            {t("tourStep")} {step + 1} {t("tourOf")} {tourSteps.length}
          </p>
          <button
            type="button"
            onClick={() => {
              if (voice) {
                stopSpeaking();
                clearTimer();
              }
              setVoice((v) => !v);
            }}
            aria-pressed={voice}
            className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-sm font-bold text-primary"
          >
            {voice ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            {voice ? t("voiceOn") : t("voiceOff")}
          </button>
          <button type="button" onClick={onClose} aria-label={t("tourClose")} className="grid size-10 place-items-center rounded-full hover:bg-muted">
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {tourSteps.map((_, i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
          ))}
        </div>
        <h2 id="tour-title" className="mt-3 font-display text-2xl font-extrabold leading-tight text-primary">
          {tb(current.title)}
        </h2>
        <p className="mt-1 text-base leading-relaxed md:text-lg" aria-live="polite">
          {tb(current.body)}
        </p>
        <div className="mt-4 grid grid-cols-[auto_auto_1fr] gap-2">
          <Button variant="outline" size="touch" onClick={() => go(step - 1)} disabled={step === 0} aria-label={t("tourBack")}>
            <ChevronLeft /> <span className="hidden sm:inline">{t("tourBack")}</span>
          </Button>
          <Button
            variant="soft"
            size="touch"
            onClick={() => {
              setVoice(true);
              narrate(step);
            }}
            aria-label={t("listenAgain")}
          >
            <RotateCcw /> <span className="hidden sm:inline">{t("listenAgain")}</span>
          </Button>
          {step < last ? (
            <Button size="touch" onClick={() => go(step + 1)}>
              {t("tourNext")} <ChevronRight />
            </Button>
          ) : (
            <Button size="touch" variant="gold" onClick={onClose}>
              {t("tourFinish")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
