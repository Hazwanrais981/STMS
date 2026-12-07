import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

// GET kemajuan pelajaran bagi sesuatu pendaftaran
export async function GET(req) {
  await delay();
  const { enrollmentId } = getQuery(req);
  if (!enrollmentId) return fail("enrollmentId diperlukan.");
  const db = await getDb();
  const senarai = db.progress.filter((p) => p.enrollmentId === enrollmentId);
  return ok(senarai);
}

// POST: tandakan pelajaran selesai / belum selesai, kemudian
// kira semula peratusan kemajuan pendaftaran.
export async function POST(req) {
  await delay();
  try {
    const { enrollmentId, lessonId, selesai } = await req.json();
    if (!enrollmentId || !lessonId) return fail("enrollmentId dan lessonId diperlukan.");
    let enrollment;
    await writeDb((db) => {
      const e = db.enrollments.find((x) => x.id === enrollmentId);
      if (!e) throw new Error("no-enr");
      const kursus = db.courses.find((c) => c.id === e.courseId);
      if (!kursus) throw new Error("no-enr");
      const modIds = db.modules.filter((m) => m.courseId === e.courseId).map((m) => m.id);
      const lessons = db.lessons.filter((l) => modIds.includes(l.moduleId));

      const idx = db.progress.findIndex((p) => p.enrollmentId === enrollmentId && p.lessonId === lessonId);
      const sedia = Boolean(db.progress[idx]?.selesai);
      const nilai = selesai !== undefined ? Boolean(selesai) : !sedia;
      if (idx >= 0) {
        db.progress[idx].selesai = nilai;
        db.progress[idx].tarikhSelesai = nilai ? new Date().toISOString().slice(0, 10) : null;
      } else {
        db.progress.push({
          id: genId(db, "progress", "pg"),
          enrollmentId,
          lessonId,
          selesai: nilai,
          tarikhSelesai: nilai ? new Date().toISOString().slice(0, 10) : null,
        });
      }
      const selesaiSet = new Set(
        db.progress.filter((p) => p.enrollmentId === enrollmentId && p.selesai).map((p) => p.lessonId)
      );
      const pct = lessons.length ? Math.round((selesaiSet.size / lessons.length) * 100) : 0;
      e.kemajuanPeratus = pct;
      e.status = pct === 100 ? "selesai" : "aktif";
      enrollment = e;
    });
    return ok(enrollment);
  } catch (e) {
    if (e.message === "no-enr") return fail("Pendaftaran tidak dijumpai.", 404);
    return fail("Gagal mengemas kini kemajuan.", 400);
  }
}
