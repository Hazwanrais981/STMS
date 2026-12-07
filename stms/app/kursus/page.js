"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Filter, ArrowUpDown, BookOpen } from "lucide-react";
import AppShell from "@/components/AppShell";
import CourseCard from "@/components/CourseCard";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { Carian, EmptyState, SkeletonList, Pagination, ConfirmModal } from "@/components/ui";

export default function KatalogKursus() {
  const { sesi, toast, t } = useApp();
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState("");
  const [tahap, setTahap] = useState("");
  const [susun, setSusun] = useState("terbaru");
  const [muka, setMuka] = useState(1);
  const [senarai, setSenarai] = useState(null);
  const [jumlahMuka, setJumlahMuka] = useState(1);
  const [kategoriSen, setKategoriSen] = useState([]);
  const [daftarSaya, setDaftarSaya] = useState([]);
  const [ralat, setRalat] = useState("");
  const [tarikKonf, setTarikKonf] = useState(null);

  const muat = useCallback(async () => {
    try {
      const f = {
        q: cari,
        categoryId: kategori,
        tahap,
        sort: susun,
        page: muka,
        limit: 9,
      };
      if (sesi?.peranan === "Peserta") f.status = "terbit";
      const d = await api.senaraiKursus(f);
      setSenarai(d.senarai);
      setJumlahMuka(d.jumlahMuka);
    } catch (e) {
      setRalat(e.message);
    }
  }, [cari, kategori, tahap, susun, muka, sesi]);

  useEffect(() => {
    muat();
  }, [muat]);

  useEffect(() => {
    api.senaraiKategori().then(setKategoriSen).catch(() => {});
  }, []);

  useEffect(() => {
    if (sesi?.peranan === "Peserta") {
      api.senaraiPendaftaran({ userId: sesi.id }).then(setDaftarSaya).catch(() => {});
    }
  }, [sesi]);

  const pendaftaranKursus = useMemo(() => {
    const m = {};
    daftarSaya.forEach((e) => (m[e.courseId] = e));
    return m;
  }, [daftarSaya]);

  const daftar = async (kursus) => {
    try {
      await api.daftarKursus(sesi.id, kursus.id);
      toast(`Anda telah berjaya mendaftar "${kursus.tajuk}". Kursus kini berada dalam Kursus Saya.`, "kejayaan");
      const d = await api.senaraiPendaftaran({ userId: sesi.id });
      setDaftarSaya(d);
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  const tarikDiri = async (pendaftaran) => {
    try {
      await api.tarikDiri(pendaftaran.id);
      toast("Pendaftaran telah ditarik.", "kejayaan");
      const d = await api.senaraiPendaftaran({ userId: sesi.id });
      setDaftarSaya(d);
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  const bolehDaftar = sesi?.peranan === "Peserta";

  return (
    <AppShell tajuk={t("nav.kursus")}>
      {/* Tapisan */}
      <div className="glass mb-5 grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Carian nilai={cari} onTukar={(v) => { setCari(v); setMuka(1); }} placeholder="Cari kursus…" />
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-fg-faint" />
          <select className="glass-input" value={kategori} onChange={(e) => { setKategori(e.target.value); setMuka(1); }} aria-label="Tapis kategori">
            <option value="">Semua Kategori</option>
            {kategoriSen.map((k) => (
              <option key={k.id} value={k.id}>{k.nama}</option>
            ))}
          </select>
        </div>
        <select className="glass-input" value={tahap} onChange={(e) => { setTahap(e.target.value); setMuka(1); }} aria-label="Tapis tahap">
          <option value="">Semua Tahap</option>
          <option value="Pemula">Pemula</option>
          <option value="Pertengahan">Pertengahan</option>
          <option value="Lanjutan">Lanjutan</option>
        </select>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 shrink-0 text-fg-faint" />
          <select className="glass-input" value={susun} onChange={(e) => setSusun(e.target.value)} aria-label="Susun">
            <option value="terbaru">Terbaru</option>
            <option value="tajuk">Tajuk (A-Z)</option>
            <option value="tempoh">Tempoh Terpanjang</option>
            <option value="popular">Terpopular</option>
          </select>
        </div>
      </div>

      {ralat && <div className="glass mb-4 rounded-2xl p-4 text-sm text-rose-400">Ralat: {ralat}</div>}

      {!senarai ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass h-64 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : senarai.length === 0 ? (
        <div className="glass rounded-2xl">
          <EmptyState
            mesej="Tiada kursus dijumpai"
            subMesej="Cuba ubah kata kunci carian atau tapisan."
            ikon={BookOpen}
          />
        </div>
      ) : (
        <>
          <p className="mb-3 text-xs text-fg-faint">{senarai.length} kursus dipaparkan</p>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {senarai.map((k) => (
              <CourseCard
                key={k.id}
                kursus={k}
                pendaftaran={bolehDaftar ? pendaftaranKursus[k.id] || null : null}
                bolehDaftar={bolehDaftar}
                onDaftar={daftar}
                onTarikDiri={(p) => setTarikKonf(p)}
              />
            ))}
          </div>
          <Pagination mukaSemasa={muka} jumlahMuka={jumlahMuka} onTukar={setMuka} />
        </>
      )}

      <ConfirmModal
        terbuka={!!tarikKonf}
        onTutup={() => setTarikKonf(null)}
        onSahkan={async () => tarikDiri(tarikKonf)}
        tajuk="Tarik Diri"
        mesej="Adakah anda pasti mahu menarik diri daripada kursus ini? Semua kemajuan pembelajaran akan dipadam."
        labelButang="Tarik Diri"
      />
    </AppShell>
  );
}
