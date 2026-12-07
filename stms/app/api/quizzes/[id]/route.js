import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function GET(req, { params }) {
  await delay();
  const { id } = await params;
  const db = await getDb();
  const q = db.quizzes.find((x) => x.id === id);
  if (!q) return fail("Kuiz tidak dijumpai.", 404);
  const modul = db.modules.find((m) => m.id === q.moduleId);
  const kursus = modul ? db.courses.find((c) => c.id === modul.courseId) : null;
  return ok({
    ...q,
    modulTajuk: modul ? modul.tajuk : "-",
    kursusTajuk: kursus ? kursus.tajuk : "-",
    courseId: kursus ? kursus.id : null,
    trainerId: kursus ? kursus.trainerId : null,
    soalan: db.questions
      .filter((s) => s.quizId === id)
      .sort((a, b) => parseInt(a.id.slice(2)) - parseInt(b.id.slice(2))),
  });
}

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const q = db.quizzes.find((x) => x.id === id);
      if (!q) throw new Error("not-found");
      if (body.tajuk !== undefined) q.tajuk = body.tajuk;
      if (body.markahLulus !== undefined) q.markahLulus = Number(body.markahLulus) || q.markahLulus;
      if (body.maksPercubaan !== undefined) q.maksPercubaan = Number(body.maksPercubaan) || q.maksPercubaan;
      updated = q;
    });
    return ok(updated);
  } catch (e) {
    if (e.message === "not-found") return fail("Kuiz tidak dijumpai.", 404);
    return fail("Gagal mengemas kini kuiz.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const q = db.quizzes.find((x) => x.id === id);
      if (!q) throw new Error("not-found");
      db.quizzes = db.quizzes.filter((x) => x.id !== id);
      db.questions = db.questions.filter((s) => s.quizId !== id);
      db.quizAttempts = db.quizAttempts.filter((a) => a.quizId !== id);
    });
    return ok({ mesej: "Kuiz telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Kuiz tidak dijumpai.", 404);
    return fail("Gagal memadam kuiz.", 400);
  }
}
