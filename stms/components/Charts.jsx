"use client";
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { GlassCard, EmptyState } from "@/components/ui";
import { BarChart2 } from "lucide-react";

const WARNA = ["#2e6da4", "#27ae60", "#e67e22", "#8e44ad", "#16a085", "#c0392b", "#2980b9", "#d4ac0d"];

// Pengesan lebar skrin supaya carta boleh bertukar kepada bar melintang pada telefon.
function gunaLayarSempit() {
  const [sempit, setSempit] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const fn = () => setSempit(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return sempit;
}

function Petunjuk({ aktif, label, payload }) {
  if (!aktif?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs text-fg">
      <p className="font-bold">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="text-fg-muted">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

// Pendekkan label paksi supaya tidak terpotong atau melimpah keluar kad.
function pendekLabel(v, maks = 16) {
  const s = String(v ?? "");
  return s.length > maks ? s.slice(0, maks - 1) + "…" : s;
}

// Carta bar dengan label BM: gunakan <p> terjemahan statik.
// Pada telefon (<640px), carta bertukar kepada bar melintang supaya
// nama kursus kekal mudah dibaca tanpa pertindihan.
export function BarCarta({ data, kunciX, kunciY, labelY = "Jumlah", tinggi = 260, namaKunci }) {
  const sempit = gunaLayarSempit();
  if (!data || !data.length) {
    return (
      <GlassCard className="p-4">
        <EmptyState mesej="Tiada data untuk carta" />
      </GlassCard>
    );
  }
  const miring = !sempit && data.length > 5;
  const tinggiMudahAlih = sempit && data.length > 3 ? data.length * 44 + 24 : tinggi;
  return (
    <GlassCard className="p-4 pb-6">
      {namaKunci ? <h3 className="mb-3 text-sm font-bold text-fg">{namaKunci}</h3> : null}
      <div style={{ width: "100%", height: sempit ? tinggiMudahAlih : tinggi }}>
        <ResponsiveContainer>
          {sempit ? (
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.12)" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--fg-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey={kunciX}
                width={116}
                tickFormatter={(v) => pendekLabel(v, 16)}
                tick={{ fill: "var(--fg-muted)", fontSize: 10 }}
                axisLine={{ stroke: "rgba(255,255,255,0.2)" }}
                tickLine={false}
              />
              <Tooltip content={<Petunjuk />} cursor={{ fill: "rgba(255,255,255,0.08)" }} />
              <Bar dataKey={kunciY} name={labelY} radius={[0, 8, 8, 0]} maxBarSize={20}>
                {data.map((_, i) => (
                  <Cell key={i} fill={WARNA[i % WARNA.length]} />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: miring ? 16 : 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.12)" vertical={false} />
              <XAxis
                dataKey={kunciX}
                tickFormatter={(v) => pendekLabel(v, 16)}
                tick={{ fill: "var(--fg-muted)", fontSize: 11 }}
                axisLine={{ stroke: "rgba(255,255,255,0.2)" }}
                tickLine={false}
                interval={0}
                angle={miring ? -20 : 0}
                textAnchor={miring ? "end" : "middle"}
                height={miring ? 58 : 28}
              />
              <YAxis tick={{ fill: "var(--fg-muted)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<Petunjuk />} cursor={{ fill: "rgba(255,255,255,0.08)" }} />
              <Bar dataKey={kunciY} name={labelY} radius={[8, 8, 0, 0]} maxBarSize={42}>
                {data.map((_, i) => (
                  <Cell key={i} fill={WARNA[i % WARNA.length]} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

export { BarChart2 };
