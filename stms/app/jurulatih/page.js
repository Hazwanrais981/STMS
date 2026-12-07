"use client";
import { useCallback, useEffect, useState } from "react";
import { Users, Plus, Pencil, Trash2, Briefcase, Search } from "lucide-react";
import AppShell from "@/components/AppShell";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import {
  GlassCard,
  Avatar,
  Carian,
  EmptyState,
  Pagination,
  SkeletonList,
  Modal,
  ConfirmModal,
  Butang,
  BintangPaparan,
  Badge,
} from "@/components/ui";

export default function SenaraiJurulatih() {
  const { sesi, toast, t } = useApp();
  const [cari, setCari] = useState("");
  const [kepakaran, setKepakaran] = useState("");
  const [muka, setMuka] = useState(1);
  const [senarai, setSenarai] = useState(null);
  const [jumlahMuka, setJumlahMuka] = useState(1);
  const [senaraiKepakaran, setSenaraiKepakaran] = useState([]);
  const [borang, setBorang] = useState(null); // tambah / sunting
  const [padamKonf, setPadamKonf] = useState(null);

  const muat = useCallback(async () => {
    try {
      const d = await api.senaraiJurulatih({
        q: cari,
        kepakaran: kepakaran || undefined,
        page: muka,
        limit: 6,
      });
      setSenarai(d.senarai);
      setJumlahMuka(d.jumlahMuka);
    } catch (e) {
      toast(e.message, "ralat");
    }
  }, [cari, kepakaran, muka, toast]);

  useEffect(() => {
    muat();
  }, [muat]);

  useEffect(() => {
    api
      .senaraiJurulatih({ limit: 100 })
      .then((d) => {
        const set = new Set();
        d.senarai.forEach((tr) => (tr.kepakaran || []).forEach((k) => set.add(k)));
        setSenaraiKepakaran([...set].sort());
      })
      .catch(() => {});
  }, []);

  const simpan = async () => {
    try {
      const kepakaran = borang.kepakaran.split(",").map((s) => s.trim()).filter(Boolean);
      if (!borang.nama || kepakaran.length === 0) {
        toast("Nama dan kepakaran diperlukan.", "ralat");
        return;
      }
      if (borang.id) {
        await api.kemaskiniJurulatih(borang.id, { ...borang, kepakaran });
        toast("Profil jurulatih telah dikemas kini.", "kejayaan");
      } else {
        await api.ciptaJurulatih({ ...borang, kepakaran });
        toast("Jurulatih baharu telah ditambah.", "kejayaan");
      }
      setBorang(null);
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  const pentadbir = sesi?.peranan === "Pentadbir";

  return (
    <AppShell tajuk={t("nav.jurulatih")}>
      <div className="glass mb-5 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <Carian nilai={cari} onTukar={(v) => { setCari(v); setMuka(1); }} placeholder="Cari nama jurulatih…" kelasTambahan="sm:flex-1" />
        <select className="glass-input sm:max-w-48" value={kepakaran} onChange={(e) => { setKepakaran(e.target.value); setMuka(1); }} aria-label="Tapis kepakaran">
          <option value="">Semua kepakaran</option>
          {senaraiKepakaran.map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
        {pentadbir && (
          <Butang jenis="utama" onClick={() => setBorang({ nama: "", kepakaran: "", bio: "", pengalamanTahun: 1, status: "aktif" })}>
            <Plus className="h-4 w-4" /> Tambah Jurulatih
          </Butang>
        )}
      </div>

      {!senarai ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass h-44 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : senarai.length === 0 ? (
        <GlassCard className="rounded-2xl">
          <EmptyState mesej="Tiada jurulatih dijumpai" ikon={Users} subMesej="Cuba ubah carian atau tapisan kepakaran." />
        </GlassCard>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {senarai.map((tr) => (
              <GlassCard key={tr.id} className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar nama={tr.nama} id={tr.id} saiz="lg" />
                  <div className="min-w-0 flex-1">
                    <a href={`/jurulatih/${tr.id}`} className="block truncate text-sm font-bold text-fg hover:text-primary-light sm:text-base">
                      {tr.nama}
                    </a>
                    <BintangPaparan nilai={tr.penilaianPurata} />
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-fg-muted">
                      <Briefcase className="h-3 w-3" /> {tr.pengalamanTahun} tahun pengalaman
                    </p>
                  </div>
                  {pentadbir && (
                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() =>
                          setBorang({
                            id: tr.id,
                            nama: tr.nama,
                            kepakaran: (tr.kepakaran || []).join(", "),
                            bio: tr.bio || "",
                            pengalamanTahun: tr.pengalamanTahun,
                            status: tr.status,
                          })
                        }
                        className="glass-soft rounded-lg p-1.5 text-fg-muted hover:text-fg"
                        aria-label="Sunting jurulatih"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setPadamKonf(tr)}
                        className="glass-soft rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                        aria-label="Padam jurulatih"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(tr.kepakaran || []).slice(0, 3).map((k) => (
                    <Badge key={k} className="bg-primary/20 text-primary-light">{k}</Badge>
                  ))}
                  {(tr.kepakaran || []).length > 3 && (
                    <Badge className="bg-white/10 text-fg-muted">+{tr.kepakaran.length - 3}</Badge>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-fg-faint">
                  <span>{tr.jumlahKursus} kursus</span>
                  <span>{tr.jumlahPeserta} peserta</span>
                </div>
              </GlassCard>
            ))}
          </div>
          <Pagination mukaSemasa={muka} jumlahMuka={jumlahMuka} onTukar={setMuka} />
        </>
      )}

      {/* Modal tambah/sunting jurulatih */}
      <Modal terbuka={!!borang} onTutup={() => setBorang(null)} tajuk={borang?.id ? "Sunting Jurulatih" : "Tambah Jurulatih Baharu"}>
        {borang && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Nama penuh</label>
              <input className="glass-input" value={borang.nama} onChange={(e) => setBorang({ ...borang, nama: e.target.value })} placeholder="cth: Faizal Rahman" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Kepakaran (pisahkan dengan koma)</label>
              <input className="glass-input" value={borang.kepakaran} onChange={(e) => setBorang({ ...borang, kepakaran: e.target.value })} placeholder="cth: Pembelajaran Mesin, Python" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Bio</label>
              <textarea className="glass-input min-h-20" value={borang.bio} onChange={(e) => setBorang({ ...borang, bio: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Pengalaman (tahun)</label>
                <input type="number" min="0" className="glass-input" value={borang.pengalamanTahun} onChange={(e) => setBorang({ ...borang, pengalamanTahun: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Status</label>
                <select className="glass-input" value={borang.status} onChange={(e) => setBorang({ ...borang, status: e.target.value })}>
                  <option value="aktif">aktif</option>
                  <option value="tidak aktif">tidak aktif</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Butang jenis="kaca" onClick={() => setBorang(null)}>Batal</Butang>
              <Butang jenis="utama" onClick={simpan}>Simpan</Butang>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        terbuka={!!padamKonf}
        onTutup={() => setPadamKonf(null)}
        onSahkan={async () => {
          await api.padamJurulatih(padamKonf.id);
          toast("Jurulatih telah dipadam.", "kejayaan");
          muat();
        }}
        mesej={`Padam jurulatih "${padamKonf?.nama}"? Kursus yang ditadbirnya akan menjadi tanpa jurulatih.`}
        labelButang="Padam"
      />
    </AppShell>
  );
}
