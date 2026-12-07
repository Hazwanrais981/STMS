import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { courseId } = getQuery(req);
  const db = await getDb();
  let senarai = db.modules;
  if (courseId) senarai = senarai.filter((m) => m.courseId === courseId);
  return ok(senarai.sort((a, b) => (a.courseId === b.courseId ? a.susunan - b.susunan : 0)));
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.courseId || !body.tajuk) return fail("Kursus dan tajuk modul diperlukan.");
    let created;
    await writeDb((db) => {
      const id = genId(db, "modules", "m");
      const susunan =
        db.modules.filter((m) => m.courseId === body.courseId).length + 1;
      created = { id, courseId: body.courseId, tajuk: body.tajuk, susunan };
      db.modules.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal menambah modul.", 400);
  }
}
