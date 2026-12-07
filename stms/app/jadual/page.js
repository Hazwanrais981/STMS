"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Clock, MapPin, Users2, ClipboardCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Butang, EmptyState, SkeletonList, Modal, StatusBadge } from "@/components/ui";
import { tarikhFmt, hariIniISO } from "@/lib/utils";

const NAMA_BULAN = [
  "Januari", "Februari", "Mac", "April", "Mei", "Jun",
  "Julai", "Ogos", "September", "Oktober", "November", "Disember",
];
const NAMA_HARI = ["Isn", "Sel", "Rab", "Kha", "Jum", "Sab", "Ahd"];

function gridBulan(tahun, bulan) {
  // bulan: 0-11; mula hari Isnin
  const pertama = new Date(Date.UTC(tahun, bulan, 1));
  const mula = new Date(pertama);
  const ofs = (mula.getUTCDay() + 6) % 7; // Isnin=0
  mula.setUTCDate(mula.getUTCDate() - ofs);
  const sel = [];
  const kini = new Date(mula);
  for (let i = 0; i < 42; i++) {
    sel.push(new Date(kini));
    kini.setUTCDate(kini.getUTCDate() + 1);
  }
  return sel;
}

export default function JadualLatihan() {
  const { sesi, toast, t } = useApp();
  const [senarai, setSenarai] = useState(null);
  const [ralat, setRalat] = useState("");
  const [paparBulan, setPaparBulan] = useState(() => {
    const d = new Date();
    return { tahun: d.getFullYear(), bulan: d.getMonth() };
  });
  const [borang, setBorang] = useState(null);
  const [kursusSen, setKursusSen] = useState([]);

  const muat = useCallback(async () => {
    try {
      setSenarai(await api.senaraiSesi());
    } catch (e) {
      setRalat(e.message);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  useEffect(() => {
    // kursus yang boleh dijadualkan oleh pengguna semasa
    if (!sesi) return;
    if (sesi.peranan === "Pentadbir") {
      api.senaraiKursus({ limit: 100 }).then((d) => setKursusSen(d.senarai)).catch(() => {});
    } else if (sesi.peranan === "Jurulatih") {
      api.senaraiKursus({ trainerId: sesi.trainerId, limit: 100 }).then((d) => setKursusSen(d.senarai)).catch(() => {});
    }
  }, [sesi]);

  const bolehCipta = sesi && (sesi.peranan === "Pentadbir" || sesi.peranan === "Jurulatih");

  const sesiMengikutTarikh = useMemo(() => {
    const m = {};
    (senarai || []).forEach((s) => {
      (m[s.tarikh] = m[s.tarikh] || []).push(s);
    });
    return m;
  }, [senarai]);

  const tukarBulan = (delta) => {
    setPaparBulan((p) => {
      let b = p.bulan + delta;
      let th = p.tahun;
      if (b < 0) {
        b = 11;
        th -= 1;
      }
      if (b > 11) {
        b = 0;
        th += 1;
      }
      return { tahun: th, bulan: b };
    });
  };

  const sel = gridBulan(paparBulan.tahun, paparBulan.bulan);
  const kunciBulan = `${paparBulan.tahun}-${String(paparBulan.bulan + 1).padStart(2, "0")}`;
  const sesiBulan = (senarai || []).filter((s) => s.tarikh.startsWith(kunciBulan)).sort((a, b) => (a.tarikh > b.tarikh ? 1 : -1));

  const ciptaSesi = async () => {
    try {
      await api.ciptaSesi({
        courseId: borang.courseId,
        tarikh: borang.tarikh,
        masaMula: borang.masaMula,
        masaTamat: borang.masaTamat,
        lokasi: borang.lokasi,
        kapasiti: borang.kapasiti,
      });
      toast("Sesi latihan telah dijadualkan.", "kejayaan");
      setBorang(null);
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  return (
    <AppShell tajuk={t("nav.jadual")}>
      {ralat && <GlassCard className="mb-4 p-4 text-sm text-rose-400">Ralat: {ralat}</GlassCard>}

      {bolehCipta && (
        <div className="mb-4 flex justify-end">
          <Butang
            jenis="utama"
            onClick={() =>
              setBorang({
                courseId: kursusSen[0]?.id || "",
                tarikh: hariIniISO(),
                masaMula: "09:00",
                masaTamat: "17:00",
                lokasi: "Bilik Latihan Al Amin, Kuala Lumpur",
                kapasiti: 25,
              })
            }
          >
            <Plus className="h-4 w-4" /> Jadualkan Sesi
          </Butang>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Kalendar */}
        <GlassCard className="p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-fg">
              <CalendarDays className="h-4 w-4 text-primary-light" />
              {NAMA_BULAN[paparBulan.bulan]} {paparBulan.tahun}
            </h3>
            <div className="flex gap-1">
              <button onClick={() => tukarBulan(-1)} className="glass-soft rounded-lg p-1.5 text-fg-muted hover:text-fg" aria-label="Bulan sebelumnya">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button onClick={() => tukarBulan(1)} className="glass-soft rounded-lg p-1.5 text-fg-muted hover:text-fg" aria-label="Bulan seterusnya">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-fg-faint">
            {NAMA_HARI.map((h) => (
              <span key={h} className="py-1">{h}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {sel.map((d) => {
              const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
              const dalamBulan = d.getUTCMonth() === paparBulan.bulan;
              const sesiHari = sesiMengikutTarikh[iso] || [];
              const hariIni = iso === hariIniISO();
              return (
                <div
                  key={iso}
                  className={`relative flex min-h-14 flex-col rounded-lg p-1 text-[10px] sm:min-h-16 ${
                    !dalamBulan ? "opacity-30" : "glass-soft"
                  } ${hariIni ? "!bg-primary/40 ring-1 ring-primary-light" : ""}`}
                >
                  <span className={`text-right font-bold ${dalamBulan ? "text-fg-muted" : "text-fg-faint"}`}>
                    {d.getUTCDate()}
                  </span>
                  {sesiHari.slice(0, 2).map((s) => (
                    <span key={s.id} className="mt-0.5 truncate rounded bg-primary/60 px-1 py-0.5 text-[9px] text-white" title={`${s.tajukKursus} ${s.masaMula}`}>
                      {s.masaMula} {s.tajukKursus.split(" ").slice(-2).join(" ")}
                    </span>
                  ))}
                  {sesiHari.length > 2 && (
                    <span className="mt-0.5 text-center text-[8px] text-fg-faint">+{sesiHari.length - 2} lagi</span>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Senarai sesi bulan ini */}
        <GlassCard className="p-4">
          <h3 className="mb-3 text-sm font-bold text-fg">Sesi {NAMA_BULAN[paparBulan.bulan]}</h3>
          {!senarai ? (
            <SkeletonList n={4} tinggi="h-20" />
          ) : sesiBulan.length === 0 ? (
            <EmptyState mesej="Tiada sesi pada bulan ini" />
          ) : (
            <div className="max-h-[28rem] space-y-2 overflow-y-auto scroll-halus pr-1">
              {sesiBulan.map((s) => (
                <div key={s.id} className="glass-soft rounded-xl p-3">
                  <p className="truncate text-xs font-bold text-fg">{s.tajukKursus}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-fg-muted">
                    <Clock className="h-3 w-3" /> {tarikhFmt(s.tarikh)} · {s.masaMula}–{s.masaTamat}
                  </p>
                  <p className="flex items-center gap-1 text-[11px] text-fg-muted">
                    <MapPin className="h-3 w-3" /> {s.lokasi}
                  </p>
                  <p className="flex items-center gap-1 text-[11px] text-fg-muted">
                    <Users2 className="h-3 w-3" /> Kapasiti {s.kapasiti}
                  </p>
                  {sesi.peranan !== "Peserta" && (
                    <a href={`/kehadiran/${s.id}`} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-primary-light">
                      <ClipboardCheck className="h-3.5 w-3.5" /> Kehadiran
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Modal jadual sesi baharu */}
      <Modal terbuka={!!borang} onTutup={() => setBorang(null)} tajuk="Jadualkan Sesi Latihan">
        {borang && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Kursus</label>
              <select className="glass-input" value={borang.courseId} onChange={(e) => setBorang({ ...borang, courseId: e.target.value })}>
                {kursusSen.map((k) => (
                  <option key={k.id} value={k.id}>{k.tajuk}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Tarikh</label>
                <input type="date" className="glass-input" value={borang.tarikh} onChange={(e) => setBorang({ ...borang, tarikh: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Kapasiti</label>
                <input type="number" min="1" className="glass-input" value={borang.kapasiti} onChange={(e) => setBorang({ ...borang, kapasiti: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Masa mula</label>
                <input type="time" className="glass-input" value={borang.masaMula} onChange={(e) => setBorang({ ...borang, masaMula: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-fg-muted">Masa tamat</label>
                <input type="time" className="glass-input" value={borang.masaTamat} onChange={(e) => setBorang({ ...borang, masaTamat: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">Lokasi</label>
              <select className="glass-input" value={borang.lokasi} onChange={(e) => setBorang({ ...borang, lokasi: e.target.value })}>
                <option>Bilik Latihan Al Amin, Kuala Lumpur</option>
                <option>Al Amin Hub, Shah Alam</option>
                <option>Pusat Latihan Al Amin, Johor Bahru</option>
                <option>Zoom (atas talian)</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Butang jenis="kaca" onClick={() => setBorang(null)}>Batal</Butang>
              <Butang jenis="utama" onClick={ciptaSesi}>Jadualkan</Butang>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
