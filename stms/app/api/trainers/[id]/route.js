import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";
import { enrichCourse } from "@/server/enrich";

export async function GET(req, { params }) {
  await delay();
  const { id } = await params;
  const db = await getDb();
  const t = db.trainers.find((x) => x.id === id);
  if (!t) return fail("Jurulatih tidak dijumpai.", 404);
  const user = db.users.find((u) => u.id === t.userId);
  const kursus = db.courses
    .filter((c) => c.trainerId === id)
    .map((c) => enrichCourse(db, c));
  const reviewsCount = db.reviews.filter((r) => kursus.some((c) => c.id === r.courseId)).length;
  return ok({
    ...t,
    nama: user ? user.nama : t.nama,
    emel: user ? user.emel : null,
    kursus,
    jumlahUlasan: reviewsCount,
  });
}

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const t = db.trainers.find((x) => x.id === id);
      if (!t) throw new Error("not-found");
      Object.assign(t, {
        nama: body.nama ?? t.nama,
        kepakaran: body.kepakaran ?? t.kepakaran,
        bio: body.bio ?? t.bio,
        pengalamanTahun: body.pengalamanTahun ?? t.pengalamanTahun,
        status: body.status ?? t.status,
      });
      updated = t;
    });
    return ok(updated);
  } catch (e) {
    if (e.message === "not-found") return fail("Jurulatih tidak dijumpai.", 404);
    return fail("Gagal mengemas kini jurulatih.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const idx = db.trainers.findIndex((x) => x.id === id);
      if (idx === -1) throw new Error("not-found");
      db.trainers.splice(idx, 1);
      // kursus yang bergantung ditanda tanpa jurulatih (demo)
      db.courses.forEach((c) => {
        if (c.trainerId === id) c.trainerId = null;
      });
    });
    return ok({ mesej: "Jurulatih telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Jurulatih tidak dijumpai.", 404);
    return fail("Gagal memadam jurulatih.", 400);
  }
}
