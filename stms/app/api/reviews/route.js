import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { courseId, userId } = getQuery(req);
  const db = await getDb();
  let senarai = db.reviews.map((r) => {
    const u = db.users.find((x) => x.id === r.userId);
    return { ...r, namaPeserta: u ? u.nama : "Peserta" };
  });
  if (courseId) senarai = senarai.filter((r) => r.courseId === courseId);
  if (userId) senarai = senarai.filter((r) => r.userId === userId);
  return ok(senarai.sort((a, b) => (a.tarikh < b.tarikh ? 1 : -1)));
}

export async function POST(req) {
  await delay();
  try {
    const { courseId, userId, bintang, komen } = await req.json();
    if (!courseId || !userId || !bintang) return fail("Kursus, pengguna dan bintang diperlukan.");
    const b = Number(bintang);
    if (!(b >= 1 && b <= 5)) return fail("Bintang mesti antara 1 hingga 5.");
    const db = await getDb();
    const daftar = db.enrollments.find((e) => e.userId === userId && e.courseId === courseId);
    if (!daftar) return fail("Hanya peserta yang berdaftar boleh memberi penilaian.", 403);
    let created;
    await writeDb((d) => {
      // satu ulasan bagi setiap (pengguna, kursus) - kemas kini jika sedia ada
      const sedia = d.reviews.find((r) => r.userId === userId && r.courseId === courseId);
      if (sedia) {
        sedia.bintang = b;
        sedia.komen = komen || sedia.komen;
        sedia.tarikh = new Date().toISOString().slice(0, 10);
        created = sedia;
      } else {
        created = {
          id: genId(d, "reviews", "rv"),
          courseId,
          userId,
          bintang: b,
          komen: komen || "",
          tarikh: new Date().toISOString().slice(0, 10),
        };
        d.reviews.push(created);
      }
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal menghantar penilaian.", 400);
  }
}
