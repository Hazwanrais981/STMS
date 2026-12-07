"use client";
// Komponen UI asas STMS (kaca / glassmorphism).
import { useState } from "react";
import { Loader2, Search, ChevronLeft, ChevronRight, Star, Inbox } from "lucide-react";
import { initials, warnaAvatar } from "@/lib/utils";

export function GlassCard({ children, className = "", hover = false, ...rest }) {
  return (
    <div
      className={`glass rounded-2xl ${hover ? "glass-hover cursor-pointer" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function StatCard({ ikon, label, nilai, subLabel, warna = "text-primary-light" }) {
  const Ikon = ikon;
  return (
    <GlassCard className="p-3.5 sm:p-5">
      {/* Telefon: ikon di atas teks supaya label panjang tidak terpotong */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <div className="chip-ikon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12">
          {Ikon ? <Ikon className={`h-5 w-5 sm:h-6 sm:w-6 ${warna}`} /> : null}
        </div>
        <div className="min-w-0">
          <div className="text-base font-bold leading-tight text-fg sm:text-2xl">{nilai}</div>
          <div className="text-[11px] leading-tight text-fg-muted sm:text-sm">{label}</div>
          {subLabel ? <div className="text-[11px] text-fg-faint">{subLabel}</div> : null}
        </div>
      </div>
    </GlassCard>
  );
}

export function ProgressBar({ nilai, label, className = "" }) {
  const n = Math.max(0, Math.min(100, Math.round(nilai || 0)));
  return (
    <div className={className}>
      {label !== undefined && (
        <div className="mb-1 flex items-center justify-between text-xs text-fg-muted">
          <span>{label}</span>
          <span>{n}%</span>
        </div>
      )}
      <div
        className="track h-2 w-full overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={n}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className={`h-full rounded-full ${n >= 100 ? "bg-accent" : "bg-primary-light"} transition-all duration-500`}
          style={{ width: `${n}%` }}
        />
      </div>
    </div>
  );
}

const WARNA_TAHAP = {
  Pemula: "bg-emerald-500/15 text-emerald-300 dark:text-emerald-300",
  Pertengahan: "bg-amber-500/15 text-amber-300",
  Lanjutan: "bg-rose-500/15 text-rose-300",
};
export const WARNA_TAHAP_LIGHT = {
  Pemula: "bg-emerald-600/10 text-emerald-700",
  Pertengahan: "bg-amber-600/10 text-amber-700",
  Lanjutan: "bg-rose-600/10 text-rose-700",
};

export function Badge({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${className}`}
    >
      {children}
    </span>
  );
}

export function TahapBadge({ tahap }) {
  const kelas = WARNA_TAHAP[tahap] || "bg-white/10 text-fg-muted";
  return <Badge className={kelas}>{tahap}</Badge>;
}

export function StatusBadge({ status }) {
  const kelas =
    status === "terbit" || status === "aktif" || status === "selesai" || status === "hadir" || status === "lulus"
      ? "bg-accent/15 text-emerald-400"
      : status === "draf" || status === "akan datang"
        ? "bg-primary/20 text-primary-light"
        : status === "lewat"
          ? "bg-amber-500/15 text-amber-300"
          : "bg-rose-500/15 text-rose-300";
  return <Badge className={kelas}>{status}</Badge>;
}

