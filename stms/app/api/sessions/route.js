import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";
import { enrichSession } from "@/server/enrich";

export async function GET(req) {
  await delay();
  const { courseId, trainerId, userId, bulan } = getQuery(req);
  const db = await getDb();
  let senarai = db.sessions.map((s) => enrichSession(db, s));
  if (courseId) senarai = senarai.filter((s) => s.courseId === courseId);
  if (trainerId) senarai = senarai.filter((s) => s.trainerId === trainerId);
  if (bulan) senarai = senarai.filter((s) => s.tarikh.startsWith(bulan));
  if (userId) {
    const kursusSaya = db.enrollments.filter((e) => e.userId === userId).map((e) => e.courseId);
    senarai = senarai.filter((s) => kursusSaya.includes(s.courseId));
  }
  return ok(senarai.sort((a, b) => (a.tarikh > b.tarikh ? 1 : -1)));
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.courseId || !body.tarikh || !body.masaMula || !body.masaTamat)
      return fail("Kursus, tarikh dan masa diperlukan.");
    const db = await getDb();
    const kursus = db.courses.find((c) => c.id === body.courseId);
    if (!kursus) return fail("Kursus tidak dijumpai.", 404);
    let created;
    await writeDb((d) => {
      const id = genId(d, "sessions", "s");
      created = {
        id,
        courseId: body.courseId,
        trainerId: kursus.trainerId,
        tarikh: body.tarikh,
        masaMula: body.masaMula,
        masaTamat: body.masaTamat,
        lokasi: body.lokasi || "Bilik Latihan Al Amin, Kuala Lumpur",
        kapasiti: Number(body.kapasiti) || 25,
      };
      d.sessions.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal mencipta sesi.", 400);
  }
}
