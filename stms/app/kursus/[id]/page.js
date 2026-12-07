"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Clock,
  Users2,
  GraduationCap,
  ChevronDown,
  PlayCircle,
  FileQuestion,
  CalendarDays,
  MapPin,
  Pencil,
  Award,
  ListChecks,
  Star,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import {
  GlassCard,
  TahapBadge,
  BintangPaparan,
  BintangInput,
  Butang,
  EmptyState,
  SkeletonList,
  StatusBadge,
  ProgressBar,
  Modal,
} from "@/components/ui";
import { tarikhFmt, gradienKursus } from "@/lib/utils";

export default function ButiranKursus() {
  const { sesi, toast, t } = useApp();
  const { id } = useParams();
  const [kursus, setKursus] = useState(null);
  const [sesiSen, setSesiSen] = useState([]);
  const [daftarSaya, setDaftarSaya] = useState([]);
  const [modulTerbuka, setModulTerbuka] = useState(null);
  const [bintang, setBintang] = useState(5);
  const [komen, setKomen] = useState("");
  const [hantarUlasanTerbuka, setHantarUlasanTerbuka] = useState(false);
  const [ralat, setRalat] = useState("");

  const muat = useCallback(async () => {
    try {
      setKursus(await api.butiranKursus(id));
    } catch (e) {
      setRalat(e.message);
    }
  }, [id]);

  useEffect(() => {
    muat();
    api.senaraiSesi({ courseId: id }).then(setSesiSen).catch(() => setSesiSen([]));
  }, [muat, id]);

  useEffect(() => {
    if (sesi?.peranan === "Peserta") {
      api.senaraiPendaftaran({ userId: sesi.id, courseId: id }).then(setDaftarSaya).catch(() => {});
    }
  }, [sesi, id]);

  const pendaftaran = daftarSaya[0] || null;
  const bolehUlasan = pendaftaran;

  const daftar = async () => {
    try {
      await api.daftarKursus(sesi.id, id);
      toast("Pendaftaran berjaya! Kursus kini berada dalam Kursus Saya.", "kejayaan");
      const d = await api.senaraiPendaftaran({ userId: sesi.id, courseId: id });
      setDaftarSaya(d);
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  const hantarUlasan = async () => {
    try {
      await api.hantarUlasan(id, sesi.id, bintang, komen);
      toast("Terima kasih! Penilaian anda telah direkodkan.", "kejayaan");
      setHantarUlasanTerbuka(false);
      setKomen("");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  if (ralat) {
    return (
      <AppShell tajuk="Butiran Kursus">
        <GlassCard className="p-6 text-center text-sm text-rose-400">
          Ralat: {ralat}
          <div className="mt-4">
            <a href="/kursus"><Butang jenis="kaca">Kembali ke Katalog</Butang></a>
          </div>
        </GlassCard>
      </AppShell>
    );
  }

  if (!kursus) {
    return (
      <AppShell tajuk="Butiran Kursus">
        <SkeletonList n={3} tinggi="h-48" />
      </AppShell>
    );
  }

  const bolehSunting =
    sesi?.peranan === "Pentadbir" ||
    (sesi?.peranan === "Jurulatih" && kursus.trainerId === sesi.trainerId);

  const sesiAkanDatang = sesiSen.filter((s) => s.tarikh >= new Date().toISOString().slice(0, 10));
  const jumlahPelajaran = kursus.modules.reduce((s, m) => s + m.lessons.length, 0);

  return (
    <AppShell tajuk={kursus.tajuk}>
      {/* Hero */}
      <GlassCard className="mb-5 overflow-hidden !p-0">
        <div className="relative h-32 w-full sm:h-40" style={{ background: gradienKursus(kursus.id) }}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_15%,rgba(255,255,255,0.3),transparent_55%)]" />
          <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
              {kursus.categoryNama}
            </span>
            <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
              {kursus.tahap}
            </span>
            {kursus.status === "draf" && (
              <span className="rounded-full bg-amber-500/80 px-3 py-1 text-xs font-bold text-white">Draf</span>
            )}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <h2 className="text-xl font-extrabold text-fg sm:text-2xl">{kursus.tajuk}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{kursus.penerangan}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-fg-muted">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-primary-light" /> Jurulatih: {kursus.trainer?.nama || "-"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary-light" /> {kursus.tempohJam} jam
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ListChecks className="h-4 w-4 text-primary-light" /> {kursus.modules.length} modul · {jumlahPelajaran} pelajaran
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users2 className="h-4 w-4 text-primary-light" /> {kursus.jumlahPeserta} peserta
            </span>
            <BintangPaparan nilai={kursus.ratingAvg} paparNilai />
            <span className="text-fg-faint">({kursus.ratingCount} ulasan)</span>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Kandungan kursus */}
        <div className="space-y-5 lg:col-span-2">
          <GlassCard className="p-4">
            <h3 className="mb-3 text-sm font-bold text-fg">Kandungan Kursus</h3>
            <div className="max-h-[32rem] space-y-2 overflow-y-auto scroll-halus pr-1">
              {kursus.modules.map((m, i) => {
                const terbuka = modulTerbuka === m.id || (modulTerbuka === null && i === 0);
                return (
                  <div key={m.id} className="glass-soft overflow-hidden rounded-xl">
                    <button
                      className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
                      onClick={() => setModulTerbuka(terbuka && modulTerbuka !== null ? null : m.id)}
                      aria-expanded={terbuka}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                        {m.susunan}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-fg">{m.tajuk}</span>
                      <span className="shrink-0 text-[10px] text-fg-faint">{m.lessons.length} pelajaran</span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-fg-muted transition ${terbuka ? "rotate-180" : ""}`} />
                    </button>
                    {terbuka && (
                      <div className="border-t border-white/10 px-3.5 py-2">
                        {m.lessons.map((l) => (
                          <div key={l.id} className="flex items-center gap-2.5 py-2 text-xs text-fg-muted">
                            <PlayCircle className="h-3.5 w-3.5 shrink-0 text-primary-light" />
                            <span className="min-w-0 flex-1 truncate text-fg">{l.tajuk}</span>
                            <span className="shrink-0 text-fg-faint">{l.tempohMinit} min</span>
                          </div>
                        ))}
                        {m.quizzes.map((q) => (
                          <a
                            key={q.id}
                            href={`/kuiz/${q.id}`}
                            className="mt-1 flex items-center gap-2.5 rounded-lg px-2 py-2 text-xs font-semibold text-primary-light transition hover:bg-white/10"
                          >
                            <FileQuestion className="h-3.5 w-3.5 shrink-0" />
                            <span className="min-w-0 flex-1 truncate">{q.tajuk}</span>
                            <span className="shrink-0 text-fg-faint">{q.jumlahSoalan} soalan</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {/* Ulasan */}
          <GlassCard className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-fg">Ulasan Peserta</h3>
              {bolehUlasan && (
                <Butang jenis="kaca" onClick={() => setHantarUlasanTerbuka(true)}>
                  <Star className="h-4 w-4" /> Nilai Kursus
                </Butang>
              )}
            </div>
            {kursus.reviews.length === 0 ? (
              <EmptyState mesej="Tiada ulasan lagi" subMesej="Jadilah yang pertama menilai kursus ini." />
            ) : (
              <div className="max-h-80 space-y-2 overflow-y-auto scroll-halus pr-1">
                {kursus.reviews.map((r) => (
                  <div key={r.id} className="glass-soft rounded-xl p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-fg">{r.namaPeserta}</span>
                      <span className="shrink-0 text-[10px] text-fg-faint">{tarikhFmt(r.tarikh)}</span>
                    </div>
                    <BintangPaparan nilai={r.bintang} paparNilai={false} kelasBintang="h-3.5 w-3.5" />
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{r.komen}</p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <GlassCard className="p-4">
            {sesi?.peranan === "Peserta" ? (
              pendaftaran ? (
                <div className="space-y-3">
                  <ProgressBar nilai={pendaftaran.kemajuanPeratus} label="Kemajuan Anda" />
                  <a href={`/kursus/${id}/belajar`} className="block">
                    <Butang jenis="utama" className="w-full">Masuk Bilik Belajar</Butang>
                  </a>
                  {pendaftaran.kemajuanPeratus === 100 && (
                    <a href={`/sijil/${pendaftaran.id}`} className="block">
                      <Butang jenis="kejayaan" className="w-full">
                        <Award className="h-4 w-4" /> Muat Turun Sijil
                      </Butang>
                    </a>
                  )}
                </div>
              ) : kursus.status === "terbit" ? (
                <Butang jenis="kejayaan" className="w-full" onClick={daftar}>Daftar Kursus Ini</Butang>
              ) : (
                <p className="text-center text-xs text-fg-muted">Kursus ini belum diterbitkan.</p>
              )
            ) : (
              <div className="space-y-2 text-center">
                <p className="text-xs text-fg-muted">Status kursus:</p>
                <div className="flex justify-center"><StatusBadge status={kursus.status} /></div>
              </div>
            )}
            {bolehSunting && (
              <a href={`/kursus/${id}/sunting`} className="mt-3 block">
                <Butang jenis="kaca" className="w-full">
                  <Pencil className="h-4 w-4" /> Sunting Kursus
                </Butang>
              </a>
            )}
          </GlassCard>

          <GlassCard className="p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
              <CalendarDays className="h-4 w-4 text-primary-light" /> Sesi Latihan
            </h3>
            {sesiAkanDatang.length === 0 ? (
              <EmptyState mesej="Tiada sesi dijadualkan" />
            ) : (
              <div className="space-y-2">
                {sesiAkanDatang.slice(0, 4).map((s) => (
                  <div key={s.id} className="glass-soft rounded-xl p-3">
                    <p className="text-xs font-bold text-fg">{tarikhFmt(s.tarikh)}</p>
                    <p className="mt-0.5 text-[11px] text-fg-muted">{s.masaMula}–{s.masaTamat} · kapasiti {s.kapasiti}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-fg-muted">
                      <MapPin className="h-3 w-3" /> {s.lokasi}
                    </p>
                  </div>
                ))}
                <a href="/jadual" className="block text-center text-xs font-semibold text-primary-light hover:underline">
                  Lihat jadual penuh →
                </a>
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-4">
            <h3 className="mb-2 text-sm font-bold text-fg">Maklumat Ringkas</h3>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Kategori</dt>
                <dd className="truncate font-semibold text-fg">{kursus.categoryNama}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Tahap</dt>
                <dd className="font-semibold text-fg">{kursus.tahap}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Tempoh</dt>
                <dd className="font-semibold text-fg">{kursus.tempohJam} jam</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Tarikh diterbitkan</dt>
                <dd className="font-semibold text-fg">{tarikhFmt(kursus.tarikhCipta)}</dd>
              </div>
            </dl>
          </GlassCard>
        </div>
      </div>

      {/* Modal hantar ulasan */}
      <Modal terbuka={hantarUlasanTerbuka} onTutup={() => setHantarUlasanTerbuka(false)} tajuk="Nilai Kursus Ini" lebar="max-w-md">
        <div className="space-y-4">
          <p className="text-sm text-fg-muted">Kongsi pengalaman anda membantu peserta lain.</p>
          <div>
            <p className="mb-2 text-xs font-semibold text-fg-muted">Bintang penilaian:</p>
            <BintangInput nilai={bintang} onTukar={setBintang} />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-fg-muted">Ulasan anda:</p>
            <textarea
              className="glass-input min-h-24"
              placeholder="Tulis ulasan anda di sini…"
              value={komen}
              onChange={(e) => setKomen(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Butang jenis="kaca" onClick={() => setHantarUlasanTerbuka(false)}>Batal</Butang>
            <Butang jenis="utama" onClick={hantarUlasan} disabled={!bintang}>Hantar Penilaian</Butang>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
