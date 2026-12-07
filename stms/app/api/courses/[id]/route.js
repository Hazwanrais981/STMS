import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";
import { courseDetail, enrichCourse } from "@/server/enrich";

export async function GET(req, { params }) {
  await delay();
  const { id } = await params;
  const db = await getDb();
  const c = db.courses.find((x) => x.id === id);
  if (!c) return fail("Kursus tidak dijumpai.", 404);
  return ok(courseDetail(db, c));
}

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const c = db.courses.find((x) => x.id === id);
      if (!c) throw new Error("not-found");
      ["tajuk", "penerangan", "categoryId", "tahap", "tempohJam", "trainerId", "status"].forEach(
        (k) => {
          if (body[k] !== undefined) c[k] = body[k];
        }
      );
      if (typeof c.tempohJam === "string") c.tempohJam = Number(c.tempohJam) || c.tempohJam;
      updated = c;
    });
    return ok(enrichCourse(await getDb(), updated));
  } catch (e) {
    if (e.message === "not-found") return fail("Kursus tidak dijumpai.", 404);
    return fail("Gagal mengemas kini kursus.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const c = db.courses.find((x) => x.id === id);
      if (!c) throw new Error("not-found");
      const modIds = db.modules.filter((m) => m.courseId === id).map((m) => m.id);
      const lessonIds = db.lessons.filter((l) => modIds.includes(l.moduleId)).map((l) => l.id);
      const quizIds = db.quizzes.filter((q) => modIds.includes(q.moduleId)).map((q) => q.id);
      const enrIds = db.enrollments.filter((e) => e.courseId === id).map((e) => e.id);
      db.courses = db.courses.filter((x) => x.id !== id);
      db.modules = db.modules.filter((m) => !modIds.includes(m.id));
      db.lessons = db.lessons.filter((l) => !lessonIds.includes(l.id));
      db.materials = db.materials.filter((b) => !lessonIds.includes(b.lessonId));
      db.quizzes = db.quizzes.filter((q) => !quizIds.includes(q.id));
      db.questions = db.questions.filter((s) => !quizIds.includes(s.quizId));
      db.enrollments = db.enrollments.filter((e) => e.courseId !== id);
      db.progress = db.progress.filter((p) => !enrIds.includes(p.enrollmentId));
      db.quizAttempts = db.quizAttempts.filter((a) => !quizIds.includes(a.quizId));
      db.sessions = db.sessions.filter((s) => s.courseId !== id);
    });
    return ok({ mesej: "Kursus dan data berkaitan telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Kursus tidak dijumpai.", 404);
    return fail("Gagal memadam kursus.", 400);
  }
}
