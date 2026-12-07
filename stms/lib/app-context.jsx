"use client";
// Pembekal konteks aplikasi: sesi, tema, bahasa (i18n) & toast.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { terjemah } from "@/lib/i18n";
import { api } from "@/lib/services/api";

const Ctx = createContext(null);

const KUNCI_SESI = "stms_sesi";
const KUNCI_TEMA = "stms_tema";
const KUNCI_BAHASA = "stms_bahasa";

export function AppProvider({ children }) {
  const [sesi, setSesi] = useState(null);
  const [siap, setSiap] = useState(false);
  const [tema, setTema] = useState("gelap");
  const [bahasa, setBahasa] = useState("bm");
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // pulihkan sesi / tetapan daripada storan tempatan
    try {
      const s = JSON.parse(localStorage.getItem(KUNCI_SESI) || "null");
      if (s && s.id && s.peranan) setSesi(s);
    } catch {}
    const t = localStorage.getItem(KUNCI_TEMA);
    if (t === "cerah" || t === "gelap") setTema(t);
    const b = localStorage.getItem(KUNCI_BAHASA);
    if (b === "bm" || b === "en") setBahasa(b);
    setSiap(true);
  }, []);

  useEffect(() => {
    if (!siap) return;
    document.documentElement.classList.toggle("light", tema === "cerah");
    document.documentElement.classList.toggle("dark", tema === "gelap");
    localStorage.setItem(KUNCI_TEMA, tema);
  }, [tema, siap]);

  useEffect(() => {
    if (!siap) return;
    localStorage.setItem(KUNCI_BAHASA, bahasa);
    document.documentElement.lang = bahasa;
  }, [bahasa, siap]);

  const logMasuk = useCallback((data) => {
    localStorage.setItem(KUNCI_SESI, JSON.stringify(data));
    setSesi(data);
  }, []);

  const logKeluar = useCallback(async () => {
    try {
      await api.logKeluar();
    } catch {}
    localStorage.removeItem(KUNCI_SESI);
    setSesi(null);
  }, []);

  const t = useCallback(
    (kunci) => terjemah(bahasa, kunci),
    [bahasa]
  );

  const toast = useCallback((mesej, jenis = "info") => {
    const id = Date.now() + Math.random();
    setToasts((ts) => [...ts, { id, mesej, jenis }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3600);
  }, []);

  const value = {
    sesi,
    siap,
    logMasuk,
    logKeluar,
    tema,
    setTema: (v) => setTema(v),
    bahasa,
    setBahasa: (v) => setBahasa(v),
    t,
    toast,
    toasts,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp mesti berada dalam AppProvider");
  return c;
}
