import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const s = db.questions.find((x) => x.id === id);
      if (!s) throw new Error("not-found");
      if (body.soalan !== undefined) s.soalan = body.soalan;
      if (body.pilihan !== undefined) s.pilihan = body.pilihan;
      if (body.jawapanBetul !== undefined) s.jawapanBetul = Number(body.jawapanBetul);
      if (body.markah !== undefined) s.markah = Number(body.markah) || 1;
      updated = s;
    });
    return ok(updated);
  } catch (e) {
    if (e.message === "not-found") return fail("Soalan tidak dijumpai.", 404);
    return fail("Gagal mengemas kini soalan.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const s = db.questions.find((x) => x.id === id);
      if (!s) throw new Error("not-found");
      db.questions = db.questions.filter((x) => x.id !== id);
    });
    return ok({ mesej: "Soalan telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Soalan tidak dijumpai.", 404);
    return fail("Gagal memadam soalan.", 400);
  }
}
