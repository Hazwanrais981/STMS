import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { userId, courseId, status } = getQuery(req);
  const db = await getDb();
  let senarai = db.enrollments.map((e) => {
    const kursus = db.courses.find((c) => c.id === e.courseId);
    return {
      ...e,
      tajukKursus: kursus ? kursus.tajuk : "-",
      tahap: kursus ? kursus.tahap : "-",
      tempohJam: kursus ? kursus.tempohJam : 0,
      trainerId: kursus ? kursus.trainerId : null,
    };
  });
  if (userId) senarai = senarai.filter((e) => e.userId === userId);
  if (courseId) senarai = senarai.filter((e) => e.courseId === courseId);
  if (status) senarai = senarai.filter((e) => e.status === status);
  return ok(senarai);
}

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.userId || !body.courseId) return fail("Pengguna dan kursus diperlukan.");
    const db = await getDb();
    const kursus = db.courses.find((c) => c.id === body.courseId);
    if (!kursus) return fail("Kursus tidak dijumpai.", 404);
    if (kursus.status !== "terbit") return fail("Kursus ini belum diterbitkan.", 400);
    const sediaAda = db.enrollments.find(
      (e) => e.userId === body.userId && e.courseId === body.courseId
    );
    if (sediaAda) return fail("Anda telah mendaftar kursus ini.", 409);
    let created;
    await writeDb((d) => {
      const id = genId(d, "enrollments", "e");
      created = {
        id,
        userId: body.userId,
        courseId: body.courseId,
        tarikhDaftar: new Date().toISOString().slice(0, 10),
        kemajuanPeratus: 0,
        status: "aktif",
      };
      d.enrollments.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal mendaftar kursus.", 400);
  }
}
