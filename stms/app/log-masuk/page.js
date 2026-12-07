"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Mail, LockKeyhole, LogIn, AlertCircle } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { Butang } from "@/components/ui";

const DEMO = [
  { emel: "admin@alamin.my", peranan: "Pentadbir", nama: "Ahmad Farid Osman" },
  { emel: "jurulatih@alamin.my", peranan: "Jurulatih", nama: "Faizal Rahman" },
  { emel: "peserta@alamin.my", peranan: "Peserta", nama: "Siti Zahra Mohd Ali" },
];

export default function LogMasuk() {
  const { logMasuk, toast, t } = useApp();
  const router = useRouter();
  const [emel, setEmel] = useState("");
  const [kata, setKata] = useState("");
  const [ralat, setRalat] = useState("");
  const [bekerja, setBekerja] = useState(false);

  const hantar = async (e) => {
    e.preventDefault();
    setRalat("");
    setBekerja(true);
    try {
      const sesi = await api.logMasuk(emel.trim(), kata);
      logMasuk(sesi);
      toast(`Selamat datang, ${sesi.nama}! (${sesi.peranan})`, "kejayaan");
      router.push("/");
    } catch (err) {
      setRalat(err.message || "Emel atau kata laluan tidak sah.");
    } finally {
      setBekerja(false);
    }
  };

  const logCepat = async (d) => {
    setEmel(d.emel);
    setKata("Demo@1234");
    setRalat("");
    setBekerja(true);
    try {
      const sesi = await api.logMasuk(d.emel, "Demo@1234");
      logMasuk(sesi);
      toast(`Selamat datang, ${sesi.nama}! (${sesi.peranan})`, "kejayaan");
      router.push("/");
    } catch (err) {
      setRalat(err.message || "Log masuk gagal.");
    } finally {
      setBekerja(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 py-10">
      <div className="w-full max-w-md">
        <div className="glass animate-fadeIn rounded-3xl p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white shadow-2xl">
              <GraduationCap className="h-9 w-9" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-fg">STMS Al Amin</h1>
            <p className="mt-1 text-xs text-fg-muted">
              Sistem Pengurusan Jurulatih Ringkas · Pengurusan Latihan AI
            </p>
          </div>

          <form onSubmit={hantar} className="space-y-4" aria-label="Borang log masuk">
            <div>
              <label htmlFor="emel" className="mb-1.5 block text-xs font-semibold text-fg-muted">
                {t("log.emel")}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-faint" />
                <input
                  id="emel"
                  type="email"
                  required
                  autoComplete="email"
                  className="glass-input pl-9"
                  placeholder="nama@alamin.my"
                  value={emel}
                  onChange={(e) => setEmel(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label htmlFor="kata" className="mb-1.5 block text-xs font-semibold text-fg-muted">
                {t("log.kata")}
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-faint" />
                <input
                  id="kata"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="glass-input pl-9"
                  placeholder="••••••••"
                  value={kata}
                  onChange={(e) => setKata(e.target.value)}
                />
              </div>
            </div>

            {ralat && (
              <div
                className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-400"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{ralat}</span>
              </div>
            )}

            <Butang jenis="utama" className="w-full !py-2.5" disabled={bekerja} type="submit">
              {bekerja ? (
                "Sedang menyambung…"
              ) : (
                <>
                  <LogIn className="h-4 w-4" /> {t("log.butang")}
                </>
              )}
            </Butang>
          </form>

          <div className="mt-6 border-t border-white/15 pt-4">
            <p className="mb-3 text-center text-[11px] text-fg-faint">
              {t("log.demo")} — pilih akaun di bawah:
            </p>
            <div className="space-y-2">
              {DEMO.map((d) => (
                <button
                  key={d.emel}
                  onClick={() => logCepat(d)}
                  disabled={bekerja}
                  className="glass-hover glass-soft flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left disabled:opacity-60"
                  title={`Log masuk pantas sebagai ${d.peranan}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-fg">{d.nama}</span>
                    <span className="block truncate text-[10px] text-fg-faint">{d.emel}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-primary/90 px-2.5 py-1 text-[10px] font-bold text-white shadow">
                    {t(`peranan.${d.peranan}`)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] text-fg-faint">
          © 2026 Al Amin, Malaysia · Demo sahaja · Zon masa Asia/Kuala_Lumpur
        </p>
      </div>
    </div>
  );
}
