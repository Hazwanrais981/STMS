import { getDb } from "@/server/db";
import { delay, ok, getQuery } from "@/server/http";
import { enrichSession } from "@/server/enrich";

// Notifikasi dalam aplikasi: sesi akan datang + kursus terbit baharu
export async function GET(req) {
  await delay();
  const { userId } = getQuery(req);
  const db = await getDb();
  const hariIni = new Date().toISOString().slice(0, 10);

  let kursusSaya = [];
  if (userId) {
    kursusSaya = db.enrollments.filter((e) => e.userId === userId).map((e) => e.courseId);
    // jurulatih: kursus miliknya
    const trainer = db.trainers.find((t) => t.userId === userId);
    if (trainer) {
      kursusSaya = [
        ...kursusSaya,
        ...db.courses.filter((c) => c.trainerId === trainer.id).map((c) => c.id),
      ];
    }
  }

  let sesiAkanDatang = db.sessions
    .filter((s) => s.tarikh >= hariIni)
    .map((s) => enrichSession(db, s))
    .sort((a, b) => (a.tarikh > b.tarikh ? 1 : -1));
  if (userId) sesiAkanDatang = sesiAkanDatang.filter((s) => kursusSaya.includes(s.courseId));
  sesiAkanDatang = sesiAkanDatang.slice(0, 6);

  const kursusTerbitBaru = db.courses
    .filter((c) => c.status === "terbit")
    .sort((a, b) => (a.tarikhCipta < b.tarikhCipta ? 1 : -1))
    .slice(0, 3)
    .map((c) => {
      const t = db.trainers.find((x) => x.id === c.trainerId);
      return { id: c.id, tajuk: c.tajuk, tarikhCipta: c.tarikhCipta, trainerNama: t ? t.nama : "-" };
    });

  return ok({
    sesiAkanDatang,
    kursusTerbitBaru,
    jumlah: sesiAkanDatang.length + kursusTerbitBaru.length,
  });
}
