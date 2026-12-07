import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

const JENIS_SAH = ["pdf", "video", "slaid", "pautan", "nota"];

export async function GET(req) {
  await delay();
  const { q, jenis, courseId, lessonId } = getQuery(req);
  const db = await getDb();
  let senarai = db.materials.map((b) => {
    const lesson = db.lessons.find((l) => l.id === b.lessonId);
    const modul = lesson ? db.modules.find((m) => m.id === lesson.moduleId) : null;
    const kursus = modul ? db.courses.find((c) => c.id === modul.courseId) : null;
    return {
      ...b,
      namaPelajaran: lesson ? lesson.tajuk : "-",
      namaModul: modul ? modul.tajuk : "-",
      namaKursus: kursus ? kursus.tajuk : "-",
      courseId: kursus ? kursus.id : null,
    };
  });
  if (q) {
    const s = q.toLowerCase();
    senarai = senarai.filter(
      (b) =>
        b.tajuk.toLowerCase().includes(s) ||
        (b.namaKursus || "").toLowerCase().includes(s)
    );
  }
  if (jenis) senarai = senarai.filter((b) => b.jenis === jenis);
  if (courseId) senarai = senarai.filter((b) => b.courseId === courseId);
  if (lessonId) senarai = senarai.filter((b) => b.lessonId === lessonId);
  return ok(senarai);
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.tajuk || !body.jenis) return fail("Tajuk dan jenis bahan diperlukan.");
    if (!JENIS_SAH.includes(body.jenis)) return fail("Jenis bahan tidak sah.");
    let created;
    await writeDb((db) => {
      const id = genId(db, "materials", "b");
      created = {
        id,
        lessonId: body.lessonId || null,
        tajuk: body.tajuk,
        jenis: body.jenis,
        url: body.url || "",
        teks: body.teks || null,
        saizKB: Number(body.saizKB) || 0,
        dimuatNaikOleh: body.dimuatNaikOleh || null,
      };
      db.materials.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal menambah bahan.", 400);
  }
}
