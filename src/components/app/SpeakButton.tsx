import { Volume2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/app-context";
import { speak } from "@/lib/voice";

export function SpeakButton({ text, className, label }: { text: string; className?: string; label?: string }) {
  const { lang, t } = useApp();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!speak(text, lang)) toast(text);
      }}
      aria-label={label ?? t("readAloud")}
      title={label ?? t("readAloud")}
      className={cn(
        "inline-flex size-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary-soft text-primary transition-transform hover:bg-primary-soft/70 active:scale-95 [&_svg]:size-5",
        label && "w-auto px-4 font-semibold",
        className,
      )}
    >
      <Volume2 />
      {label && <span>{label}</span>}
    </button>
  );
}
