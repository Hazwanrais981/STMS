import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { sessionId } = getQuery(req);
  const db = await getDb();
  let senarai = db.attendance.map((a) => {
    const u = db.users.find((x) => x.id === a.userId);
    return { ...a, nama: u ? u.nama : "Peserta" };
  });
  if (sessionId) senarai = senarai.filter((a) => a.sessionId === sessionId);
  return ok(senarai);
}

// POST: simpan kehadiran sekaligus (ganti rekod sesi tersebut)
export async function POST(req) {
  await delay();
  try {
    const { sessionId, rekod } = await req.json();
    if (!sessionId || !Array.isArray(rekod)) return fail("sessionId dan rekod diperlukan.");
    const db = await getDb();
    const sesi = db.sessions.find((s) => s.id === sessionId);
    if (!sesi) return fail("Sesi tidak dijumpai.", 404);
    await writeDb((d) => {
      d.attendance = d.attendance.filter((a) => a.sessionId !== sessionId);
      for (const r of rekod) {
        if (!["hadir", "tidak hadir", "lewat"].includes(r.status)) continue;
        d.attendance.push({
          id: genId(d, "attendance", "hd"),
          sessionId,
          userId: r.userId,
          status: r.status,
        });
      }
    });
    return ok({ mesej: "Kehadiran telah disimpan." });
  } catch {
    return fail("Gagal menyimpan kehadiran.", 400);
  }
}
