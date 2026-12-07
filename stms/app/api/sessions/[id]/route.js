import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";
import { enrichSession } from "@/server/enrich";

export async function GET(req, { params }) {
  await delay();
  const { id } = await params;
  const db = await getDb();
  const s = db.sessions.find((x) => x.id === id);
  if (!s) return fail("Sesi tidak dijumpai.", 404);
  const sesi = enrichSession(db, s);
  // peserta yang berdaftar kursus sesi ini
  const peserta = db.enrollments
    .filter((e) => e.courseId === s.courseId)
    .map((e) => {
      const u = db.users.find((x) => x.id === e.userId);
      const att = db.attendance.find((a) => a.sessionId === id && a.userId === e.userId);
      return {
        userId: e.userId,
        nama: u ? u.nama : "Peserta",
        emel: u ? u.emel : "-",
        kemajuanPeratus: e.kemajuanPeratus,
        statusKehadiran: att ? att.status : null,
      };
    });
  return ok({ ...sesi, peserta });
}

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const s = db.sessions.find((x) => x.id === id);
      if (!s) throw new Error("not-found");
      ["tarikh", "masaMula", "masaTamat", "lokasi", "trainerId", "courseId"].forEach((k) => {
        if (body[k] !== undefined) s[k] = body[k];
      });
      if (body.kapasiti !== undefined) s.kapasiti = Number(body.kapasiti) || s.kapasiti;
      updated = s;
    });
    return ok(updated);
  } catch (e) {
    if (e.message === "not-found") return fail("Sesi tidak dijumpai.", 404);
    return fail("Gagal mengemas kini sesi.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const s = db.sessions.find((x) => x.id === id);
      if (!s) throw new Error("not-found");
      db.sessions = db.sessions.filter((x) => x.id !== id);
      db.attendance = db.attendance.filter((a) => a.sessionId !== id);
    });
    return ok({ mesej: "Sesi telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Sesi tidak dijumpai.", 404);
    return fail("Gagal memadam sesi.", 400);
  }
}
