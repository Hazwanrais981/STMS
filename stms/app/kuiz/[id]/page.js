"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FileQuestion,
  CheckCircle2,
  XCircle,
  Award,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Info,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Butang, EmptyState, SkeletonList, StatusBadge, ConfirmModal, Modal } from "@/components/ui";

export default function HalamanKuiz() {
  const { sesi, toast, t } = useApp();
  const { id } = useParams();
  const router = useRouter();
  const [kuiz, setKuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [jawapan, setJawapan] = useState({});
  const [keputusan, setKeputusan] = useState(null);
  const [menghantar, setMenghantar] = useState(false);

  // mod sunting jurulatih
  const [soalanBaru, setSoalanBaru] = useState(null);
  const [suntingSoalan, setSuntingSoalan] = useState(null);
  const [padamKonf, setPadamKonf] = useState(null);
  const [tetapanSunting, setTetapanSunting] = useState(null);

  const muat = useCallback(async () => {
    try {
      const q = await api.butiranKuiz(id);
      setKuiz(q);
      if (sesi) {
        const att = await api.percubaanKuiz({ userId: sesi.id, quizId: id });
        setAttempts(att);
      }
    } catch (e) {
      toast(e.message, "ralat");
    }
  }, [id, sesi, toast]);

  useEffect(() => {
    if (sesi) muat();
  }, [sesi, muat]);

  const bolehSunting =
    sesi &&
    (sesi.peranan === "Pentadbir" ||
      (sesi.peranan === "Jurulatih" &&
        kuiz &&
        kuiz.trainerId &&
        kuiz.trainerId === sesi.trainerId)); // hanya jurulatih pemilik kursus berkenaan

  const telahLulus = attempts.some((a) => a.lulus);

  const hantarKuiz = async () => {
    const belumJawab = kuiz.soalan.filter((s) => jawapan[s.id] === undefined);
    if (belumJawab.length) {
      toast(`Sila jawab semua soalan. ${belumJawab.length} soalan belum dijawab.`, "ralat");
      return;
    }
    setMenghantar(true);
    try {
      const r = await api.hantarKuiz(sesi.id, id, jawapan);
      setKeputusan(r);
      const att = await api.percubaanKuiz({ userId: sesi.id, quizId: id });
      setAttempts(att);
      if (r.lulus) toast(`Tahniah! Anda lulus dengan markah ${r.markah}%.`, "kejayaan");
      else toast(`Markah anda ${r.markah}%. Markah lulus ialah ${kuiz.markahLulus}%.`, "info");
    } catch (e) {
      toast(e.message, "ralat");
    } finally {
      setMenghantar(false);
    }
  };

  const cubaLagi = () => {
    setKeputusan(null);
    setJawapan({});
  };

  // ---------- Pentadbir / Jurulatih: sunting kuiz ----------
  const simpanSoalanBaru = async () => {
    try {
      const pilihan = [
        soalanBaru.pilihan0,
        soalanBaru.pilihan1,
        soalanBaru.pilihan2,
        soalanBaru.pilihan3,
      ];
      if (pilihan.some((p) => !p || !p.trim())) {
        toast("Semua 4 pilihan jawapan mesti diisi.", "ralat");
        return;
      }
      await api.ciptaSoalan({
        quizId: id,
        soalan: soalanBaru.soalan,
        pilihan,
        jawapanBetul: soalanBaru.jawapanBetul,
        markah: 1,
      });
      toast("Soalan telah ditambah.", "kejayaan");
      setSoalanBaru(null);
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  const simpanSuntingSoalan = async () => {
    try {
      const pilihan = [
        suntingSoalan.pilihan0,
        suntingSoalan.pilihan1,
        suntingSoalan.pilihan2,
        suntingSoalan.pilihan3,
      ];
      if (pilihan.some((p) => !p || !p.trim())) {
        toast("Semua 4 pilihan jawapan mesti diisi.", "ralat");
        return;
      }
      await api.kemaskiniSoalan(suntingSoalan.id, {
        soalan: suntingSoalan.soalan,
        pilihan,
        jawapanBetul: suntingSoalan.jawapanBetul,
      });
      toast("Soalan telah dikemas kini.", "kejayaan");
      setSuntingSoalan(null);
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  const simpanTetapan = async () => {
    try {
      await api.kemaskiniKuiz(id, {
        tajuk: tetapanSunting.tajuk,
        markahLulus: Number(tetapanSunting.markahLulus),
        maksPercubaan: Number(tetapanSunting.maksPercubaan),
      });
      toast("Tetapan kuiz telah disimpan.", "kejayaan");
      setTetapanSunting(false);
      muat();
    } catch (e) {
      toast(e.message, "ralat");
    }
  };

  if (!kuiz) {
    return (
      <AppShell tajuk="Kuiz" peranan={["Peserta", "Jurulatih", "Pentadbir"]}>
        <SkeletonList n={2} tinggi="h-64" />
      </AppShell>
    );
  }

  const percubaanDigunakan = attempts.length;
  const percubaanTinggal = kuiz.maksPercubaan - percubaanDigunakan;

  return (
    <AppShell tajuk={kuiz.tajuk} peranan={["Peserta", "Jurulatih", "Pentadbir"]}>
      {/* Maklumat kuiz */}
      <GlassCard className="mb-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-fg sm:text-lg">
              <FileQuestion className="h-5 w-5 text-primary-light" /> {kuiz.tajuk}
            </h2>
            <p className="mt-1 text-xs text-fg-muted">
              {kuiz.kursusTajuk} · Modul: {kuiz.modulTajuk}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="glass-soft rounded-full px-3 py-1 text-fg-muted">
              Markah lulus: <b className="text-fg">{kuiz.markahLulus}%</b>
            </span>
            <span className="glass-soft rounded-full px-3 py-1 text-fg-muted">
              Percubaan: <b className="text-fg">{percubaanDigunakan}/{kuiz.maksPercubaan}</b>
            </span>
            <span className="glass-soft rounded-full px-3 py-1 text-fg-muted">
              Soalan: <b className="text-fg">{kuiz.soalan.length}</b>
            </span>
            {telahLulus && <StatusBadge status="lulus" />}
          </div>
        </div>
      </GlassCard>

      {bolehSunting ? (
        // ================== MOD SUNTINGING JURULATIH/PENTADBIR ==================
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Butang jenis="kaca" onClick={() => setTetapanSunting({ tajuk: kuiz.tajuk, markahLulus: kuiz.markahLulus, maksPercubaan: kuiz.maksPercubaan })}>
              <Pencil className="h-4 w-4" /> Sunting Tetapan
            </Butang>
            <Butang jenis="utama" onClick={() => setSoalanBaru({ soalan: "", pilihan0: "", pilihan1: "", pilihan2: "", pilihan3: "", jawapanBetul: 0 })}>
              <Plus className="h-4 w-4" /> Tambah Soalan
            </Butang>
            {kuiz.soalan.length < 5 && (
              <span className="flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-2 text-xs text-amber-300">
                <Info className="h-4 w-4" /> Kuiz disyorkan mempunyai sekurang-kurangnya 5 soalan.
              </span>
            )}
          </div>

          {kuiz.soalan.length === 0 ? (
            <GlassCard className="p-4">
              <EmptyState mesej="Tiada soalan lagi" subMesej="Tambah sekurang-kurangnya 5 soalan." />
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {kuiz.soalan.map((s, i) => (
                <GlassCard key={s.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-fg">
                      {i + 1}. {s.soalan}
                    </p>
                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() =>
                          setSuntingSoalan({
                            id: s.id,
                            soalan: s.soalan,
                            pilihan0: s.pilihan[0],
                            pilihan1: s.pilihan[1],
                            pilihan2: s.pilihan[2],
                            pilihan3: s.pilihan[3],
                            jawapanBetul: s.jawapanBetul,
                          })
                        }
                        className="glass-soft rounded-lg p-2 text-fg-muted hover:text-fg"
                        aria-label="Sunting soalan"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setPadamKonf(s)}
                        className="glass-soft rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
                        aria-label="Padam soalan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {s.pilihan.map((p, j) => (
                      <li
                        key={j}
                        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs ${
                          j === s.jawapanBetul
                            ? "bg-accent/15 font-semibold text-emerald-400"
                            : "text-fg-muted"
                        }`}
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px]">
                          {String.fromCharCode(65 + j)}
                        </span>
                        {p}
                        {j === s.jawapanBetul && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      ) : (
        // ================== MODE PESERTA ==================
        <div className="space-y-4">
          {keputusan ? (
            <GlassCard className="p-5 text-center">
              <Award className={`mx-auto h-12 w-12 ${keputusan.lulus ? "text-accent" : "text-rose-400"}`} />
              <h3 className="mt-2 text-xl font-extrabold text-fg">
                {keputusan.lulus ? "Tahniah, Anda LULUS!" : "Belum Lulus"}
              </h3>
              <p className="mt-1 text-sm text-fg-muted">
                Markah anda: <b className="text-fg">{keputusan.markah}%</b> ({keputusan.bilBetul}/{keputusan.jumlahSoalan} betul) ·
                Percubaan {keputusan.percubaanDigunakan}/{keputusan.maksPercubaan}
              </p>
              <div className="mt-4 flex justify-center gap-2">
                {keputusan.percubaanDigunakan < keputusan.maksPercubaan && !keputusan.lulus && (
                  <Butang jenis="utama" onClick={cubaLagi}>
                    <RefreshCw className="h-4 w-4" /> Cuba Lagi ({keputusan.maksPercubaan - keputusan.percubaanDigunakan} kali tinggal)
                  </Butang>
                )}
                <Butang jenis="kaca" onClick={() => router.push(`/kursus/${kuiz.courseId}/belajar`)}>
                  Kembali ke Bilik Belajar
                </Butang>
              </div>
            </GlassCard>
          ) : percubaanTinggal <= 0 ? (
            <GlassCard className="p-6 text-center">
              <p className="text-sm text-rose-400">
                Had percubaan dicapai ({kuiz.maksPercubaan} kali). Anda tidak boleh mencuba kuiz ini lagi.
              </p>
            </GlassCard>
          ) : (
            <>
              {attempts.length > 0 && (
                <p className="text-xs text-amber-300">
                  Percubaan terdahulu: {attempts.map((a) => `${a.markah}%`).join(", ")} — tinggal {percubaanTinggal} percubaan.
                </p>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  hantarKuiz();
                }}
                className="space-y-3"
              >
                {kuiz.soalan.map((s, i) => (
                  <GlassCard key={s.id} className="p-4">
                    <p className="mb-3 text-sm font-semibold text-fg">
                      {i + 1}. {s.soalan}
                    </p>
                    <div className="space-y-1.5">
                      {s.pilihan.map((p, j) => {
                        const dipilih = jawapan[s.id] === j;
                        return (
                          <label
                            key={j}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition ${
                              dipilih ? "bg-primary/30 font-semibold text-fg" : "text-fg-muted hover:bg-white/10"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`s-${s.id}`}
                              className="accent-[#1F4E79]"
                              checked={dipilih}
                              onChange={() => setJawapan((jw) => ({ ...jw, [s.id]: j }))}
                            />
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px]">
                              {String.fromCharCode(65 + j)}
                            </span>
                            {p}
                          </label>
                        );
                      })}
                    </div>
                  </GlassCard>
                ))}
                <Butang jenis="utama" className="w-full !py-3" disabled={menghantar} type="submit">
                  {menghantar ? "Sedang menilai…" : "Hantar Jawapan"}
                </Butang>
              </form>
            </>
          )}

          {/* Keputusan terperinci */}
          {keputusan && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-fg">Semakan Jawapan:</h3>
              {keputusan.butiran.map((b, i) => (
                <GlassCard key={b.questionId} className="p-4">
                  <div className="flex items-start gap-2.5">
                    {b.betul ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-fg">{i + 1}. {b.soalan}</p>
                      <ul className="mt-1.5 space-y-1">
                        {b.pilihan.map((p, j) => {
                          const jawapanPengguna = j === b.jawapanPengguna;
                          const jawapanBetul = j === b.jawapanBetul;
                          return (
                            <li
                              key={j}
                              className={`flex items-center gap-2 rounded-lg px-2.5 py-1 text-xs ${
                                jawapanBetul
                                  ? "bg-accent/15 font-semibold text-emerald-400"
                                  : jawapanPengguna
                                    ? "bg-rose-500/15 text-rose-400"
                                    : "text-fg-muted"
                              }`}
                            >
                              <span className="text-[10px]">{String.fromCharCode(65 + j)}.</span> {p}
                              {jawapanBetul && <span className="ml-auto text-[10px]">✓ jawapan betul</span>}
                              {jawapanPengguna && !jawapanBetul && <span className="ml-auto text-[10px]">✗ jawapan anda</span>}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal tetapan kuiz */}
      <Modal terbuka={!!tetapanSunting && typeof tetapanSunting === "object"} onTutup={() => setTetapanSunting(false)} tajuk="Sunting Tetapan Kuiz">
        {tetapanSunting && typeof tetapanSunting === "object" && (
          <div className="space-y-3">
            <TetapanBorang
              nilai={tetapanSunting}
              onTukar={setTetapanSunting}
            />
            <div className="flex justify-end gap-2">
              <Butang jenis="kaca" onClick={() => setTetapanSunting(false)}>Batal</Butang>
              <Butang jenis="utama" onClick={simpanTetapan}>Simpan</Butang>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal soalan baharu */}
      <Modal terbuka={!!soalanBaru} onTutup={() => setSoalanBaru(null)} tajuk="Tambah Soalan">
        {soalanBaru && (
          <BorangSoalan nilai={soalanBaru} onTukar={setSoalanBaru} onSimpan={simpanSoalanBaru} onBatal={() => setSoalanBaru(null)} />
        )}
      </Modal>

      {/* Modal sunting soalan */}
      <Modal terbuka={!!suntingSoalan} onTutup={() => setSuntingSoalan(null)} tajuk="Sunting Soalan">
        {suntingSoalan && (
          <BorangSoalan nilai={suntingSoalan} onTukar={setSuntingSoalan} onSimpan={simpanSuntingSoalan} onBatal={() => setSuntingSoalan(null)} labelSimpan="Kemas Kini" />
        )}
      </Modal>

      <ConfirmModal
        terbuka={!!padamKonf}
        onTutup={() => setPadamKonf(null)}
        onSahkan={async () => {
          await api.padamSoalan(padamKonf.id);
          toast("Soalan telah dipadam.", "kejayaan");
          muat();
        }}
        mesej={`Padam soalan "${padamKonf?.soalan?.slice(0, 60)}…" ?`}
        labelButang="Padam"
      />
    </AppShell>
  );
}

function TetapanBorang({ nilai, onTukar }) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-semibold text-fg-muted">Tajuk kuiz</label>
        <input className="glass-input" value={nilai.tajuk} onChange={(e) => onTukar({ ...nilai, tajuk: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-fg-muted">Markah lulus (%)</label>
          <input type="number" min="1" max="100" className="glass-input" value={nilai.markahLulus} onChange={(e) => onTukar({ ...nilai, markahLulus: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-fg-muted">Maks. percubaan</label>
          <input type="number" min="1" max="10" className="glass-input" value={nilai.maksPercubaan} onChange={(e) => onTukar({ ...nilai, maksPercubaan: e.target.value })} />
        </div>
      </div>
    </div>
  );
}

function BorangSoalan({ nilai, onTukar, onSimpan, onBatal, labelSimpan = "Simpan Soalan" }) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-semibold text-fg-muted">Soalan *</label>
        <textarea className="glass-input min-h-16" value={nilai.soalan} onChange={(e) => onTukar({ ...nilai, soalan: e.target.value })} placeholder="Tulis soalan…" />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            type="radio"
            name="betul"
            checked={Number(nilai.jawapanBetul) === i}
            onChange={() => onTukar({ ...nilai, jawapanBetul: i })}
            className="accent-[#1F9D55]"
            aria-label={`Pilihan ${String.fromCharCode(65 + i)} ialah jawapan betul`}
          />
          <input
            className="glass-input"
            placeholder={`Pilihan ${String.fromCharCode(65 + i)} ${i === 0 ? "(tandakan bulatan jika betul)" : ""}`}
            value={nilai[`pilihan${i}`]}
            onChange={(e) => onTukar({ ...nilai, [`pilihan${i}`]: e.target.value })}
          />
        </div>
      ))}
      <p className="text-[11px] text-fg-faint">Tandakan radio di sebelah pilihan yang betul.</p>
      <div className="flex justify-end gap-2">
        <Butang jenis="kaca" onClick={onBatal}>Batal</Butang>
        <Butang jenis="utama" onClick={onSimpan}>{labelSimpan}</Butang>
      </div>
    </div>
  );
}
