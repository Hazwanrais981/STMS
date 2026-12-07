"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, BarChart3, Table2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import { BarCarta } from "@/components/Charts";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, EmptyState, SkeletonList, StatusBadge, Butang } from "@/components/ui";
import { muatTurunCSV, persenFmt } from "@/lib/utils";

export default function Laporan() {
  const { sesi, toast, t } = useApp();
  const [laporan, setLaporan] = useState(null);
  const [ralat, setRalat] = useState("");

  const muat = useCallback(async () => {
    try {
      // Jurulatih hanya melihat kursusnya; Pentadbir semua
      const f = sesi?.peranan === "Jurulatih" ? { trainerId: sesi.trainerId } : {};
      setLaporan(await api.laporan(f.trainerId));
    } catch (e) {
      setRalat(e.message);
    }
  }, [sesi]);

  useEffect(() => {
    if (sesi) muat();
  }, [sesi, muat]);

  const eksportCSV = () => {
    if (!laporan?.length) return toast("Tiada data untuk dieksport.", "ralat");
    const baris = laporan.map((l) => ({
      Kursus: l.tajuk,
      Status: l.status,
      Jurulatih: l.trainerNama,
      "Bilangan Peserta": l.bilPeserta,
      "Selesai": l.bilSelesai,
      "Kadar Penyiapan (%)": l.kadarPenyiapan,
      "Markah Kuiz Purata": l.markahPurata,
      "Penilaian Purata (bintang)": l.penilaian,
    }));
    muatTurunCSV("laporan-stms-alamin.csv", baris);
    toast("Fail CSV telah dimuat turun.", "kejayaan");
  };

  const dataCarta = useMemo(
    () =>
      (laporan || []).map((l) => ({
        tajuk: l.tajuk.length > 20 ? l.tajuk.slice(0, 20) + "…" : l.tajuk,
        peserta: l.bilPeserta,
        penyiapan: l.kadarPenyiapan,
        markah: l.markahPurata,
      })),
    [laporan]
  );

  return (
    <AppShell tajuk={t("nav.laporan")} peranan={["Pentadbir", "Jurulatih"]}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-muted">
          {sesi?.peranan === "Jurulatih"
            ? "Laporan kursus di bawah kendalian anda."
            : "Laporan keseluruhan semua kursus."}
        </p>
        <Butang jenis="kejayaan" onClick={eksportCSV}>
          <Download className="h-4 w-4" /> Eksport CSV
        </Butang>
      </div>

      {ralat && <GlassCard className="mb-4 p-4 text-sm text-rose-400">Ralat: {ralat}</GlassCard>}

      {!laporan ? (
        <SkeletonList n={3} tinggi="h-48" />
      ) : laporan.length === 0 ? (
        <GlassCard className="rounded-2xl">
          <EmptyState mesej="Tiada kursus untuk dilaporkan" />
        </GlassCard>
      ) : (
        <div className="space-y-5">
          {/* Carta ringkas */}
          <div className="grid gap-4 lg:grid-cols-2">
            <BarCarta data={dataCarta} kunciX="tajuk" kunciY="peserta" labelY="Peserta" namaKunci="Bilangan Peserta Setiap Kursus" />
            <BarCarta data={dataCarta} kunciX="tajuk" kunciY="penyiapan" labelY="Peratus (%)" namaKunci="Kadar Penyiapan (%) Setiap Kursus" />
          </div>

          {/* Jadual terperinci */}
          <GlassCard className="p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
              <Table2 className="h-4 w-4 text-primary-light" /> Jadual Laporan Terperinci
            </h3>
            <div className="overflow-x-auto scroll-halus">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/15 text-[10px] uppercase tracking-wide text-fg-faint">
                    <th className="px-3 py-2.5">Kursus</th>
                    <th className="px-3 py-2.5">Jurulatih</th>
                    <th className="px-3 py-2.5 text-center">Peserta</th>
                    <th className="px-3 py-2.5 text-center">Kadar Penyiapan</th>
                    <th className="px-3 py-2.5 text-center">Markah Kuiz Purata</th>
                    <th className="px-3 py-2.5 text-center">Penilaian</th>
                  </tr>
                </thead>
                <tbody>
                  {laporan.map((l) => (
                    <tr key={l.courseId} className="border-b border-white/8 transition hover:bg-white/5">
                      <td className="px-3 py-3">
                        <a href={`/kursus/${l.courseId}`} className="font-bold text-fg hover:text-primary-light">
                          {l.tajuk}
                        </a>
                        <div className="mt-0.5"><StatusBadge status={l.status} /></div>
                      </td>
                      <td className="px-3 py-3 text-fg-muted">{l.trainerNama}</td>
                      <td className="px-3 py-3 text-center font-bold text-fg">{l.bilPeserta}</td>
                      <td className="px-3 py-3 text-center">
                        <span className={`font-bold ${l.kadarPenyiapan >= 60 ? "text-accent" : "text-amber-400"}`}>
                          {persenFmt(l.kadarPenyiapan)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center font-semibold text-fg">{l.markahPurata || "-"}</td>
                      <td className="px-3 py-3 text-center text-amber-400">
                        {l.penilaian ? "★ " + l.penilaian.toFixed(1) : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}
    </AppShell>
  );
}
