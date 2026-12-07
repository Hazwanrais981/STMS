import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail, getQuery } from "@/server/http";

export async function GET(req) {
  await delay();
  const { userId, quizId } = getQuery(req);
  const db = await getDb();
  let senarai = db.quizAttempts;
  if (userId) senarai = senarai.filter((a) => a.userId === userId);
  if (quizId) senarai = senarai.filter((a) => a.quizId === quizId);
  return ok(senarai.sort((a, b) => (a.tarikh < b.tarikh ? 1 : -1)));
}

// POST: hantar jawapan kuiz -> penilaian automatik + had percubaan
export async function POST(req) {
  await delay();
  try {
    const { userId, quizId, jawapan } = await req.json();
    if (!userId || !quizId || !jawapan) return fail("userId, quizId dan jawapan diperlukan.");
    const db = await getDb();
    const quiz = db.quizzes.find((q) => q.id === quizId);
    if (!quiz) return fail("Kuiz tidak dijumpai.", 404);
    const soalan = db.questions.filter((s) => s.quizId === quizId);
    if (soalan.length < 1) return fail("Kuiz ini tiada soalan.", 400);

    const percubaanSedia = db.quizAttempts.filter((a) => a.userId === userId && a.quizId === quizId).length;
    if (percubaanSedia >= quiz.maksPercubaan)
      return fail(
        `Had percubaan dicapai (${quiz.maksPercubaan} kali). Anda tidak boleh mencuba lagi.`,
        403
      );

    let betul = 0;
    const jumlahMarkah = soalan.reduce((s, q) => s + (q.markah || 1), 0);
    let markahDiperoleh = 0;
    const butiran = soalan.map((q) => {
      const jawapanPengguna = jawapan[q.id] !== undefined ? Number(jawapan[q.id]) : -1;
      const jawapanBetul = Number(q.jawapanBetul);
      const isBetul = jawapanPengguna === jawapanBetul;
      if (isBetul) {
        betul++;
        markahDiperoleh += q.markah || 1;
      }
      return {
        questionId: q.id,
        soalan: q.soalan,
        pilihan: q.pilihan,
        jawapanPengguna,
        jawapanBetul,
        betul: isBetul,
      };
    });
    const markah = Math.round((markahDiperoleh / (jumlahMarkah || 1)) * 100);
    const lulus = markah >= quiz.markahLulus;

    let attempt;
    await writeDb((db2) => {
      const id = genId(db2, "quizAttempts", "qa");
      attempt = {
        id,
        userId,
        quizId,
        markah,
        lulus,
        tarikh: new Date().toISOString().slice(0, 10),
      };
      db2.quizAttempts.push(attempt);
    });

    return ok({
      attempt,
      markah,
      lulus,
      bilBetul: betul,
      jumlahSoalan: soalan.length,
      percubaanDigunakan: percubaanSedia + 1,
      maksPercubaan: quiz.maksPercubaan,
      butiran,
    });
  } catch {
    return fail("Gagal menghantar kuiz.", 400);
  }
}