export function Avatar({ nama, id, saiz = "md", kelasTambahan = "" }) {
  const dim = { xs: "h-7 w-7 text-[10px]", sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-lg", xl: "h-20 w-20 text-2xl" }[saiz];
  return (
    <div
      aria-label={`Avatar ${nama}`}
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ring-2 ring-white/25 ${warnaAvatar(id || nama)} ${dim} ${kelasTambahan}`}
    >
      {initials(nama)}
    </div>
  );
}

export function EmptyState({ mesej = "Tiada data", ikon: Ikon = Inbox, subMesej }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <Ikon className="h-10 w-10 text-fg-faint" aria-hidden="true" />
      <p className="text-sm font-semibold text-fg-muted">{mesej}</p>
      {subMesej ? <p className="text-xs text-fg-faint">{subMesej}</p> : null}
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-xl bg-white/10 ${className}`} />;
}

export function SkeletonList({ n = 3, tinggi = "h-24" }) {
  return (
    <div className="space-y-3" aria-label="Sedang memuatkan">
      {Array.from({ length: n }).map((_, i) => (
        <Skeleton key={i} className={`${tinggi} w-full`} />
      ))}
    </div>
  );
}

export function ButangMuat() {
  return (
    <div className="flex items-center justify-center py-6">
      <Loader2 className="h-6 w-6 animate-spin text-fg-muted" aria-label="Sedang memuatkan" />
    </div>
  );
}

export function Pagination({ mukaSemasa, jumlahMuka, onTukar }) {
  if (jumlahMuka <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-2 py-3" aria-label="Halaman">
      <button
        onClick={() => onTukar(Math.max(1, mukaSemasa - 1))}
        disabled={mukaSemasa <= 1}
        className="glass-soft rounded-lg p-2 text-fg-muted transition hover:bg-white/15 disabled:opacity-40"
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="text-sm text-fg-muted">
        Muka {mukaSemasa} / {jumlahMuka}
      </span>
      <button
        onClick={() => onTukar(Math.min(jumlahMuka, mukaSemasa + 1))}
        disabled={mukaSemasa >= jumlahMuka}
        className="glass-soft rounded-lg p-2 text-fg-muted transition hover:bg-white/15 disabled:opacity-40"
        aria-label="Halaman seterusnya"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

export function Carian({ nilai, onTukar, placeholder = "Cari…", kelasTambahan = "" }) {
  return (
    <div className={`relative ${kelasTambahan}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-faint" />
      <input
        type="search"
        className="glass-input pl-9"
        value={nilai}
        onChange={(e) => onTukar(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </div>
  );
}

export function Modal({ terbuka, onTutup, tajuk, children, lebar = "max-w-lg" }) {
  if (!terbuka) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onTutup}
      role="dialog"
      aria-modal="true"
      aria-label={tajuk}
    >
      <div
        className={`glass max-h-[88vh] w-full ${lebar} overflow-y-auto rounded-2xl p-5 scroll-halus animate-fadeIn`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-fg">{tajuk}</h3>
          <button onClick={onTutup} className="rounded-lg p-1.5 text-fg-muted hover:bg-white/10" aria-label="Tutup">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({ terbuka, onTutup, onSahkan, tajuk = "Sahkan Tindakan", mesej, butangBahaya = true, labelButang = "Sahkan" }) {
  const [bekerja, setBekerja] = useState(false);
  if (!terbuka) return null;
  return (
    <Modal terbuka={terbuka} onTutup={onTutup} tajuk={tajuk} lebar="max-w-md">
      <p className="text-sm text-fg-muted">{mesej}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button onClick={onTutup} className="glass-soft rounded-xl px-4 py-2 text-sm text-fg-muted hover:bg-white/10">
          Batal
        </button>
        <button
          disabled={bekerja}
          onClick={async () => {
            setBekerja(true);
            try {
              await onSahkan();
            } finally {
              setBekerja(false);
              onTutup();
            }
          }}
          className={`rounded-xl px-4 py-2 text-sm font-semibold text-white transition ${
            butangBahaya ? "bg-rose-600 hover:bg-rose-500" : "bg-primary hover:bg-primary-light"
          } disabled:opacity-60`}
        >
          {bekerja ? "Sila tunggu…" : labelButang}
        </button>
      </div>
    </Modal>
  );
}

export function BintangPaparan({ nilai, kelasBintang = "h-4 w-4", paparNilai = true }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Penilaian ${nilai} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${kelasBintang} ${i <= Math.round(nilai || 0) ? "fill-amber-400 text-amber-400" : "text-fg-faint"}`}
        />
      ))}
      {paparNilai ? <span className="ml-1 text-xs text-fg-muted">{nilai ? nilai.toFixed(1) : "0.0"}</span> : null}
    </span>
  );
}

export function BintangInput({ nilai, onTukar }) {
  const [hover, setHover] = useState(0);
  return (
    <span className="inline-flex items-center gap-1" role="radiogroup" aria-label="Bintang penilaian">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={nilai === i}
          onClick={() => onTukar(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 transition hover:scale-110"
        >
          <Star
            className={`h-6 w-6 ${
              i <= (hover || nilai) ? "fill-amber-400 text-amber-400" : "text-fg-faint"
            }`}
          />
        </button>
      ))}
    </span>
  );
}

export function Butang({ children, onClick, jenis = "utama", className = "", disabled, ...rest }) {
  const kelasAsas =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
  const jenisKelas = {
    utama: "bg-primary text-white hover:bg-primary-light shadow-lg",
    kejayaan: "bg-accent text-white hover:bg-accent-light shadow-lg",
    kaca: "glass-soft text-fg hover:bg-white/15",
    bahaya: "bg-rose-600 text-white hover:bg-rose-500",
    hantu: "text-fg-muted hover:text-fg hover:bg-white/10",
  }[jenis];
  return (
    <button className={`${kelasAsas} ${jenisKelas} ${className}`} onClick={onClick} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}
