"use client";
import { useEffect, useRef, useState } from "react";
import { Bell, CalendarDays, Sparkles, X } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { tarikhFmt } from "@/lib/utils";
import { Skeleton } from "@/components/ui";

export default function NotificationBell() {
  const { sesi, t } = useApp();
  const [terbuka, setTerbuka] = useState(false);
  const [senarai, setSenarai] = useState(null);
  const bekasRef = useRef(null);

  useEffect(() => {
    if (!terbuka || !sesi) return;
    let hidup = true;
    api
      .notifikasi(sesi.id)
      .then((d) => hidup && setSenarai(d))
      .catch(() => hidup && setSenarai({ sesiAkanDatang: [], kursusTerbitBaru: [] }));
    return () => {
      hidup = false;
    };
  }, [terbuka, sesi]);

  useEffect(() => {
    const klikLuar = (e) => {
      if (bekasRef.current && !bekasRef.current.contains(e.target)) setTerbuka(false);
    };
    document.addEventListener("mousedown", klikLuar);
    return () => document.removeEventListener("mousedown", klikLuar);
  }, []);

  return (
    <div className="relative" ref={bekasRef}>
      <button
        onClick={() => setTerbuka((v) => !v)}
        className="glass-soft relative rounded-xl p-2 text-fg-muted transition hover:text-fg"
        aria-label={t("top.notifikasi")}
        aria-expanded={terbuka}
      >
        <Bell className="h-5 w-5" />
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
          !
        </span>
      </button>

      {terbuka && (
        <div className="glass absolute right-0 top-12 z-50 w-[min(90vw,22rem)] rounded-2xl p-3 animate-fadeIn scroll-halus">
          <div className="mb-2 flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-fg">{t("top.notifikasi")}</h3>
            <button onClick={() => setTerbuka(false)} aria-label="Tutup" className="rounded p-1 text-fg-faint hover:text-fg">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto scroll-halus">
            {!senarai ? (
              <div className="space-y-2 p-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : (
              <>
                <p className="px-2 pt-1 pb-2 text-[11px] font-semibold uppercase tracking-wide text-fg-faint">
                  Sesi Akan Datang
                </p>
                {senarai.sesiAkanDatang.length === 0 && (
                  <p className="px-2 pb-2 text-xs text-fg-faint">Tiada sesi akan datang.</p>
                )}
                {senarai.sesiAkanDatang.map((s) => (
                  <a
                    key={s.id}
                    href="/jadual"
                    className="glass-hover glass-soft mb-1 flex items-start gap-2.5 rounded-xl p-2.5"
                  >
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{s.tajukKursus}</p>
                      <p className="text-[11px] text-fg-muted">
                        {tarikhFmt(s.tarikh)} · {s.masaMula}–{s.masaTamat} · {s.lokasi}
                      </p>
                    </div>
                  </a>
                ))}
                <p className="px-2 pt-3 pb-2 text-[11px] font-semibold uppercase tracking-wide text-fg-faint">
                  Kursus Terbit Baharu
                </p>
                {senarai.kursusTerbitBaru.map((c) => (
                  <a key={c.id} href={`/kursus/${c.id}`} className="glass-hover glass-soft mb-1 flex items-start gap-2.5 rounded-xl p-2.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{c.tajuk}</p>
                      <p className="text-[11px] text-fg-muted">
                        Ditadbir oleh {c.trainerNama} · {tarikhFmt(c.tarikhCipta)}
                      </p>
                    </div>
                  </a>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
