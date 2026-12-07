"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X, Bot, GraduationCap } from "lucide-react";

// Soal jawab FAQ ringkas (padanan kata kunci, dalam BM).
const KB = [
  {
    kata: ["cara daftar", "cara mendaftar", "bagaimana mendaftar", "daftar", "mendaftar", "signup", "tarik diri"],
    jawab:
      "Untuk mendaftar kursus: 1) Log masuk sebagai Peserta, 2) Buka halaman Kursus, 3) Tekan butang Daftar pada kad kursus pilihan anda. Kursus akan muncul dalam Kursus Saya dan anda boleh mula belajar serta-merta.",
  },
  {
    kata: ["senarai kursus", "senarai kursus apa", "kursus", "kursus apa", "latihan"],
    jawab:
      "Kursus semasa di STMS Al Amin: Pengenalan Kecerdasan Buatan (AI), Asas Pembelajaran Mesin, AI Generatif dan Prompt Engineering, Python untuk Sains Data, Pembelajaran Mendalam, Etika & Tadbir Urus AI, AI untuk Produktiviti Pejabat dan Membina Aplikasi AI dengan API. Layari halaman Kursus untuk senarai penuh.",
  },
  {
    kata: ["kuiz", "quiz", "markah lulus", "percubaan"],
    jawab:
      "Setiap modul mempunyai kuiz pilihan berganda. Markah lulus ialah 60% dan had percubaan ialah 3 kali setiap kuiz. Penilaian dibuat secara automatik dan anda dapat melihat jawapan yang betul selepas menghantar.",
  },
  {
    kata: ["sijil", "certificate", "piagam"],
    jawab:
      "Sijil penyiapan boleh dimuat turun apabila kemajuan kursus anda mencapai 100% dan semua kuiz telah lulus. Tekan butang 'Muat Turun Sijil' dalam bilik belajar untuk mencetak sijil anda.",
  },
  {
    kata: ["jadual", "sesi", "kelas", "zoom", "tarikh latihan"],
    jawab:
      "Jadual latihan boleh dilihat di halaman Jadual dalam bentuk senarai dan kalendar. Sesi diadakan di Bilik Latihan Al Amin (Kuala Lumpur), Al Amin Hub (Shah Alam), Johor Bahru atau melalui Zoom.",
  },
  {
    kata: ["kata laluan", "password", "log masuk", "login", "akaun"],
    jawab:
      "Akaun demo boleh digunakan: admin@alamin.my (Pentadbir), jurulatih@alamin.my (Jurulatih) dan peserta@alamin.my (Peserta). Kata laluan demo ialah Demo@1234.",
  },
  {
    kata: ["hubungi", "kontak", "contact", "emel", "telefon"],
    jawab:
      "Anda boleh menghubungi pentadbir STMS Al Amin di emel admin@alamin.my atau semasa sesi latihan di Bilik Latihan Al Amin, Kuala Lumpur.",
  },
];

function jawabFAQ(teks) {
  const s = teks.toLowerCase();
  // Padanan kata kunci paling khusus (paling panjang) supaya frasa seperti
  // "cara daftar kursus" memadankan jawapan pendaftaran, bukan senarai kursus.
  let terbaik = null;
  let panjangMax = -1;
  for (const item of KB) {
    for (const k of item.kata) {
      if (s.includes(k) && k.length > panjangMax) {
        panjangMax = k.length;
        terbaik = item;
      }
    }
  }
  if (terbaik) return terbaik.jawab;
  return "Maaf, saya belum faham soalan anda. Anda boleh bertanya tentang: senarai kursus, cara daftar kursus, peraturan kuiz, sijil, jadual latihan atau cara hubungi pentadbir.";
}

export default function Chatbot() {
  const [terbuka, setTerbuka] = useState(false);
  const [mesej, setMesej] = useState([
    {
      dari: "bot",
      teks: "Salam! Saya BOT Bantu STMS Al Amin. Ada apa yang boleh saya bantu? Contoh: 'senarai kursus', 'cara daftar', 'peraturan kuiz'.",
    },
  ]);
  const [input, setInput] = useState("");
  const [menaip, setMenaip] = useState(false);
  const hujungRef = useRef(null);

  useEffect(() => {
    hujungRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mesej, terbuka]);

  const hantar = (teks) => {
    const bersih = teks.trim();
    if (!bersih || menaip) return;
    setMesej((m) => [...m, { dari: "saya", teks: bersih }]);
    setInput("");
    setMenaip(true);
    setTimeout(() => {
      setMesej((m) => [...m, { dari: "bot", teks: jawabFAQ(bersih) }]);
      setMenaip(false);
    }, 450);
  };

  const cadangan = ["Senarai kursus", "Cara daftar kursus", "Peraturan kuiz", "Sijil"];

  return (
    <>
      <button
        onClick={() => setTerbuka((v) => !v)}
        className="glass fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full !bg-primary text-white shadow-2xl transition hover:scale-105 hover:bg-primary-light"
        aria-label="Buka chat bantuan"
      >
        {terbuka ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {terbuka && (
        <div className="glass fixed bottom-24 right-5 z-[60] flex h-[28rem] w-[min(92vw,22rem)] flex-col overflow-hidden rounded-2xl animate-fadeIn">
          <div className="flex items-center gap-2 border-b border-white/15 bg-primary/80 px-4 py-3 text-white">
            <GraduationCap className="h-5 w-5" />
            <div className="flex-1">
              <p className="text-sm font-bold">BOT Bantu STMS</p>
              <p className="text-[10px] opacity-80">Soalan Lazim · Balasan automatik</p>
            </div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 scroll-halus">
            {mesej.map((m, i) => (
              <div key={i} className={`flex ${m.dari === "saya" ? "justify-end" : "justify-start"}`}>
                {m.dari === "bot" && <Bot className="mr-2 mt-1 h-4 w-4 shrink-0 text-primary-light" />}
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                    m.dari === "saya"
                      ? "rounded-br-sm bg-primary text-white"
                      : "glass-soft rounded-bl-sm text-fg"
                  }`}
                >
                  {m.teks}
                </div>
              </div>
            ))}
            {menaip && <div className="glass-soft inline-block rounded-2xl px-3 py-2 text-xs text-fg-faint">BOT sedang menaip…</div>}
            <div ref={hujungRef} />
          </div>
          <div className="flex flex-wrap gap-1.5 px-3 pb-1">
            {cadangan.map((c) => (
              <button
                key={c}
                onClick={() => hantar(c)}
                className="glass-soft rounded-full px-2.5 py-1 text-[10px] text-fg-muted transition hover:text-fg"
              >
                {c}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2 border-t border-white/15 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              hantar(input);
            }}
          >
            <input
              className="glass-input"
              placeholder="Tulis soalan anda…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Mesej chat"
            />
            <button
              type="submit"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-light disabled:opacity-50"
              disabled={!input.trim() || menaip}
              aria-label="Hantar"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
