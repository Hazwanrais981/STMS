// Utiliti biasa: tarikh, avatar, CSV, dsb.

// Format tarikh DD/MM/YYYY (zon waktu Asia/Kuala_Lumpur)
export function tarikhFmt(iso) {
  if (!iso) return "-";
  const d = new Date(iso + (iso.length <= 10 ? "T00:00:00" : ""));
  if (isNaN(d.getTime())) return iso;
  const opciones = { timeZone: "Asia/Kuala_Lumpur" };
  const d2 = new Date(d.toLocaleString("en-US", opciones));
  const dd = String(d2.getDate()).padStart(2, "0");
  const mm = String(d2.getMonth() + 1).padStart(2, "0");
  const yyyy = d2.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function hariIniISO() {
  const now = new Date();
  const d2 = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kuala_Lumpur" }));
  return `${d2.getFullYear()}-${String(d2.getMonth() + 1).padStart(2, "0")}-${String(d2.getDate()).padStart(2, "0")}`;
}

// Perwakilan permulaan nama untuk avatar
export function initials(nama) {
  if (!nama) return "?";
  const bahagian = nama.trim().split(/\s+/);
  const g = (bahagian[0] || "").charAt(0) + (bahagian[bahagian.length - 1] || " ").charAt(0);
  return g.toUpperCase();
}

const WARNA_AVATAR = [
  "bg-emerald-600",
  "bg-teal-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-violet-600",
  "bg-cyan-700",
  "bg-lime-700",
  "bg-orange-700",
];

export function warnaAvatar(idAtauNama) {
  const s = String(idAtauNama || "x");
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return WARNA_AVATAR[h % WARNA_AVATAR.length];
}

// Graduan hiasan bagi kad kursus (tiada imej luaran diperlukan)
const GRADIEN_KURSUS = [
  "linear-gradient(135deg,#1f4e79 0%,#2e6da4 60%,#3f8ecf 100%)",
  "linear-gradient(135deg,#0e2a4d 0%,#1f4e79 55%,#27ae60 140%)",
  "linear-gradient(135deg,#2e6da4 0%,#46b1e0 100%)",
  "linear-gradient(135deg,#122b4d 0%,#3d7ab5 100%)",
  "linear-gradient(135deg,#1f4e79 0%,#7fb3d5 120%)",
  "linear-gradient(135deg,#0b2239 0%,#2e86ab 100%)",
  "linear-gradient(135deg,#1d3f63 0%,#79b8d6 130%)",
  "linear-gradient(135deg,#16395c 0%,#4a90c2 100%)",
];

export function gradienKursus(id) {
  const n = parseInt(String(id || "").replace(/\D/g, ""), 10) || 0;
  return GRADIEN_KURSUS[n % GRADIEN_KURSUS.length];
}

// Muat turun CSV (blob pihak klien)
export function muatTurunCSV(namaFail, baris) {
  if (!baris.length) return;
  const kepala = Object.keys(baris[0]);
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [kepala.map(escape).join(","), ...baris.map((r) => kepala.map((k) => escape(r[k])).join(","))].join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFail;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function persenFmt(n) {
  return `${Math.round(n || 0)}%`;
}
