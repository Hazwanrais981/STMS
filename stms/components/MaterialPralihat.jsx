"use client";
import { ExternalLink, FileText, StickyNote, Presentation } from "lucide-react";

// Pralihat bahan dalam halaman: PDF/pemain video terbina dalam,
// nota sebagai teks, pautan dibuka dalam tab baharu.
export default function MaterialPralihat({ bahan, tinggi = 360 }) {
  if (!bahan) return null;

  if (bahan.jenis === "pdf" || bahan.jenis === "slaid") {
    return (
      <div className="space-y-2">
        {bahan.jenis === "slaid" && (
          <p className="flex items-center gap-1.5 text-xs text-fg-muted">
            <Presentation className="h-4 w-4" /> Slaid interaktif dipapar melalui pemapar dokumen.
          </p>
        )}
        <iframe
          src={bahan.url}
          title={bahan.tajuk}
          className="w-full rounded-xl border border-white/20 bg-white/90"
          style={{ height: tinggi }}
        />
      </div>
    );
  }

  if (bahan.jenis === "video") {
    return (
      <video
        controls
        controlsList="nodownload"
        src={bahan.url}
        className="w-full rounded-xl border border-white/20"
        style={{ height: tinggi }}
        aria-label={bahan.tajuk}
      />
    );
  }

  if (bahan.jenis === "nota") {
    return (
      <div className="glass-soft rounded-xl p-4">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-fg-muted">
          <StickyNote className="h-4 w-4" /> Nota
        </p>
        <p className="text-sm leading-relaxed text-fg">{bahan.teks || bahan.url || "Tiada kandungan."}</p>
      </div>
    );
  }

  if (bahan.jenis === "pautan") {
    return (
      <a
        href={bahan.url}
        target="_blank"
        rel="noopener noreferrer"
        className="glass-hover glass-soft flex items-center justify-between gap-3 rounded-xl p-4 text-fg"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm">
          <FileText className="h-4 w-4 shrink-0 text-primary-light" />
          <span className="truncate">{bahan.url}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white">
          Buka <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </a>
    );
  }

  return <p className="text-sm text-fg-muted">Jenis bahan tidak dikenali.</p>;
}
