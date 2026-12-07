"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ClipboardCheck, CheckCircle2, XCircle, Clock, MapPin, Save, UserCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Avatar, Butang, EmptyState, SkeletonList, StatusBadge, ProgressBar } from "@/components/ui";
import { tarikhFmt } from "@/lib/utils";

const PILIHAN = ["hadir", "lewat", "tidak hadir"];

export default function KehadiranSesi() {
  const { sesi, toast, t } = useApp();
  const { sessionId } = useParams();
  const router = useRouter();
  const [sesiDetail, setSesiDetail] = useState(null);
  const [status, setStatus] = useState({}); // userId -> status
  const [menyimpan, setMenyimpan] = useState(false);
  const [ralat, setRalat] = useState("");

  const muat = useCallback(async () => {
    try {
      const d = await api.butiranSesi(sessionId);
      setSesiDetail(d);
      const m = {};
      d.peserta.forEach((p) => (m[p.userId] = p.statusKehadiran || ""));
      setStatus(m);
    } catch (e) {
      setRalat(e.message);
    }
  }, [sessionId]);

  useEffect(() => {
    muat();
  }, [muat]);

  const simpan = async () => {
    setMenyimpan(true);
    try {
      const rekod = Object.entries(status)
        .filter(([userId, st]) => st)
        .map(([userId, st]) => ({ userId, status: st }));
      if (rekod.length === 0) {
        toast("Tandakan kehadiran sekurang-kurangnya seorang peserta.", "ralat");
        return;
      }
      await api.simpanKehadiran(sessionId, rekod);
      toast("Rekod kehadiran telah disimpan.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    } finally {
      setMenyimpan(false);
    }
  };

  if (ralat) {
    return (
      <AppShell tajuk="Kehadiran" peranan={["Jurulatih", "Pentadbir"]}>
        <GlassCard className="p-6 text-center text-sm text-rose-400">Ralat: {ralat}</GlassCard>
      </AppShell>
    );
  }

  if (!sesiDetail) {
    return (
      <AppShell tajuk="Kehadiran" peranan={["Jurulatih", "Pentadbir"]}>
        <SkeletonList n={2} tinggi="h-52" />
      </AppShell>
    );
  }

  const bilHadir = Object.values(status).filter((s) => s === "hadir").length;
  const bilLewat = Object.values(status).filter((s) => s === "lewat").length;
  const bilTidak = Object.values(status).filter((s) => s === "tidak hadir").length;

  return (
    <AppShell tajuk="Rekod Kehadiran" peranan={["Jurulatih", "Pentadbir"]}>
      {/* Maklumat sesi */}
      <GlassCard className="mb-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-fg sm:text-lg">{sesiDetail.tajukKursus}</h2>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-fg-muted">
              <Clock className="h-3.5 w-3.5" /> {tarikhFmt(sesiDetail.tarikh)} · {sesiDetail.masaMula}–{sesiDetail.masaTamat}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-fg-muted">
              <MapPin className="h-3.5 w-3.5" /> {sesiDetail.lokasi} · Jurulatih: {sesiDetail.trainerNama}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StatusBadge status={sesiDetail.tarikh < new Date().toISOString().slice(0, 10) ? "selesai" : "akan datang"} />
            <Butang jenis="kaca" onClick={() => router.push("/jadual")}>
              Kembali ke Jadual
            </Butang>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
          <div className="glass-soft rounded-xl p-2.5">
            <p className="text-lg font-extrabold text-accent">{bilHadir}</p>
            <p className="text-fg-faint">Hadir</p>
          </div>
          <div className="glass-soft rounded-xl p-2.5">
            <p className="text-lg font-extrabold text-amber-400">{bilLewat}</p>
            <p className="text-fg-faint">Lewat</p>
          </div>
          <div className="glass-soft rounded-xl p-2.5">
            <p className="text-lg font-extrabold text-rose-400">{bilTidak}</p>
            <p className="text-fg-faint">Tidak Hadir</p>
          </div>
        </div>
      </GlassCard>

      {/* Senarai peserta */}
      <GlassCard className="p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
          <ClipboardCheck className="h-4 w-4 text-primary-light" /> Peserta Berdaftar ({sesiDetail.peserta.length})
        </h3>
        {sesiDetail.peserta.length === 0 ? (
          <EmptyState mesej="Tiada peserta berdaftar untuk kursus ini" ikon={UserCheck} />
        ) : (
          <div className="space-y-2">
            {sesiDetail.peserta.map((p) => (
              <div key={p.userId} className="glass-soft flex flex-wrap items-center gap-3 rounded-xl p-3">
                <Avatar nama={p.nama} id={p.userId} saiz="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-fg">{p.nama}</p>
                  <p className="truncate text-[10px] text-fg-faint">{p.emel}</p>
                  <div className="mt-1 max-w-40">
                    <ProgressBar nilai={p.kemajuanPeratus} />
                  </div>
                </div>
                <div className="flex gap-1.5" role="group" aria-label={`Kehadiran ${p.nama}`}>
                  {PILIHAN.map((pilihan) => {
                    const dipilih = status[p.userId] === pilihan;
                    return (
                      <button
                        key={pilihan}
                        onClick={() => setStatus((s) => ({ ...s, [p.userId]: dipilih ? "" : pilihan }))}
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                          dipilih
                            ? pilihan === "hadir"
                              ? "bg-accent text-white"
                              : pilihan === "lewat"
                                ? "bg-amber-500 text-white"
                                : "bg-rose-600 text-white"
                            : "glass-soft text-fg-muted hover:text-fg"
                        }`}
                        aria-pressed={dipilih}
                      >
                        {pilihan === "hadir" && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {pilihan === "lewat" && <Clock className="h-3.5 w-3.5" />}
                        {pilihan === "tidak hadir" && <XCircle className="h-3.5 w-3.5" />}
                        {pilihan === "tidak hadir" ? "T. Hadir" : pilihan}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 flex justify-end">
          <Butang jenis="kejayaan" onClick={simpan} disabled={menyimpan}>
            <Save className="h-4 w-4" /> {menyimpan ? "Menyimpan…" : "Simpan Kehadiran"}
          </Butang>
        </div>
      </GlassCard>
    </AppShell>
  );
}
