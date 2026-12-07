import { getDb } from "@/server/db";
import { delay, ok, getQuery } from "@/server/http";
import { enrichSession } from "@/server/enrich";

// Papan pemuka khusus peranan
export async function GET(req) {
  await delay();
  const { userId } = getQuery(req);
  const db = await getDb();
  const hariIni = new Date().toISOString().slice(0, 10);
  const user = userId ? db.users.find((u) => u.id === userId) : null;
  if (!user) return ok({ peranan: "tetamu" });

  if (user.peranan === "Pentadbir") {
    const peserta = db.users.filter((u) => u.peranan === "Peserta");
    const kursusTerbit = db.courses.filter((c) => c.status === "terbit");
    const enr = db.enrollments;
    const selesai = enr.filter((e) => e.status === "selesai");
    const pendaftaranPerKursus = kursusTerbit.map((c) => ({
      tajuk: c.tajuk.length > 22 ? c.tajuk.slice(0, 22) + "…" : c.tajuk,
      bil: db.enrollments.filter((e) => e.courseId === c.id).length,
    }));
    return ok({
      peranan: "Pentadbir",
      jumlahPeserta: peserta.length,
      kursusAktif: kursusTerbit.length,
      jumlahJurulatih: db.trainers.length,
      kadarPenyiapan: enr.length ? Math.round((selesai.length / enr.length) * 100) : 0,
      pendaftaranPerKursus,
      sesiAkanDatang: db.sessions
        .filter((s) => s.tarikh >= hariIni)
        .map((s) => enrichSession(db, s))
        .sort((a, b) => (a.tarikh > b.tarikh ? 1 : -1))
        .slice(0, 5),
    });
  }

  if (user.peranan === "Jurulatih") {
    const trainer = db.trainers.find((t) => t.userId === user.id);
    if (!trainer) return ok({ peranan: "Jurulatih", tiadaProfil: true });
    const kursusSaya = db.courses.filter((c) => c.trainerId === trainer.id);
    const kursusIds = kursusSaya.map((c) => c.id);
    const enr = db.enrollments.filter((e) => kursusIds.includes(e.courseId));
    const selesai = enr.filter((e) => e.status === "selesai");
    const modIds = db.modules.filter((m) => kursusIds.includes(m.courseId)).map((m) => m.id);
    const quizIds = db.quizzes.filter((q) => modIds.includes(q.moduleId)).map((q) => q.id);
    const attempts = db.quizAttempts.filter((a) => quizIds.includes(a.quizId));
    return ok({
      peranan: "Jurulatih",
      namaJurulatih: trainer.nama,
      jumlahKursus: kursusSaya.length,
      jumlahPeserta: enr.length,
      kadarPenyiapan: enr.length ? Math.round((selesai.length / enr.length) * 100) : 0,
      markahPurata: attempts.length
        ? +(attempts.reduce((s, a) => s + a.markah, 0) / attempts.length).toFixed(1)
        : 0,
      pendaftaranPerKursus: kursusSaya.map((c) => ({
        tajuk: c.tajuk.length > 22 ? c.tajuk.slice(0, 22) + "…" : c.tajuk,
        bil: db.enrollments.filter((e) => e.courseId === c.id).length,
      })),
      sesiAkanDatang: db.sessions
        .filter((s) => s.trainerId === trainer.id && s.tarikh >= hariIni)
        .map((s) => enrichSession(db, s))
        .sort((a, b) => (a.tarikh > b.tarikh ? 1 : -1))
        .slice(0, 5),
    });
  }

  // Peserta
  const enr = db.enrollments.filter((e) => e.userId === user.id);
  const kursusIds = enr.map((e) => e.courseId);
  const modIds = db.modules.filter((m) => kursusIds.includes(m.courseId)).map((m) => m.id);
  const quizIds = db.quizzes.filter((q) => modIds.includes(q.moduleId)).map((q) => q.id);
  const attempts = db.quizAttempts.filter((a) => a.userId === user.id && quizIds.includes(a.quizId));
  return ok({
    peranan: "Peserta",
    jumlahKursus: enr.length,
    kemajuanPurata: enr.length
      ? Math.round(enr.reduce((s, e) => s + e.kemajuanPeratus, 0) / enr.length)
      : 0,
    markahPurata: attempts.length
      ? +(attempts.reduce((s, a) => s + a.markah, 0) / attempts.length).toFixed(1)
      : 0,
    kemajuanPerKursus: enr.map((e) => {
      const c = db.courses.find((x) => x.id === e.courseId);
      return {
        enrollmentId: e.id,
        tajuk: c ? (c.tajuk.length > 22 ? c.tajuk.slice(0, 22) + "…" : c.tajuk) : "-",
        peratus: e.kemajuanPeratus,
        status: e.status,
      };
    }),
    sesiAkanDatang: db.sessions
      .filter((s) => kursusIds.includes(s.courseId) && s.tarikh >= hariIni)
      .map((s) => enrichSession(db, s))
      .sort((a, b) => (a.tarikh > b.tarikh ? 1 : -1))
      .slice(0, 5),
  });
}
