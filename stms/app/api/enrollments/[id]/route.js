import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function GET(req, { params }) {
  await delay();
  const { id } = await params;
  const db = await getDb();
  const e = db.enrollments.find((x) => x.id === id);
  if (!e) return fail("Pendaftaran tidak dijumpai.", 404);
  const kursus = db.courses.find((c) => c.id === e.courseId);
  const user = db.users.find((u) => u.id === e.userId);
  return ok({ ...e, tajukKursus: kursus ? kursus.tajuk : "-", namaPeserta: user ? user.nama : "-" });
}

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const e = db.enrollments.find((x) => x.id === id);
      if (!e) throw new Error("not-found");
      if (body.status !== undefined) {
        e.status = body.status;
        if (body.status === "selesai") e.kemajuanPeratus = 100;
      }
      updated = e;
    });
    return ok(updated);
  } catch (e) {
    if (e.message === "not-found") return fail("Pendaftaran tidak dijumpai.", 404);
    return fail("Gagal mengemas kini pendaftaran.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const e = db.enrollments.find((x) => x.id === id);
      if (!e) throw new Error("not-found");
      db.enrollments = db.enrollments.filter((x) => x.id !== id);
      db.progress = db.progress.filter((p) => p.enrollmentId !== id);
    });
    return ok({ mesej: "Pendaftaran telah ditarik." });
  } catch (e) {
    if (e.message === "not-found") return fail("Pendaftaran tidak dijumpai.", 404);
    return fail("Gagal menarik pendaftaran.", 400);
  }
}
