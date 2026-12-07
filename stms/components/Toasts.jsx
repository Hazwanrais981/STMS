"use client";
import { useApp } from "@/lib/app-context";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

export default function Toasts() {
  const { toasts } = useApp();
  if (!toasts.length) return null;
  return (
    <div
      className="pointer-events-none fixed bottom-4 left-1/2 z-[80] flex w-[min(92vw,26rem)] -translate-x-1/2 flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Ikon =
          t.jenis === "kejayaan" ? CheckCircle2 : t.jenis === "ralat" ? AlertTriangle : Info;
        const warna =
          t.jenis === "kejayaan"
            ? "border-emerald-400/40"
            : t.jenis === "ralat"
              ? "border-rose-400/40"
              : "border-white/20";
        return (
          <div
            key={t.id}
            className={`glass toast-anim pointer-events-auto flex items-start gap-3 rounded-xl border ${warna} px-4 py-3 text-sm text-fg`}
          >
            <Ikon
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                t.jenis === "kejayaan" ? "text-emerald-400" : t.jenis === "ralat" ? "text-rose-400" : "text-fg-muted"
              }`}
            />
            <span className="flex-1">{t.mesej}</span>
          </div>
        );
      })}
    </div>
  );
}
