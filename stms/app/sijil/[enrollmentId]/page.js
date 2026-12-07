"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Award, Printer, ArrowLeft, GraduationCap, ShieldCheck, Ban } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Butang, SkeletonList } from "@/components/ui";
import { tarikhFmt } from "@/lib/utils";

export default function Sijil() {
  const { sesi, toast } = useApp();
  const { enrollmentId } = useParams();
  const router = useRouter();
  const [enr, setEnr] = useState(null);
  const [kursus, setKursus] = useState(null);
  const [lulusSemua, setLulusSemua] = useState(false);
  const [muat, setMuat] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const e = await api.butiranPendaftaran(enrollmentId);
        setEnr(e);
        const k = await api.butiranKursus(e.courseId);
        setKursus(k);
        // semak semua kuiz telah lulus
        const quizzes = k.modules.flatMap((m) => m.quizzes);
        let semua = quizzes.length > 0;
        for (const q of quizzes) {
          const att = await api.percubaanKuiz({ userId: e.userId, quizId: q.id });
          if (!att.some((a) => a.lulus)) {
            semua = false;
            break;
          }
        }
        setLulusSemua(semua);
      } catch (err) {
        toast(err.message, "ralat");
      } finally {
        setMuat(true);
      }
    })();
  }, [enrollmentId, toast]);

  if (!muat || !enr || !kursus) {
    return (
      <div className="mx-auto max-w-4xl p-4 py-10">
        <SkeletonList n={2} tinggi="h-72" />
      </div>
    );
  }

  const layak = enr.kemajuanPeratus === 100 && lulusSemua;

  return (
    <div className="mx-auto max-w-4xl p-4 py-8">
      {/* Bar kawalan (tidak dicetak) */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Butang jenis="kaca" onClick={() => router.push("/")}>
          <ArrowLeft className="h-4 w-4" /> Kembali ke Papan Pemuka
        </Butang>
        {layak && (
          <Butang jenis="kejayaan" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Muat Turun Sijil
          </Butang>
        )}
      </div>

      {!layak ? (
        <GlassCard className="flex flex-col items-center p-8 text-center">
          <Ban className="h-12 w-12 text-amber-400" />
          <h2 className="mt-3 text-lg font-bold text-fg">Sijil Belum Layak</h2>
          <p className="mt-2 max-w-md text-sm text-fg-muted">
            Sijil hanya dikeluarkan selepas kemajuan kursus mencapai 100% dan semua kuiz telah lulus.
            Kemajuan semasa anda: <b className="text-fg">{enr.kemajuanPeratus}%</b>.
            {!lulusSemua && " Sila luluskan semua kuiz terlebih dahulu."}
          </p>
          <a href={`/kursus/${enr.courseId}/belajar`} className="mt-4">
            <Butang jenis="utama">Teruskan Pembelajaran</Butang>
          </a>
        </GlassCard>
      ) : (
        /* Sijil */
        <div className="kawasan-cetak relative mx-auto aspect-[1.414/1] w-full rounded-2xl bg-white p-6 sm:p-10 text-[#12263f] shadow-2xl">
          {/* Bingkai hias */}
          <div className="absolute inset-3 rounded-xl border-4 border-double border-[#1F4E79]/70" />
          <div className="absolute inset-6 rounded-lg border border-[#c9a227]/60" />

          <div className="relative flex h-full flex-col items-center justify-between text-center">
            <div>
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1F4E79] text-white">
                <GraduationCap className="h-8 w-8" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#1F4E79]">Al Amin · Malaysia</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#5a7a9a]">
                Sistem Pengurusan Jurulatih Ringkas (STMS)
              </p>
            </div>

            <div>
              <p className="text-sm uppercase tracking-widest text-[#8a6d1d]">Sijil Penyiapan</p>
              <p className="mt-3 text-[11px] text-[#5a7a9a]">Dianugerahkan dengan bangga kepada</p>
              <p className="mt-2 font-serif text-3xl font-extrabold text-[#12263f] sm:text-4xl">
                {enr.namaPeserta}
              </p>
              <p className="mt-4 text-[11px] text-[#5a7a9a]">kerana telah berjaya menyiapkan kursus latihan</p>
              <p className="mt-1.5 max-w-xl font-serif text-lg font-bold text-[#1F4E79] sm:text-xl">
                {enr.tajukKursus}
              </p>
              <p className="mt-1 text-[10px] text-[#5a7a9a]">
                {kursus.tempohJam} jam pembelajaran · Tahap {kursus.tahap} · {kursus.jumlahModul} modul
              </p>
            </div>

            <div className="flex w-full items-end justify-between px-4 text-[9px] text-[#5a7a9a] sm:text-[10px]">
              <div className="text-left">
                <div className="mb-1 h-10 w-32 border-b border-[#12263f]/50" />
                <p className="font-semibold text-[#12263f]">Pentadbir STMS</p>
                <p>Al Amin, Malaysia</p>
              </div>
              <div className="flex flex-col items-center">
                <ShieldCheck className="mb-1 h-8 w-8 text-[#1F4E79]" />
                <p>Diluluskan pada {tarikhFmt(enr.tarikhDaftar)}</p>
                <p>ID Sijil: STMS-{String(enr.id).toUpperCase()}-{kursus.id.toUpperCase()}</p>
              </div>
              <div className="text-right">
                <div className="mb-1 h-10 w-32 border-b border-[#12263f]/50" />
                <p className="font-semibold text-[#12263f]">{kursus.trainer?.nama || "Jurulatih"}</p>
                <p>Jurulatih Kursus</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="no-print mt-4 text-center text-[11px] text-fg-faint">
        Nota: Butang "Muat Turun Sijil" membuka dialog cetakan — pilih "Simpan sebagai PDF" untuk menyimpan sijil.
      </p>
    </div>
  );
}
