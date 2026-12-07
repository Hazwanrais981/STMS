import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";
import { enrichCourse } from "@/server/enrich";

export async function GET(req) {
  await delay();
  const { q, categoryId, tahap, status, trainerId, sort = "terbaru", page = "1", limit = "12", userId } = getQuery(req);
  const db = await getDb();
  let senarai = db.courses.map((c) => enrichCourse(db, c));
  if (q) {
    const s = q.toLowerCase();
    senarai = senarai.filter(
      (c) =>
        c.tajuk.toLowerCase().includes(s) ||
        (c.penerangan || "").toLowerCase().includes(s) ||
        (c.categoryNama || "").toLowerCase().includes(s)
    );
  }
  if (categoryId) senarai = senarai.filter((c) => c.categoryId === categoryId);
  if (tahap) senarai = senarai.filter((c) => c.tahap === tahap);
  if (status) senarai = senarai.filter((c) => c.status === status);
  if (trainerId) senarai = senarai.filter((c) => c.trainerId === trainerId);
  if (sort === "tajuk") senarai.sort((a, b) => a.tajuk.localeCompare(b.tajuk));
  else if (sort === "tempoh") senarai.sort((a, b) => b.tempohJam - a.tempohJam);
  else if (sort === "popular") senarai.sort((a, b) => b.jumlahPeserta - a.jumlahPeserta);
  else senarai.sort((a, b) => (a.tarikhCipta < b.tarikhCipta ? 1 : -1));

  const pg = Math.max(1, parseInt(page, 10) || 1);
  const lm = Math.max(1, parseInt(limit, 10) || 12);
  const jumlah = senarai.length;
  const muka = senarai.slice((pg - 1) * lm, pg * lm);
  return ok({ senarai: muka, jumlah, mukaSemasa: pg, jumlahMuka: Math.max(1, Math.ceil(jumlah / lm)) });
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.tajuk) return fail("Tajuk kursus diperlukan.");
    let created;
    await writeDb((db) => {
      const id = genId(db, "courses", "c");
      created = {
        id,
        tajuk: body.tajuk,
        penerangan: body.penerangan || "",
        categoryId: body.categoryId || "cat1",
        tahap: body.tahap || "Pemula",
        tempohJam: Number(body.tempohJam) || 4,
        trainerId: body.trainerId || null,
        gambar: null,
        status: "draf",
        tarikhCipta: new Date().toISOString().slice(0, 10),
      };
      db.courses.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal mencipta kursus.", 400);
  }
}
