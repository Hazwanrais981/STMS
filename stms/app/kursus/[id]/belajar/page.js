"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Clock,
  FileQuestion,
  Paperclip,
  Award,
  BookOpenCheck,
  FileText,
  Video,
  ExternalLink,
  StickyNote,
  Presentation,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import MaterialPralihat from "@/components/MaterialPralihat";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, ProgressBar, Butang, EmptyState, SkeletonList, Modal, StatusBadge } from "@/components/ui";
import { tarikhFmt } from "@/lib/utils";

const IKON_JENIS = {
  pdf: FileText,
  video: Video,
  slaid: Presentation,
  nota: StickyNote,
  pautan: ExternalLink,
};

export default function BilikBelajar() {
  const { sesi, toast, t } = useApp();
  const { id } = useParams();
  const router = useRouter();
  const [kursus, setKursus] = useState(null);
  const [pendaftaran, setPendaftaran] = useState(null);
  const [kemajuan, setKemajuan] = useState([]); // rekod progress
  const [pelajaranAktif, setPelajaranAktif] = useState(null);
  const [bahan, setBahan] = useState([]);
  const [bahanPilih, setBahanPilih] = useState(null);
  const [attempts, setAttempts] = useState([]);

  const muatAsas = useCallback(async () => {
    try {
      const k = await api.butiranKursus(id);
      setKursus(k);
      const enr = await api.senaraiPendaftaran({ userId: sesi.id, courseId: id });
      if (!enr.length) {
        toast("Anda belum mendaftar kursus ini.", "ralat");
        router.replace(`/kursus/${id}`);
        return;
      }
      setPendaftaran(enr[0]);
      const prog = await api.kemajuan(enr[0].id);
      setKemajuan(prog);
      // percubaan kuiz kursus ini
      const sen = [];
      for (const m of k.modules) {
        for (const q of m.quizzes) {
          const att = await api.percubaanKuiz({ userId: sesi.id, quizId: q.id });
          sen.push(...att);
        }
      }
      setAttempts(sen);
      // pilih pelajaran pertama yang belum selesai
      const selesaiSet = new Set(prog.filter((p) => p.selesai).map((p) => p.lessonId));
      let pertama = null;
      for (const m of k.modules) {
        const belum = m.lessons.find((l) => !selesaiSet.has(l.id));
        if (belum) {
          pertama = belum;
          break;
        }
      }
      setPelajaranAktif(pertama || k.modules[0]?.lessons[0] || null);
    } catch (e) {
      toast(e.message, "ralat");
    }
  }, [id, sesi, router, toast]);

  useEffect(() => {
    if (sesi) muatAsas();
  }, [sesi, muatAsas]);

  // muat bahan bagi pelajaran aktif
  useEffect(() => {
    if (!pelajaranAktif) return setBahan([]);
    api
      .senaraiBahan({ lessonId: pelajaranAktif.id })
      .then(setBahan)
      .catch(() => setBahan([]));
  }, [pelajaranAktif]);

  const selesaiSet = useMemo(
    () => new Set(kemajuan.filter((p) => p.selesai).map((p) => p.lessonId)),
    [kemajuan]
  );

  const tandakan = async (pelajaran, nilai) => {
    try {
      const enr = await api.tandakanPelajaran(pendaftaran.id, pelajaran.id, nilai);
      setPendaftaran(enr);
      const prog = await api.kemajuan(pendaftaran.id);
      setKemajuan(prog);
      if (enr.kemajuanPeratus === 100 && nilai) {
        toast("Tahniah! Anda telah menyiapkan keseluruhan kursus ini.", "kejayaan");
      }
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  // kuiz telah lulus?
  const kuizLulus = useMemo(() => {
    const m = {};
    attempts.forEach((a) => {
      if (a.lulus) m[a.quizId] = true;
    });
    return m;
  }, [attempts]);

  const semuaKuizLulus = useMemo(() => {
    if (!kursus) return false;
    const sen = kursus.modules.flatMap((m) => m.quizzes);
    return sen.length > 0 && sen.every((q) => kuizLulus[q.id]);
  }, [kursus, kuizLulus]);

  const bolehSijil = pendaftaran?.kemajuanPeratus === 100 && semuaKuizLulus;

  if (!kursus || !pendaftaran) {
    return (
      <AppShell tajuk="Bilik Belajar" peranan={["Peserta"]}>
        <SkeletonList n={2} tinggi="h-64" />
      </AppShell>
    );
  }

  return (
    <AppShell tajuk={`Bilik Belajar · ${kursus.tajuk}`} peranan={["Peserta"]}>
      <GlassCard className="mb-5 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-fg sm:text-lg">{kursus.tajuk}</h2>
          <div className="flex items-center gap-2">
            <StatusBadge status={pendaftaran.status} />
            {bolehSijil && (
              <a href={`/sijil/${pendaftaran.id}`}>
                <Butang jenis="kejayaan">
                  <Award className="h-4 w-4" /> Muat Turun Sijil
                </Butang>
              </a>
            )}
          </div>
        </div>
        <ProgressBar nilai={pendaftaran.kemajuanPeratus} label="Kemajuan keseluruhan" />
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Senarai pelajaran */}
        <div className="lg:col-span-1">
          <GlassCard className="p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
              <BookOpenCheck className="h-4 w-4 text-primary-light" /> Senarai Pelajaran
            </h3>
            <div className="max-h-[34rem] space-y-3 overflow-y-auto scroll-halus pr-1">
              {kursus.modules.map((m) => (
                <div key={m.id}>
                  <p className="mb-1.5 flex items-center gap-2 text-xs font-bold text-fg-muted">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-primary text-[10px] font-bold text-white">
                      {m.susunan}
                    </span>
                    {m.tajuk}
                  </p>
                  <div className="space-y-1">
                    {m.lessons.map((l) => {
                      const selesai = selesaiSet.has(l.id);
                      return (
                        <button
                          key={l.id}
                          onClick={() => setPelajaranAktif(l)}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                            pelajaranAktif?.id === l.id
                              ? "bg-primary/25 font-semibold text-fg"
                              : "text-fg-muted hover:bg-white/10 hover:text-fg"
                          }`}
                        >
                          {selesai ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-fg-faint" />
                          )}
                          <span className="min-w-0 flex-1 truncate">{l.tajuk}</span>
                          <span className="shrink-0 text-[10px] text-fg-faint">{l.tempohMinit}m</span>
                        </button>
                      );
                    })}
                    {m.quizzes.map((q) => (
                      <a
                        key={q.id}
                        href={`/kuiz/${q.id}`}
                        className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-primary-light transition hover:bg-white/10"
                      >
                        <FileQuestion className={`h-4 w-4 shrink-0 ${kuizLulus[q.id] ? "text-accent" : ""}`} />
                        <span className="min-w-0 flex-1 truncate">{q.tajuk}</span>
                        {kuizLulus[q.id] ? (
                          <span className="shrink-0 text-[10px] text-accent">Lulus</span>
                        ) : null}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Kandungan pelajaran aktif */}
        <div className="space-y-5 lg:col-span-2">
          {pelajaranAktif ? (
            <>
              <GlassCard className="p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-fg">{pelajaranAktif.tajuk}</h3>
                  <span className="inline-flex items-center gap-1 text-xs text-fg-faint">
                    <Clock className="h-3.5 w-3.5" /> {pelajaranAktif.tempohMinit} minit
                  </span>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-fg-muted">
                  {pelajaranAktif.kandungan}
                </p>
                <div className="mt-5">
                  {selesaiSet.has(pelajaranAktif.id) ? (
                    <Butang jenis="kaca" onClick={() => tandakan(pelajaranAktif, false)}>
                      Tanda sebagai belum selesai
                    </Butang>
                  ) : (
                    <Butang jenis="kejayaan" onClick={() => tandakan(pelajaranAktif, true)}>
                      <CheckCircle2 className="h-4 w-4" /> Tandakan Selesai
                    </Butang>
                  )}
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-fg">
                  <Paperclip className="h-4 w-4 text-primary-light" /> Bahan Bantu Pelajaran
                </h3>
                {bahan.length === 0 ? (
                  <EmptyState mesej="Tiada bahan untuk pelajaran ini" />
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {bahan.map((b) => {
                      const Ikon = IKON_JENIS[b.jenis] || FileText;
                      return (
                        <button
                          key={b.id}
                          onClick={() =>
                            b.jenis === "pautan"
                              ? window.open(b.url, "_blank", "noopener")
                              : setBahanPilih(b)
                          }
                          className="glass-hover glass-soft flex items-center gap-3 rounded-xl p-3 text-left"
                        >
                          <span className="chip-ikon flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                            <Ikon className="h-4 w-4 text-primary-light" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-fg">{b.tajuk}</span>
                            <span className="block text-[10px] text-fg-faint">
                              {b.jenis.toUpperCase()}
                              {b.saizKB ? ` · ${b.saizKB} KB` : ""}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </GlassCard>

              {/* Pralihat bahan dalam halaman */}
              {bahanPilih && bahanPilih.jenis !== "pautan" && (
                <GlassCard className="p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-fg">Pralihat: {bahanPilih.tajuk}</h3>
                    <Butang jenis="hantu" onClick={() => setBahanPilih(null)}>Tutup pralihat</Butang>
                  </div>
                  <MaterialPralihat bahan={bahanPilih} tinggi={300} />
                </GlassCard>
              )}
            </>
          ) : (
            <GlassCard className="p-6">
              <EmptyState mesej="Kursus ini tiada pelajaran lagi" />
            </GlassCard>
          )}
        </div>
      </div>

      {/* Modal pralihat penuh */}
      <Modal terbuka={!!bahanPilih && bahanPilih.jenis === "pautan"} onTutup={() => setBahanPilih(null)} tajuk={bahanPilih?.tajuk || ""}>
        <p className="text-sm text-fg-muted">Bahan ini membuka pautan luaran.</p>
      </Modal>
    </AppShell>
  );
}
