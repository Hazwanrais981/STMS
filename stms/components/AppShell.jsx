"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Users,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Globe2,
  Bell,
  GraduationCap,
  ChevronDown,
  ShieldAlert,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import NotificationBell from "@/components/NotificationBell";
import Chatbot from "@/components/Chatbot";
import { Avatar } from "@/components/ui";

const NAV = [
  { href: "/", kunci: "nav.papan", ikon: LayoutDashboard, peranan: ["Pentadbir", "Jurulatih", "Peserta"], asal: true },
  { href: "/kursus", kunci: "nav.kursus", ikon: BookOpen, peranan: ["Pentadbir", "Jurulatih", "Peserta"] },
  { href: "/bahan", kunci: "nav.bahan", ikon: Video, peranan: ["Pentadbir", "Jurulatih", "Peserta"] },
  { href: "/jurulatih", kunci: "nav.jurulatih", ikon: Users, peranan: ["Pentadbir", "Peserta"] },
  { href: "/jadual", kunci: "nav.jadual", ikon: CalendarDays, peranan: ["Pentadbir", "Jurulatih", "Peserta"] },
  { href: "/laporan", kunci: "nav.laporan", ikon: BarChart3, peranan: ["Pentadbir", "Jurulatih"] },
  { href: "/tetapan", kunci: "nav.tetapan", ikon: Settings, peranan: ["Pentadbir", "Jurulatih", "Peserta"] },
];

