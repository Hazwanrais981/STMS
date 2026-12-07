"use client";
import { useEffect, useState } from "react";
import {
  Users2,
  BookOpen,
  GraduationCap,
  TrendingUp,
  Clock,
  Target,
  CalendarDays,
  MapPin,
  Award,
  ArrowRight,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/services/api";
import { useApp } from "@/lib/app-context";
import { StatCard, GlassCard, SkeletonList, EmptyState, ProgressBar, Butang, StatusBadge } from "@/components/ui";
import { BarCarta } from "@/components/Charts";
import { tarikhFmt } from "@/lib/utils";

export default function PapanPemuka() {
  const { sesi, t } = useApp();
  const [data, setData] = useState(null);
  const [ralat, setRalat] = useState("");

  useEffect(() => {
    if (!sesi) return;
    api
      .papanPemuka(sesi.id)
      .then(setData)
      .catch((e) => setRalat(e.message));
  }, [sesi]);

  const ucapan = () => {
    const jam = new Date().getHours();
    if (jam < 12) return "Selamat pagi";
    if (jam < 16) return "Selamat tengah hari";
    return "Selamat petang";
  };

  return (
    <AppShell tajuk={t("nav.papan")}>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold text-fg sm:text-2xl">
          {ucapan()}, {sesi?.nama?.split(" ")[0]}!
        </h2>
        <p className="text-sm text-fg-muted">
          {data?.peranan === "Pentadbir" && "Ringkasan keseluruhan sistem latihan AI Al Amin."}
          {data?.peranan === "Jurulatih" && "Ringkasan kursus dan peserta di bawah kendalian anda."}
          {data?.peranan === "Peserta" && "Ringkasan pembelajaran anda di STMS Al Amin."}
          {!data && "Sedang memuatkan papan pemuka…"}
        </p>
      </div>

      {ralat && (
        <GlassCard className="mb-4 p-4 text-sm text-rose-400">Ralat: {ralat}</GlassCard>
      )}

      {!data ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass h-24 animate-pulse rounded-2xl" />
            ))}
          </div>
          <SkeletonList n={2} tinggi="h-40" />
        </div>
      ) : data.peranan === "Pentadbir" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard ikon={Users2} label="Jumlah Peserta" nilai={data.jumlahPeserta} />
            <StatCard ikon={BookOpen} label="Kursus Aktif" nilai={data.kursusAktif} />
            <StatCard ikon={GraduationCap} label="Jurulatih" nilai={data.jumlahJurulatih} />
            <StatCard ikon={TrendingUp} label="Kadar Penyiapan" nilai={`${data.kadarPenyiapan}%`} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BarCarta data={data.pendaftaranPerKursus} kunciX="tajuk" kunciY="bil" labelY="Pendaftaran" namaKunci="Pendaftaran Setiap Kursus" />
            </div>
            <GlassCard className="p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
                <CalendarDays className="h-4 w-4 text-primary-light" /> Sesi Akan Datang
              </h3>
              <div className="max-h-64 space-y-2 overflow-y-auto scroll-halus">
                {data.sesiAkanDatang.length === 0 && <EmptyState mesej="Tiada sesi akan datang" />}
                {data.sesiAkanDatang.map((s) => (
                  <div key={s.id} className="glass-soft rounded-xl p-3">
                    <p className="truncate text-xs font-bold text-fg">{s.tajukKursus}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-fg-muted">
                      <Clock className="h-3 w-3" /> {tarikhFmt(s.tarikh)} · {s.masaMula}–{s.masaTamat}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-fg-muted">
                      <MapPin className="h-3 w-3" /> {s.lokasi}
                    </p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      ) : data.peranan === "Jurulatih" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard ikon={BookOpen} label="Kursus Saya" nilai={data.jumlahKursus} />
            <StatCard ikon={Users2} label="Peserta Saya" nilai={data.jumlahPeserta} />
            <StatCard ikon={Target} label="Markah Kuiz Purata" nilai={data.markahPurata} />
            <StatCard ikon={TrendingUp} label="Kadar Penyiapan" nilai={`${data.kadarPenyiapan}%`} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BarCarta data={data.pendaftaranPerKursus} kunciX="tajuk" kunciY="bil" labelY="Peserta" namaKunci="Peserta Setiap Kursus Saya" />
            </div>
            <GlassCard className="p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
                <CalendarDays className="h-4 w-4 text-primary-light" /> Sesi Saya Akan Datang
              </h3>
              <div className="max-h-64 space-y-2 overflow-y-auto scroll-halus">
                {data.sesiAkanDatang.length === 0 && <EmptyState mesej="Tiada sesi akan datang" />}
                {data.sesiAkanDatang.map((s) => (
                  <a key={s.id} href={`/kehadiran/${s.id}`} className="glass-hover glass-soft block rounded-xl p-3">
                    <p className="truncate text-xs font-bold text-fg">{s.tajukKursus}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-fg-muted">
                      <Clock className="h-3 w-3" /> {tarikhFmt(s.tarikh)} · {s.masaMula}–{s.masaTamat}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-fg-muted">
                      <MapPin className="h-3 w-3" /> {s.lokasi}
                    </p>
                  </a>
                ))}
              </div>
              <a href="/jadual">
                <Butang jenis="kaca" className="mt-3 w-full">
                  Buka Jadual <ArrowRight className="h-4 w-4" />
                </Butang>
              </a>
            </GlassCard>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard ikon={BookOpen} label="Kursus Saya" nilai={data.jumlahKursus} />
            <StatCard ikon={TrendingUp} label="Kemajuan Purata" nilai={`${data.kemajuanPurata}%`} />
            <StatCard ikon={Target} label="Markah Kuiz Purata" nilai={data.markahPurata} />
            <StatCard ikon={CalendarDays} label="Sesi Akan Datang" nilai={data.sesiAkanDatang.length} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <BarCarta data={data.kemajuanPerKursus} kunciX="tajuk" kunciY="peratus" labelY="Peratus (%)" namaKunci="Kemajuan Kursus Saya" tinggi={data.kemajuanPerKursus.length > 3 ? 300 : 220} />
            </div>
            <GlassCard className="p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
                <CalendarDays className="h-4 w-4 text-primary-light" /> Sesi Akan Datang
              </h3>
              <div className="max-h-64 space-y-2 overflow-y-auto scroll-halus">
                {data.sesiAkanDatang.length === 0 && <EmptyState mesej="Tiada sesi akan datang" />}
                {data.sesiAkanDatang.map((s) => (
                  <div key={s.id} className="glass-soft rounded-xl p-3">
                    <p className="truncate text-xs font-bold text-fg">{s.tajukKursus}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-fg-muted">
                      <Clock className="h-3 w-3" /> {tarikhFmt(s.tarikh)} · {s.masaMula}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-fg-muted">
                      <MapPin className="h-3 w-3" /> {s.lokasi}
                    </p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          <GlassCard className="p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
              <Award className="h-4 w-4 text-amber-400" /> Kursus Saya
            </h3>
            <div className="max-h-72 space-y-3 overflow-y-auto scroll-halus">
              {data.kemajuanPerKursus.length === 0 && (
                <EmptyState mesej="Anda belum mendaftar sebarang kursus" subMesej="Layari halaman Kursus untuk mendaftar." />
              )}
              {data.kemajuanPerKursus.map((k) => (
                <div key={k.enrollmentId} className="glass-soft rounded-xl p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-fg">{k.tajuk}</p>
                    <StatusBadge status={k.status} />
                  </div>
                  <ProgressBar nilai={k.peratus} />
                  {k.peratus === 100 && (
                    <a href={`/sijil/${k.enrollmentId}`} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-accent-light hover:underline">
                      <Award className="h-3.5 w-3.5" /> Muat Turun Sijil
                    </a>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </AppShell>
  );
}
