"use client";
import { Clock, Users2, ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import { GlassCard, TahapBadge, BintangPaparan, ProgressBar, Butang, StatusBadge } from "@/components/ui";
import { gradienKursus } from "@/lib/utils";

export default function CourseCard({
  kursus,
  pendaftaran = null,
  onDaftar,
  onTarikDiri,
  bolehDaftar = false,
}) {
  const url = `/kursus/${kursus.id}`;
  return (
    <GlassCard className="flex flex-col overflow-hidden !p-0" hover={false}>
      <a href={url} className="relative block h-28 w-full sm:h-32" aria-label={`Buka ${kursus.tajuk}`}>
        <div
          className="absolute inset-0"
          style={{ background: gradienKursus(kursus.id) }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.25),transparent_60%)]" />
        </div>
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
            {kursus.tahap}
          </span>
          {kursus.status === "draf" && (
            <span className="rounded-full bg-amber-500/80 px-2.5 py-0.5 text-[11px] font-bold text-white">Draf</span>
          )}
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-black/35 px-2.5 py-0.5 text-[11px] text-white backdrop-blur-sm">
          {kursus.tempohJam} jam
        </div>
      </a>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <a href={url} className="min-w-0">
            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-fg hover:text-primary-light sm:text-[15px]">
              {kursus.tajuk}
            </h3>
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-muted">
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5" /> {kursus.trainerNama}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users2 className="h-3.5 w-3.5" /> {kursus.jumlahPeserta} peserta
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {kursus.jumlahModul} modul
          </span>
        </div>
        <div className="flex items-center justify-between">
          <BintangPaparan nilai={kursus.ratingAvg} paparNilai />
          <span className="text-[11px] text-fg-faint">{kursus.categoryNama}</span>
        </div>

        {pendaftaran ? (
          <>
            <ProgressBar nilai={pendaftaran.kemajuanPeratus} label="Kemajuan" />
            <div className="flex items-center gap-2">
              <a href={`${url}/belajar`} className="flex-1">
                <Butang jenis="utama" className="w-full">
                  {pendaftaran.kemajuanPeratus === 100 ? <CheckCircle2 className="h-4 w-4" /> : null}
                  {pendaftaran.kemajuanPeratus === 100 ? "Selesai · Lihat" : "Terus Belajar"}
                  <ArrowRight className="h-4 w-4" />
                </Butang>
              </a>
              {onTarikDiri && bolehDaftar && (
                <Butang jenis="hantu" onClick={() => onTarikDiri(pendaftaran)} title="Tarik diri">
                  Tarik Diri
                </Butang>
              )}
            </div>
          </>
        ) : bolehDaftar ? (
          <div className="mt-auto flex items-center gap-2">
            {kursus.status === "terbit" ? (
              <Butang jenis="kejayaan" className="flex-1" onClick={() => onDaftar(kursus)}>
                Daftar
              </Butang>
            ) : (
              <Butang jenis="kaca" className="flex-1" disabled>
                Belum Diterbitkan
              </Butang>
            )}
            <a href={url} className="glass-soft flex h-9 w-9 items-center justify-center rounded-xl text-fg-muted hover:text-fg" aria-label="Butiran">
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ) : (
          <a href={url} className="mt-auto">
            <Butang jenis="kaca" className="w-full justify-between">
              Butiran Kursus <ArrowRight className="h-4 w-4" />
            </Butang>
          </a>
        )}
      </div>
    </GlassCard>
  );
}
