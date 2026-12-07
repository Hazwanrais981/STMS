"use client";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { GlassCard, Butang } from "@/components/ui";
import { useApp } from "@/lib/app-context";

export default function AksesDitolak() {
  const { sesi, t } = useApp();
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <GlassCard className="max-w-md p-8 text-center">
        <ShieldAlert className="mx-auto h-14 w-14 text-rose-400" />
        <h1 className="mt-4 text-xl font-extrabold text-fg">Akses Ditolak</h1>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          Halaman ini tidak dibenarkan untuk peranan anda
          {sesi ? ` (${t(`peranan.${sesi.peranan}`)})` : ""}. Sila hubungi pentadbir sistem jika anda
          memerlukan akses tambahan.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <a href="/">
            <Butang jenis="utama">
              <ArrowLeft className="h-4 w-4" /> Kembali ke Papan Pemuka
            </Butang>
          </a>
          <a href="/log-masuk">
            <Butang jenis="kaca">Tukar Akaun</Butang>
          </a>
        </div>
      </GlassCard>
    </div>
  );
}
