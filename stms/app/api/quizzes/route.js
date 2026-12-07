import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { moduleId, courseId } = getQuery(req);
  const db = await getDb();
  let senarai = db.quizzes.map((q) => ({
    ...q,
    jumlahSoalan: db.questions.filter((s) => s.quizId === q.id).length,
  }));
  if (moduleId) senarai = senarai.filter((q) => q.moduleId === moduleId);
  if (courseId) {
    const modIds = db.modules.filter((m) => m.courseId === courseId).map((m) => m.id);
    senarai = senarai.filter((q) => modIds.includes(q.moduleId));
  }
  return ok(senarai);
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.moduleId || !body.tajuk) return fail("Modul dan tajuk kuiz diperlukan.");
    let created;
    await writeDb((db) => {
      const id = genId(db, "quizzes", "qz");
      created = {
        id,
        moduleId: body.moduleId,
        tajuk: body.tajuk,
        markahLulus: Number(body.markahLulus) || 60,
        maksPercubaan: Number(body.maksPercubaan) || 3,
      };
      db.quizzes.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal mencipta kuiz.", 400);
  }
}
