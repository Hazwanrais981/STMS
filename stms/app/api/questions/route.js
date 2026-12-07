import { getDb, writeDb, genId } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function POST(req) {
  await delay();
  try {
    const body = await req.json();
    if (!body.quizId || !body.soalan) return fail("Kuiz dan soalan diperlukan.");
    if (!Array.isArray(body.pilihan) || body.pilihan.filter(Boolean).length !== 4)
      return fail("Empat (4) pilihan jawapan diperlukan.");
    if (body.jawapanBetul === undefined || body.jawapanBetul === null)
      return fail("Jawapan betul diperlukan.");
    let created;
    await writeDb((db) => {
      const id = genId(db, "questions", "so");
      created = {
        id,
        quizId: body.quizId,
        soalan: body.soalan,
        pilihan: body.pilihan,
        jawapanBetul: Number(body.jawapanBetul),
        markah: Number(body.markah) || 1,
      };
      db.questions.push(created);
    });
    return ok(created, { status: 201 });
  } catch {
    return fail("Gagal menambah soalan.", 400);
  }
}
