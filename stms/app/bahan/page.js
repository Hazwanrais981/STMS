"use client";
import { useCallback, useEffect, useState } from "react";
import { FileText, Video, Presentation, StickyNote, ExternalLink, Boxes } from "lucide-react";
import AppShell from "@/components/AppShell";
import MaterialPralihat from "@/components/MaterialPralihat";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Carian, EmptyState, SkeletonList, Modal } from "@/components/ui";

const IKON = {
  pdf: FileText,
  video: Video,
  slaid: Presentation,
  nota: StickyNote,
  pautan: ExternalLink,
};

const JENIS = ["semua", "pdf", "video", "slaid", "nota", "pautan"];

export default function PerpustakaanBahan() {
  const { t, toast } = useApp();
  const [cari, setCari] = useState("");
  const [jenis, setJenis] = useState("semua");
  const [senarai, setSenarai] = useState(null);
  const [pilih, setPilih] = useState(null);
  const [ralat, setRalat] = useState("");

  const muat = useCallback(async () => {
    try {
      const d = await api.senaraiBahan({
        q: cari,
        jenis: jenis === "semua" ? "" : jenis,
      });
      setSenarai(d);
    } catch (e) {
      setRalat(e.message);
    }
  }, [cari, jenis]);

  useEffect(() => {
    const jeda = setTimeout(muat, 250);
    return () => clearTimeout(jeda);
  }, [muat]);

  const buka = (b) => {
    if (b.jenis === "pautan") {
      window.open(b.url, "_blank", "noopener");
    } else {
      setPilih(b);
    }
  };

  return (
    <AppShell tajuk={t("bahan.perpustakaan")}>
      <div className="glass mb-5 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <Carian nilai={cari} onTukar={setCari} placeholder="Cari bahan, kursus…" kelasTambahan="sm:flex-1" />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tapis jenis bahan">
          {JENIS.map((j) => (
            <button
              key={j}
              onClick={() => setJenis(j)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase transition ${
                jenis === j ? "bg-primary text-white" : "glass-soft text-fg-muted hover:text-fg"
              }`}
            >
              {j}
            </button>
          ))}
        </div>
      </div>

      {ralat && <GlassCard className="mb-4 p-4 text-sm text-rose-400">Ralat: {ralat}</GlassCard>}

      {!senarai ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass h-32 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : senarai.length === 0 ? (
        <GlassCard className="rounded-2xl">
          <EmptyState mesej="Tiada bahan dijumpai" subMesej="Cuba ubah kata kunci atau tapisan jenis." ikon={Boxes} />
        </GlassCard>
      ) : (
        <>
          <p className="mb-3 text-xs text-fg-faint">{senarai.length} bahan dijumpai</p>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {senarai.map((b) => {
              const IkonJenis = IKON[b.jenis] || FileText;
              return (
                <button
                  key={b.id}
                  onClick={() => buka(b)}
                  className="glass glass-hover flex flex-col gap-2 rounded-2xl p-4 text-left"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="chip-ikon flex h-10 w-10 items-center justify-center rounded-xl">
                      <IkonJenis className="h-5 w-5 text-primary-light" />
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-fg-muted">
                      {b.jenis}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm font-bold text-fg">{b.tajuk}</p>
                  <p className="truncate text-[11px] text-fg-faint">
                    {b.namaKursus} · {b.namaModul}
                  </p>
                  <p className="text-[11px] text-fg-muted">
                    {b.saizKB ? `${b.saizKB} KB · ` : ""}
                    {b.jenis === "pautan" ? "Klik untuk membuka pautan" : "Klik untuk pralihat"}
                  </p>
                </button>
              );
            })}
          </div>
        </>
      )}

      <Modal terbuka={!!pilih} onTutup={() => setPilih(null)} tajuk={pilih?.tajuk || ""} lebar="max-w-2xl">
        {pilih && (
          <div className="space-y-3">
            <p className="text-xs text-fg-muted">
              {pilih.namaKursus} · {pilih.namaModul} · {pilih.namaPelajaran}
            </p>
            <MaterialPralihat bahan={pilih} tinggi={420} />
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
