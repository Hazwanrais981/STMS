import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { q, kepakaran, page = "1", limit = "6" } = getQuery(req);
  const db = await getDb();
  let senarai = db.trainers.map((t) => {
    const user = db.users.find((u) => u.id === t.userId);
    const kursus = db.courses.filter((c) => c.trainerId === t.id);
    const peserta = db.enrollments.filter((e) => kursus.some((c) => c.id === e.courseId));
    return {
      ...t,
      nama: user ? user.nama : t.nama,
      emel: user ? user.emel : null,
      jumlahKursus: kursus.length,
      jumlahPeserta: peserta.length,
    };
  });
  if (q) {
    const s = q.toLowerCase();
    senarai = senarai.filter(
      (t) =>
        t.nama.toLowerCase().includes(s) ||
        (t.kepakaran || []).join(" ").toLowerCase().includes(s)
    );
  }
  if (kepakaran) {
    senarai = senarai.filter((t) => (t.kepakaran || []).includes(kepakaran));
  }
  const pg = Math.max(1, parseInt(page, 10) || 1);
  const lm = Math.max(1, parseInt(limit, 10) || 6);
  const jumlah = senarai.length;
  const muka = senarai.slice((pg - 1) * lm, pg * lm);
  return ok({ senarai: muka, jumlah, mukaSemasa: pg, jumlahMuka: Math.max(1, Math.ceil(jumlah / lm)) });
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.nama || !(body.kepakaran || []).length) return fail("Nama dan kepakaran diperlukan.");
    let created;
    await writeDb((db) => {
      const id = genId(db, "trainers", "t");
      created = {
        id,
        userId: null,
        nama: body.nama,
        kepakaran: body.kepakaran,
        bio: body.bio || "",
        pengalamanTahun: Number(body.pengalamanTahun) || 0,
        penilaianPurata: 0,
        status: body.status || "aktif",
      };
      db.trainers.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal menambah jurulatih.", 400);
  }
}
