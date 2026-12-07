import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { moduleId, courseId } = getQuery(req);
  const db = await getDb();
  let senarai = db.lessons;
  if (moduleId) senarai = senarai.filter((l) => l.moduleId === moduleId);
  if (courseId) {
    const modIds = db.modules.filter((m) => m.courseId === courseId).map((m) => m.id);
    senarai = senarai.filter((l) => modIds.includes(l.moduleId));
  }
  return ok(senarai.sort((a, b) => a.susunan - b.susunan));
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.moduleId || !body.tajuk) return fail("Modul dan tajuk pelajaran diperlukan.");
    let created;
    await writeDb((db) => {
      const id = genId(db, "lessons", "l");
      const susunan =
        db.lessons.filter((l) => l.moduleId === body.moduleId).length + 1;
      created = {
        id,
        moduleId: body.moduleId,
        tajuk: body.tajuk,
        kandungan: body.kandungan || "",
        tempohMinit: Number(body.tempohMinit) || 15,
        susunan,
      };
      db.lessons.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal menambah pelajaran.", 400);
  }
}
