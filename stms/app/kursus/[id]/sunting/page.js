"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Save,
  Globe,
  FileQuestion,
  Paperclip,
  RotateCcw,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Butang, EmptyState, SkeletonList, ConfirmModal, Modal, StatusBadge } from "@/components/ui";

const JENIS_BAHAN = ["slaid", "video", "nota", "pautan", "pdf"];

export default function SuntingKursus() {
  const { sesi, toast, t } = useApp();
  const { id } = useParams();
  const router = useRouter();
  const [kursus, setKursus] = useState(null);
  const [borang, setBorang] = useState(null);
  const [kategoriSen, setKategoriSen] = useState([]);
  const [trainerSen, setTrainerSen] = useState([]);
  const [modulBaru, setModulBaru] = useState("");
  const [modulSunting, setModulSunting] = useState(null);
  const [pelajaranBaru, setPelajaranBaru] = useState(null); // { moduleId, tajuk, kandungan, tempohMinit }
  const [pelajaranSunting, setPelajaranSunting] = useState(null);
  const [kuizBaru, setKuizBaru] = useState(null); // { moduleId, tajuk, markahLulus, maksPercubaan }
  const [bahanBaru, setBahanBaru] = useState(null); // { lessonId, ... }
  const [padamKonf, setPadamKonf] = useState(null);
  const [menyimpan, setMenyimpan] = useState(false);

  const muat = useCallback(async () => {
    try {
      const k = await api.butiranKursus(id);
      setKursus(k);
      setBorang({
        tajuk: k.tajuk,
        penerangan: k.penerangan,
        categoryId: k.categoryId,
        tahap: k.tahap,
        tempohJam: k.tempohJam,
        trainerId: k.trainerId,
        status: k.status,
      });
    } catch (e) {
      toast(e.message, "ralat");
    }
  }, [id, toast]);

  useEffect(() => {
    muat();
    api.senaraiKategori().then(setKategoriSen).catch(() => {});
    api.senaraiJurulatih({ limit: 100 }).then((d) => setTrainerSen(d.senarai)).catch(() => {});
  }, [muat]);

  const bolehurus =
    sesi &&
    kursus &&
    (sesi.peranan === "Pentadbir" ||
      (sesi.peranan === "Jurulatih" && kursus.trainerId === sesi.trainerId));

  const simpanBorang = async () => {
    setMenyimpan(true);
    try {
      await api.kemaskiniKursus(id, {
        ...borang,
        tempohJam: Number(borang.tempohJam) || kursus.tempohJam,
        trainerId: sesi.peranan === "Pentadbir" ? borang.trainerId : kursus.trainerId,
      });
      toast("Maklumat kursus telah disimpan.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    } finally {
      setMenyimpan(false);
    }
  };

  const tukarStatus = async () => {
    const baharu = kursus.status === "terbit" ? "draf" : "terbit";
    try {
      await api.kemaskiniKursus(id, { status: baharu });
      toast(baharu === "terbit" ? "Kursus telah diterbitkan." : "Kursus telah ditarik dari terbitan.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  // modul
  const tambahModul = async () => {
    if (!modulBaru.trim()) return toast("Tajuk modul diperlukan.", "ralat");
    try {
      await api.ciptaModul({ courseId: id, tajuk: modulBaru.trim() });
      setModulBaru("");
      toast("Modul telah ditambah.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };
  const gerakModul = async (m, arah) => {
    try {
      await api.kemaskiniModul(m.id, { arah });
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };
  const simpanModul = async () => {
    try {
      await api.kemaskiniModul(modulSunting.id, { tajuk: modulSunting.tajuk });
      setModulSunting(null);
      toast("Modul telah dikemas kini.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  // pelajaran
  const tambahPelajaran = async () => {
    try {
      await api.ciptaPelajaran({
        moduleId: pelajaranBaru.moduleId,
        tajuk: pelajaranBaru.tajuk,
        kandungan: pelajaranBaru.kandungan,
        tempohMinit: Number(pelajaranBaru.tempohMinit) || 15,
      });
      setPelajaranBaru(null);
      toast("Pelajaran telah ditambah.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };
  const simpanPelajaran = async () => {
    try {
      await api.kemaskiniPelajaran(pelajaranSunting.id, {
        tajuk: pelajaranSunting.tajuk,
        kandungan: pelajaranSunting.kandungan,
        tempohMinit: Number(pelajaranSunting.tempohMinit) || 15,
      });
      setPelajaranSunting(null);
      toast("Pelajaran telah dikemas kini.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };
  const gerakPelajaran = async (l, arah) => {
    try {
      await api.kemaskiniPelajaran(l.id, { arah });
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  // kuiz
  const ciptaKuiz = async () => {
    try {
      const q = await api.ciptaKuiz({
        moduleId: kuizBaru.moduleId,
        tajuk: kuizBaru.tajuk || "Kuiz baharu",
        markahLulus: Number(kuizBaru.markahLulus) || 60,
        maksPercubaan: Number(kuizBaru.maksPercubaan) || 3,
      });
      setKuizBaru(null);
      toast("Kuiz telah dicipta. Tambah soalan sekarang.", "kejayaan");
      router.push(`/kuiz/${q.id}`);
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  // bahan
  const tambahBahan = async () => {
    try {
      await api.ciptaBahan({
        lessonId: bahanBaru.lessonId,
        tajuk: bahanBaru.tajuk,
        jenis: bahanBaru.jenis,
        url: bahanBaru.jenis === "nota" ? "" : bahanBaru.url,
        teks: bahanBaru.jenis === "nota" ? bahanBaru.teks : null,
        saizKB: Number(bahanBaru.saizKB) || 0,
        dimuatNaikOleh: sesi?.trainerId,
      });
      setBahanBaru(null);
      toast("Bahan telah dilampirkan.", "kejayaan");
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  if (!kursus || !borang) {
    return (
      <AppShell tajuk="Sunting Kursus" peranan={["Pentadbir", "Jurulatih"]}>
        <SkeletonList n={2} tinggi="h-64" />
      </AppShell>
    );
  }

  if (!bolehurus) {
    return (
      <AppShell tajuk="Akses Ditolak" peranan={["Pentadbir", "Jurulatih"]}>
        <GlassCard className="p-8 text-center">
          <p className="text-sm text-rose-400">Akses ditolak — anda hanya boleh menyunting kursus milik anda.</p>
          <div className="mt-4">
            <a href="/kursus"><Butang jenis="kaca">Kembali ke Kursus</Butang></a>
          </div>
        </GlassCard>
      </AppShell>
    );
  }

  return (
    <AppShell tajuk={`Sunting: ${kursus.tajuk}`} peranan={["Pentadbir", "Jurulatih"]}>
      {/* Maklumat kursus */}
      <GlassCard className="mb-5 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-fg">
            Maklumat Kursus <StatusBadge status={kursus.status} />
          </h2>
          <div className="flex flex-wrap gap-2">
            <Butang jenis={kursus.status === "terbit" ? "kaca" : "kejayaan"} onClick={tukarStatus}>
              <Globe className="h-4 w-4" />
              {kursus.status === "terbit" ? "Tarik Terbitan" : "Terbitkan Kursus"}
            </Butang>
            <Butang jenis="bahaya" onClick={() => setPadamKonf({ jenis: "kursus" })}>
              <Trash2 className="h-4 w-4" /> Padam Kursus
            </Butang>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-fg-muted">Tajuk</label>
            <input className="glass-input" value={borang.tajuk} onChange={(e) => setBorang({ ...borang, tajuk: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-fg-muted">Penerangan</label>
            <textarea className="glass-input min-h-24" value={borang.penerangan} onChange={(e) => setBorang({ ...borang, penerangan: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">Kategori</label>
            <select className="glass-input" value={borang.categoryId} onChange={(e) => setBorang({ ...borang, categoryId: e.target.value })}>
              {kategoriSen.map((k) => (
                <option key={k.id} value={k.id}>{k.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">Tahap</label>
            <select className="glass-input" value={borang.tahap} onChange={(e) => setBorang({ ...borang, tahap: e.target.value })}>
              <option value="Pemula">Pemula</option>
              <option value="Pertengahan">Pertengahan</option>
              <option value="Lanjutan">Lanjutan</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">Tempoh (jam)</label>
            <input type="number" min="1" className="glass-input" value={borang.tempohJam} onChange={(e) => setBorang({ ...borang, tempohJam: e.target.value })} />
          </div>
          {sesi.peranan === "Pentadbir" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Jurulatih</label>
              <select className="glass-input" value={borang.trainerId || ""} onChange={(e) => setBorang({ ...borang, trainerId: e.target.value })}>
                <option value="">- tiada -</option>
                {trainerSen.map((tr) => (
                  <option key={tr.id} value={tr.id}>{tr.nama}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="mt-4 flex justify-end">
          <Butang jenis="utama" onClick={simpanBorang} disabled={menyimpan}>
            <Save className="h-4 w-4" /> {menyimpan ? "Menyimpan…" : "Simpan Maklumat"}
          </Butang>
        </div>
      </GlassCard>

      {/* Modul, pelajaran, kuiz, bahan */}
      <div className="space-y-4">
        <div className="glass flex flex-col gap-2 rounded-2xl p-4 sm:flex-row sm:items-center">
          <input
            className="glass-input sm:flex-1"
            placeholder="Tajuk modul baharu (cth: Pengenalan kepada …)"
            value={modulBaru}
            onChange={(e) => setModulBaru(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tambahModul()}
          />
          <Butang jenis="utama" onClick={tambahModul}>
            <Plus className="h-4 w-4" /> Tambah Modul
          </Butang>
        </div>

        {kursus.modules.length === 0 && (
          <GlassCard className="p-4">
            <EmptyState mesej="Tiada modul lagi" subMesej="Tambah modul pertama untuk kursus ini." />
          </GlassCard>
        )}

        {kursus.modules.map((m) => (
          <GlassCard key={m.id} className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                  {m.susunan}
                </span>
                <h3 className="min-w-0 truncate text-sm font-bold text-fg">{m.tajuk}</h3>
              </div>
              <div className="flex flex-wrap gap-1">
                <button onClick={() => gerakModul(m, "naik")} className="glass-soft rounded-lg p-1.5 text-fg-muted hover:text-fg" aria-label="Naikkan modul">
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button onClick={() => gerakModul(m, "turun")} className="glass-soft rounded-lg p-1.5 text-fg-muted hover:text-fg" aria-label="Turunkan modul">
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button onClick={() => setModulSunting({ id: m.id, tajuk: m.tajuk })} className="glass-soft rounded-lg p-1.5 text-fg-muted hover:text-fg" aria-label="Sunting modul">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => setPadamKonf({ jenis: "modul", modul: m })} className="glass-soft rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10" aria-label="Padam modul">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Pelajaran */}
            <div className="mt-3 space-y-1.5">
              {m.lessons.map((l) => (
                <div key={l.id} className="glass-soft rounded-xl px-3 py-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{l.tajuk}</p>
                      <p className="text-[10px] text-fg-faint">{l.tempohMinit} minit</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <button onClick={() => gerakPelajaran(l, "naik")} className="rounded-lg p-1 text-fg-muted hover:text-fg" aria-label="Naikkan pelajaran">
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => gerakPelajaran(l, "turun")} className="rounded-lg p-1 text-fg-muted hover:text-fg" aria-label="Turunkan pelajaran">
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setPelajaranSunting({ ...l })} className="rounded-lg p-1 text-fg-muted hover:text-fg" aria-label="Sunting pelajaran">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setBahanBaru({ lessonId: l.id, tajuk: "", jenis: "slaid", url: "", teks: "", saizKB: 0 })} className="rounded-lg p-1 text-primary-light hover:bg-white/10" aria-label="Lampir bahan">
                        <Paperclip className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setPadamKonf({ jenis: "pelajaran", pelajaran: l })} className="rounded-lg p-1 text-rose-400 hover:bg-rose-500/10" aria-label="Padam pelajaran">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <button
                onClick={() => setPelajaranBaru({ moduleId: m.id, tajuk: "", kandungan: "", tempohMinit: 20 })}
                className="flex w-full items-center gap-2 rounded-xl border border-dashed border-white/20 px-3 py-2 text-xs text-fg-muted transition hover:border-primary-light hover:text-fg"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah pelajaran
              </button>
            </div>

            {/* Kuiz */}
            <div className="mt-3 space-y-1.5">
              {m.quizzes.map((q) => (
                <a key={q.id} href={`/kuiz/${q.id}`} className="glass-hover glass-soft flex items-center gap-2 rounded-xl px-3 py-2 text-xs">
                  <FileQuestion className="h-3.5 w-3.5 text-primary-light" />
                  <span className="min-w-0 flex-1 truncate font-semibold text-fg">{q.tajuk}</span>
                  <span className="text-fg-faint">{q.jumlahSoalan} soalan</span>
                </a>
              ))}
              <button
                onClick={() => setKuizBaru({ moduleId: m.id, tajuk: `Kuiz: ${m.tajuk}`, markahLulus: 60, maksPercubaan: 3 })}
                className="flex w-full items-center gap-2 rounded-xl border border-dashed border-white/20 px-3 py-2 text-xs text-fg-muted transition hover:border-primary-light hover:text-fg"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah kuiz
              </button>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Modal modul sunting */}
      <Modal terbuka={!!modulSunting} onTutup={() => setModulSunting(null)} tajuk="Sunting Modul" lebar="max-w-sm">
        {modulSunting && (
          <div className="space-y-3">
            <input className="glass-input" value={modulSunting.tajuk} onChange={(e) => setModulSunting({ ...modulSunting, tajuk: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Butang jenis="kaca" onClick={() => setModulSunting(null)}>Batal</Butang>
              <Butang jenis="utama" onClick={simpanModul}>Simpan</Butang>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal pelajaran baharu/sunting */}
      <Modal terbuka={!!pelajaranBaru || !!pelajaranSunting} onTutup={() => { setPelajaranBaru(null); setPelajaranSunting(null); }} tajuk={pelajaranBaru ? "Tambah Pelajaran" : "Sunting Pelajaran"}>
        {(pelajaranBaru || pelajaranSunting) && (
          <BorangPelajaran
            nilai={pelajaranBaru || pelajaranSunting}
            onTukar={pelajaranBaru ? setPelajaranBaru : setPelajaranSunting}
            onSimpan={pelajaranBaru ? tambahPelajaran : simpanPelajaran}
          />
        )}
      </Modal>

      {/* Modal kuiz baharu */}
      <Modal terbuka={!!kuizBaru} onTutup={() => setKuizBaru(null)} tajuk="Cipta Kuiz Baharu">
        {kuizBaru && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Tajuk kuiz</label>
              <input className="glass-input" value={kuizBaru.tajuk} onChange={(e) => setKuizBaru({ ...kuizBaru, tajuk: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Markah lulus (%)</label>
                <input type="number" min="1" max="100" className="glass-input" value={kuizBaru.markahLulus} onChange={(e) => setKuizBaru({ ...kuizBaru, markahLulus: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Maks. percubaan</label>
                <input type="number" min="1" max="10" className="glass-input" value={kuizBaru.maksPercubaan} onChange={(e) => setKuizBaru({ ...kuizBaru, maksPercubaan: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Butang jenis="kaca" onClick={() => setKuizBaru(null)}>Batal</Butang>
              <Butang jenis="utama" onClick={ciptaKuiz}>Cipta & Tambah Soalan</Butang>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal bahan baharu */}
      <Modal terbuka={!!bahanBaru} onTutup={() => setBahanBaru(null)} tajuk="Lampir Bahan Bantu">
        {bahanBaru && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Tajuk bahan</label>
              <input className="glass-input" value={bahanBaru.tajuk} onChange={(e) => setBahanBaru({ ...bahanBaru, tajuk: e.target.value })} placeholder="cth: Slaid Modul 1" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Jenis bahan</label>
              <select className="glass-input" value={bahanBaru.jenis} onChange={(e) => setBahanBaru({ ...bahanBaru, jenis: e.target.value })}>
                {JENIS_BAHAN.map((j) => (
                  <option key={j} value={j}>{j.toUpperCase()}</option>
                ))}
              </select>
            </div>
            {bahanBaru.jenis === "nota" ? (
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Kandungan nota</label>
                <textarea className="glass-input min-h-20" value={bahanBaru.teks} onChange={(e) => setBahanBaru({ ...bahanBaru, teks: e.target.value })} />
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-fg-muted">URL bahan</label>
                  <input className="glass-input" value={bahanBaru.url} onChange={(e) => setBahanBaru({ ...bahanBaru, url: e.target.value })} placeholder="https://…" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-fg-muted">Saiz (KB)</label>
                  <input type="number" min="0" className="glass-input" value={bahanBaru.saizKB} onChange={(e) => setBahanBaru({ ...bahanBaru, saizKB: e.target.value })} />
                </div>
              </>
            )}
            <div className="flex justify-end gap-2">
              <Butang jenis="kaca" onClick={() => setBahanBaru(null)}>Batal</Butang>
              <Butang jenis="utama" onClick={tambahBahan}>Lampir Bahan</Butang>
            </div>
          </div>
        )}
      </Modal>

      {/* Pengesahan padam */}
      <ConfirmModal
        terbuka={!!padamKonf}
        onTutup={() => setPadamKonf(null)}
        onSahkan={async () => {
          if (padamKonf.jenis === "kursus") {
            await api.padamKursus(id);
            toast("Kursus telah dipadam.", "kejayaan");
            router.push("/kursus");
          } else if (padamKonf.jenis === "modul") {
            await api.padamModul(padamKonf.modul.id);
            toast("Modul telah dipadam.", "kejayaan");
            muat();
          } else if (padamKonf.jenis === "pelajaran") {
            await api.padamPelajaran(padamKonf.pelajaran.id);
            toast("Pelajaran telah dipadam.", "kejayaan");
            muat();
          }
        }}
        mesej={
          padamKonf?.jenis === "kursus"
            ? "Padam kursus ini berserta semua modul, pelajaran, kuiz dan pendaftaran? Tindakan ini tidak boleh diundur."
            : padamKonf?.jenis === "modul"
              ? `Padam modul "${padamKonf?.modul?.tajuk}" berserta pelajaran, kuiz dan bahan di dalamnya?`
              : `Padam pelajaran "${padamKonf?.pelajaran?.tajuk}"?`
        }
        labelButang="Padam"
      />
    </AppShell>
  );
}

function BorangPelajaran({ nilai, onTukar, onSimpan }) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-semibold text-fg-muted">Tajuk pelajaran</label>
        <input className="glass-input" value={nilai.tajuk} onChange={(e) => onTukar({ ...nilai, tajuk: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-fg-muted">Kandungan</label>
        <textarea className="glass-input min-h-28" value={nilai.kandungan} onChange={(e) => onTukar({ ...nilai, kandungan: e.target.value })} placeholder="Tulis kandungan pengajaran…" />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-fg-muted">Tempoh (minit)</label>
        <input type="number" min="5" className="glass-input" value={nilai.tempohMinit} onChange={(e) => onTukar({ ...nilai, tempohMinit: e.target.value })} />
      </div>
      <div className="flex justify-end gap-2">
        <Butang jenis="utama" onClick={onSimpan}>Simpan</Butang>
      </div>
    </div>
  );
}
