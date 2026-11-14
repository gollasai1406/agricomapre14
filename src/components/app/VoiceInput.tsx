import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Mic, MicOff, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/app-context";
import { createRecognition, spokenToDigits } from "@/lib/voice";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Text used when the browser has no speech recognition (simulated fallback). */
  sample: string;
  kind?: "text" | "number" | "tel";
  size?: "md" | "lg" | "xl";
  label?: string;
  icon?: ReactNode;
  id?: string;
  maxLength?: number;
  onSubmit?: () => void;
  className?: string;
  ariaLabel?: string;
  /** Render a multi-line text area (for longer descriptions). */
  multiline?: boolean;
};

export function VoiceInput({
  value,
  onChange,
  placeholder,
  sample,
  kind = "text",
  size = "lg",
  label,
  icon,
  id,
  maxLength,
  onSubmit,
  className,
  ariaLabel,
  multiline = false,
}: Props) {
  const { lang, t } = useApp();
  const [listening, setListening] = useState(false);
  const recRef = useRef<ReturnType<typeof createRecognition>>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const apply = (raw: string) => {
    let v = kind === "text" ? raw.trim() : spokenToDigits(raw);
    if (maxLength) v = v.slice(0, maxLength);
    if (v) onChange(v);
  };

  const simulate = (notice = true) => {
    setListening(true);
    timerRef.current = setTimeout(() => {
      setListening(false);
      apply(sample);
      if (notice) toast(t("micUnsupported"));
    }, 2000);
  };

  const stop = () => {
    recRef.current?.abort();
    recRef.current = null;
    if (timerRef.current) clearTimeout(timerRef.current);
    setListening(false);
  };

  const start = () => {
    if (listening) return stop();
    const rec = createRecognition(lang);
    if (!rec) return simulate();
    recRef.current = rec;
    let gotResult = false;
    rec.onresult = (e) => {
      gotResult = true;
      apply(String(e.results?.[0]?.[0]?.transcript ?? ""));
    };
    rec.onerror = (e) => {
      if (["not-allowed", "service-not-allowed", "network", "audio-capture"].includes(e?.error)) {
        gotResult = true;
        recRef.current = null;
        simulate();
      }
    };
    rec.onend = () => {
      if (recRef.current === rec) {
        recRef.current = null;
        setListening(false);
      }
      void gotResult;
    };
    try {
      rec.start();
      setListening(true);
    } catch {
      simulate();
    }
  };

  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const heights = { md: "h-12 text-base", lg: "h-14 text-lg", xl: "h-16 text-lg md:text-xl" }[size];
  const micSize = { md: "size-10", lg: "size-11", xl: "size-12" }[size];

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-base font-semibold text-foreground">
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex w-full items-center gap-2 rounded-2xl border-2 border-input bg-card pl-4 pr-1.5 shadow-card transition-colors focus-within:border-primary",
          listening && "border-destructive",
          multiline ? "items-start py-1.5" : heights,
        )}
      >
        {icon && <span className="shrink-0 text-muted-foreground [&_svg]:size-5">{icon}</span>}
        {multiline ? (
          <textarea
            id={id}
            aria-label={ariaLabel ?? label ?? placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            maxLength={maxLength}
            rows={3}
            className="min-h-24 min-w-0 flex-1 resize-y bg-transparent py-3 text-lg font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground"
          />
        ) : (
          <input
            id={id}
            aria-label={ariaLabel ?? label ?? placeholder}
            value={value}
            onChange={(e) => onChange(kind === "text" ? e.target.value : e.target.value.replace(/[^0-9]/g, ""))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && onSubmit) onSubmit();
            }}
            placeholder={placeholder}
            inputMode={kind === "text" ? "text" : "numeric"}
            type={kind === "tel" ? "tel" : "text"}
            maxLength={maxLength}
            className="h-full min-w-0 flex-1 bg-transparent font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground"
          />
        )}
        <button
          type="button"
          onClick={start}
          aria-label={listening ? t("stop") : t("micTap")}
          title={t("micTap")}
          className={cn(
            "grid shrink-0 place-items-center rounded-xl transition-all [&_svg]:size-5",
            micSize,
            multiline && "mt-1",
            listening
              ? "animate-mic-pulse bg-destructive text-destructive-foreground"
              : "bg-accent text-accent-foreground hover:brightness-105 active:scale-95",
          )}
        >
          {listening ? <MicOff /> : <Mic />}
        </button>
      </div>
      {listening && <ListeningPanel onStop={stop} label={label ?? placeholder} />}
    </div>
  );
}

function ListeningPanel({ onStop, label }: { onStop: () => void; label?: string | undefined }) {
  const { t } = useApp();
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-x-0 bottom-0 z-[100] p-3 md:bottom-6 md:left-1/2 md:w-[420px] md:-translate-x-1/2 md:p-0" role="status" aria-live="polite">
      <div className="flex items-center gap-4 rounded-3xl bg-primary-deep p-4 text-primary-foreground shadow-lift">
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-destructive text-destructive-foreground animate-mic-pulse">
          <Mic className="size-7" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold leading-tight">{t("listening")}</p>
          <p className="text-sm opacity-80">మాట్లాడండి... Speak now</p>
          {label && <p className="truncate text-xs opacity-70">{label}</p>}
          <div className="mt-2 flex h-6 items-center gap-1" aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <span
                key={i}
                className="h-full w-1.5 origin-center animate-wave rounded-full bg-accent"
                style={{ animationDelay: `${i * 0.11}s` }}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onStop}
          aria-label={t("stop")}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-foreground/15 hover:bg-primary-foreground/25"
        >
          <X className="size-5" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
