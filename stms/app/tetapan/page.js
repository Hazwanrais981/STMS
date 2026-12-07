"use client";
import { useState } from "react";
import { Settings2, RotateCcw, Sun, Moon, Globe2, User2, Info, ShieldAlert } from "lucide-react";
import AppShell from "@/components/AppShell";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Butang, ConfirmModal, Avatar, Badge } from "@/components/ui";

const DEMO = [
  { emel: "admin@alamin.my", peranan: "Pentadbir", nama: "Ahmad Farid Osman" },
  { emel: "jurulatih@alamin.my", peranan: "Jurulatih", nama: "Faizal Rahman" },
  { emel: "peserta@alamin.my", peranan: "Peserta", nama: "Siti Zahra Mohd Ali" },
];

export default function Tetapan() {
  const { sesi, tema, setTema, bahasa, setBahasa, t, toast } = useApp();
  const [konf, setKonf] = useState(false);
  const [mengosong, setMengosong] = useState(false);

  const setSemula = async () => {
    setMengosong(true);
    try {
      await api.setSemulaDemo();
      toast("Data demo telah diset semula kepada keadaan asal. Muat semula halaman untuk melihat data baharu.", "kejayaan");
    } catch (e) {
      toast(e.message, "ralat");
    } finally {
      setMengosong(false);
    }
  };

  return (
    <AppShell tajuk={t("nav.tetapan")}>
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Profil */}
        <GlassCard className="p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-fg">
            <User2 className="h-4 w-4 text-primary-light" /> Profil Saya
          </h3>
          <div className="flex items-center gap-4">
            <Avatar nama={sesi?.nama} id={sesi?.id} saiz="xl" />
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-fg">{sesi?.nama}</p>
              <p className="truncate text-xs text-fg-muted">{sesi?.emel}</p>
              <div className="mt-1.5">
                <Badge className="bg-primary/25 text-primary-light">{t(`peranan.${sesi?.peranan}`)}</Badge>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-1.5 text-xs text-fg-muted">
            <p> ID Pengguna: <span className="font-semibold text-fg">{sesi?.id}</span></p>
            {sesi?.trainerId && (
              <p>ID Jurulatih: <span className="font-semibold text-fg">{sesi.trainerId}</span></p>
            )}
          </div>
        </GlassCard>

        {/* Rupa & bahasa */}
        <GlassCard className="p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-fg">
            <Settings2 className="h-4 w-4 text-primary-light" /> Rupa & Bahasa
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-fg-muted">
                {tema === "gelap" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                {t("top.temaGelap")} / {t("top.temaCerah")}
              </div>
              <Butang jenis="kaca" onClick={() => setTema(tema === "gelap" ? "cerah" : "gelap")}>
                {tema === "gelap" ? t("top.temaCerah") : t("top.temaGelap")}
              </Butang>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-fg-muted">
                <Globe2 className="h-4 w-4" /> Bahasa (BM / EN)
              </div>
              <div className="flex gap-1">
                {["bm", "en"].map((b) => (
                  <button
                    key={b}
                    onClick={() => setBahasa(b)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold uppercase transition ${
                      bahasa === b ? "bg-primary text-white" : "glass-soft text-fg-muted hover:text-fg"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-fg-faint">
              Tetapan rupa dan bahasa disimpan dalam pelayar anda dan diterapkan serta-merta.
            </p>
          </div>
        </GlassCard>

        {/* Data demo */}
        <GlassCard className="p-5 lg:col-span-2">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-fg">
            <RotateCcw className="h-4 w-4 text-amber-400" /> Set Semula Data Demo
          </h3>
          <p className="mb-4 max-w-2xl text-xs leading-relaxed text-fg-muted">
            Tindakan ini akan memulihkan keseluruhan pangkalan data demo (pengguna, kursus, kuiz,
            pendaftaran, kehadiran, ulasan) kepada data benih asal. Sebarang perubahan yang anda
            buat — termasuk pendaftaran baharu, markah kuiz dan kehadiran — akan dipadam.
          </p>
          <Butang jenis="bahaya" onClick={() => setKonf(true)} disabled={mengosong}>
            <RotateCcw className="h-4 w-4" /> Set Semula Data Demo
          </Butang>

          <div className="mt-5 border-t border-white/15 pt-4">
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-fg">
              <Info className="h-3.5 w-3.5 text-primary-light" /> Akaun Demo (kata laluan: Demo@1234)
            </h4>
            <div className="grid gap-2 sm:grid-cols-3">
              {DEMO.map((d) => (
                <div key={d.emel} className="glass-soft rounded-xl p-3">
                  <p className="text-xs font-bold text-fg">{d.nama}</p>
                  <p className="text-[10px] text-fg-faint">{d.emel}</p>
                  <p className="mt-1 text-[10px] font-semibold text-primary-light">{t(`peranan.${d.peranan}`)}</p>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Nota peranan */}
        <GlassCard className="p-5 lg:col-span-2">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-fg">
            <ShieldAlert className="h-4 w-4 text-primary-light" /> Kawalan Akses Peranan
          </h3>
          <div className="grid gap-2 text-xs text-fg-muted sm:grid-cols-3">
            <div className="glass-soft rounded-xl p-3">
              <p className="mb-1 font-bold text-fg">Pentadbir</p>
              <p>Urus semua kursus, jurulatih, laporan, jadual, kehadiran dan tetapan.</p>
            </div>
            <div className="glass-soft rounded-xl p-3">
              <p className="mb-1 font-bold text-fg">Jurulatih</p>
              <p>Urus kursus miliknya, bahan, kuiz, jadual, kehadiran dan laporan sendiri.</p>
            </div>
            <div className="glass-soft rounded-xl p-3">
              <p className="mb-1 font-bold text-fg">Peserta</p>
              <p>Daftar kursus, belajar, kuiz, sijil, jadual, bahan dan ulasan.</p>
            </div>
          </div>
        </GlassCard>
      </div>

      <ConfirmModal
        terbuka={konf}
        onTutup={() => setKonf(false)}
        onSahkan={setSemula}
        tajuk="Sahkan Set Semula"
        mesej="Adakah anda pasti mahu mengosongkan semua perubahan dan memulihkan data demo asal? Tindakan ini tidak boleh diundur."
        labelButang="Set Semula"
        butangBahaya
      />
    </AppShell>
  );
}