export default function AppShell({ children, tajuk, peranan }) {
  const { sesi, siap, logKeluar, tema, setTema, bahasa, setBahasa, t } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [profilTerbuka, setProfilTerbuka] = useState(false);

  useEffect(() => {
    if (!siap) return;
    if (!sesi) {
      router.replace("/log-masuk");
      return;
    }
    if (peranan && !peranan.includes(sesi.peranan)) {
      router.replace("/akses-ditolak");
    }
  }, [siap, sesi, peranan, router]);

  // tutup menu mudah alih setelah navigasi
  useEffect(() => {
    setMenuTerbuka(false);
    setProfilTerbuka(false);
  }, [pathname]);

  if (!siap) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="glass rounded-2xl px-6 py-4 text-sm text-fg-muted">Sedang memuatkan STMS…</div>
      </div>
    );
  }

  if (!sesi) return null;
  if (peranan && !peranan.includes(sesi.peranan)) return null;

  const senaraiNav = NAV.filter((n) => n.peranan.includes(sesi.peranan));

  const padamSesi = async () => {
    await logKeluar();
    router.push("/log-masuk");
  };

  const KandunganMenu = (
    <>
      <div className="flex items-center gap-3 px-4 py-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-lg">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div className="leading-tight">
          <p className="text-base font-extrabold tracking-wide text-fg">STMS</p>
          <p className="text-[10px] text-fg-faint">Al Amin · Malaysia</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Navigasi utama">
        {senaraiNav.map((n) => {
          const Ikon = n.ikon;
          const aktif = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
          return (
            <a
              key={n.href}
              href={n.href}
              aria-current={aktif ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                aktif
                  ? "bg-primary font-semibold text-white shadow-lg"
                  : "text-fg-muted hover:bg-white/10 hover:text-fg"
              }`}
            >
              <Ikon className="h-4 w-4 shrink-0" />
              <span className="truncate">{t(n.kunci)}</span>
            </a>
          );
        })}
      </nav>
      <div className="glass-soft m-3 rounded-xl p-3">
        <div className="flex items-center gap-3">
          <Avatar nama={sesi.nama} id={sesi.id} saiz="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-fg">{sesi.nama}</p>
            <p className="text-[10px] text-fg-faint">{t(`peranan.${sesi.peranan}`)}</p>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex min-h-screen flex-1 flex-col lg:flex-row">
        {/* Sidebar desktop */}
        <aside className="glass sticky top-4 hidden h-[calc(100vh-2rem)] w-60 shrink-0 flex-col rounded-2xl m-4 mb-0 mr-0 lg:flex" aria-label="Sidebar">
          {KandunganMenu}
        </aside>

        {/* Kawasan utama */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Bar atas */}
          <header className="glass sticky top-4 z-40 mx-4 mt-4 flex items-center gap-1.5 rounded-2xl px-2 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
            <button
              className="glass-soft flex h-9 w-9 items-center justify-center rounded-xl text-fg-muted lg:hidden"
              onClick={() => setMenuTerbuka(true)}
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="min-w-0 flex-1 truncate text-sm font-bold text-fg sm:text-lg">{tajuk}</h1>

            <NotificationBell />

            <button
              onClick={() => setTema(tema === "gelap" ? "cerah" : "gelap")}
              className="glass-soft flex h-9 w-9 items-center justify-center rounded-xl text-fg-muted transition hover:text-fg"
              aria-label={tema === "gelap" ? t("top.temaCerah") : t("top.temaGelap")}
              title={tema === "gelap" ? t("top.temaCerah") : t("top.temaGelap")}
            >
              {tema === "gelap" ? <Sun className="h-4 w-4 sm:h-5 sm:w-5" /> : <Moon className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>

            <button
              onClick={() => setBahasa(bahasa === "bm" ? "en" : "bm")}
              className="glass-soft flex h-9 min-w-9 items-center justify-center gap-1 rounded-xl px-2 text-xs font-bold uppercase text-fg-muted transition hover:text-fg"
              aria-label="Tukar bahasa BM/EN"
              title="Tukar bahasa BM/EN"
            >
              <Globe2 className="h-4 w-4" />
              {bahasa === "bm" ? "BM" : "EN"}
            </button>

            {/* Menu profil */}
            <div className="relative">
              <button
                onClick={() => setProfilTerbuka((v) => !v)}
                className="glass-soft flex min-h-9 items-center gap-2 rounded-xl py-1 pl-1 pr-2 text-left transition hover:bg-white/15"
                aria-label="Menu profil"
                aria-expanded={profilTerbuka}
              >
                <Avatar nama={sesi.nama} id={sesi.id} saiz="xs" />
                <span className="hidden max-w-28 truncate text-xs font-semibold text-fg sm:block">{sesi.nama}</span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-fg-faint sm:block" />
              </button>
              {profilTerbuka && (
                <div className="glass absolute right-0 top-11 z-50 w-56 rounded-2xl p-3 animate-fadeIn">
                  <div className="flex items-center gap-3 border-b border-white/15 pb-3">
                    <Avatar nama={sesi.nama} id={sesi.id} saiz="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-fg">{sesi.nama}</p>
                      <p className="truncate text-[10px] text-fg-faint">{sesi.emel}</p>
                      <p className="text-[10px] text-primary-light">{t(`peranan.${sesi.peranan}`)}</p>
                    </div>
                  </div>
                  <button
                    onClick={padamSesi}
                    className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-400 transition hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" /> {t("umum.logKeluar")}
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* Kandungan halaman */}
          <main className="mx-4 mb-6 mt-4 min-w-0 flex-1 animate-fadeIn pb-6" role="main">
            {children}
          </main>
        </div>
      </div>

      {/* Footer melekat di bawah */}
      <footer className="mt-auto px-4 pb-4">
        <div className="glass flex flex-col items-center justify-between gap-1 rounded-2xl px-5 py-3 text-[11px] text-fg-faint sm:flex-row">
          <span>© 2026 STMS · Al Amin, Malaysia</span>
          <span>Sistem Pengurusan Jurulatih Ringkas · Zon masa Asia/Kuala_Lumpur</span>
        </div>
      </footer>

      {/* Menu mudah alih (drawer) */}
      {menuTerbuka && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMenuTerbuka(false)} />
          <div className="glass relative flex h-full w-72 max-w-[85vw] flex-col rounded-r-2xl">
            <button
              className="absolute right-3 top-3 rounded-lg p-2 text-fg-muted hover:bg-white/10"
              onClick={() => setMenuTerbuka(false)}
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
            {KandunganMenu}
          </div>
        </div>
      )}

      <Chatbot />
    </div>
  );
}
