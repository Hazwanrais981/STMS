import { getDb } from "@/server/db";
import { delay, ok, getQuery } from "@/server/http";
import { statKursus } from "@/server/enrich";

// Laporan ringkas: peserta per kursus, kadar penyiapan, markah purata
export async function GET(req) {
  await delay();
  const { trainerId } = getQuery(req);
  const db = await getDb();
  let kursus = db.courses;
  if (trainerId) kursus = kursus.filter((c) => c.trainerId === trainerId);
  const laporan = kursus.map((c) => statKursus(db, c));
  return ok(laporan);
}
