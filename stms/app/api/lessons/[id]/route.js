import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const l = db.lessons.find((x) => x.id === id);
      if (!l) throw new Error("not-found");
      ["tajuk", "kandungan"].forEach((k) => {
        if (body[k] !== undefined) l[k] = body[k];
      });
      if (body.tempohMinit !== undefined) l.tempohMinit = Number(body.tempohMinit) || l.tempohMinit;
      if (body.arah) {
        const adikBeradik = db.lessons
          .filter((x) => x.moduleId === l.moduleId)
          .sort((a, b) => a.susunan - b.susunan);
        const idx = adikBeradik.findIndex((x) => x.id === id);
        const swapIdx = body.arah === "naik" ? idx - 1 : idx + 1;
        if (swapIdx >= 0 && swapIdx < adikBeradik.length) {
          const jiran = adikBeradik[swapIdx];
          const tmp = l.susunan;
          l.susunan = jiran.susunan;
          jiran.susunan = tmp;
        }
      }
      updated = l;
    });
    return ok(updated);
  } catch (e) {
    if (e.message === "not-found") return fail("Pelajaran tidak dijumpai.", 404);
    return fail("Gagal mengemas kini pelajaran.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const l = db.lessons.find((x) => x.id === id);
      if (!l) throw new Error("not-found");
      db.lessons = db.lessons.filter((x) => x.id !== id);
      db.materials = db.materials.filter((b) => b.lessonId !== id);
      db.lessons
        .filter((x) => x.moduleId === l.moduleId)
        .sort((a, b) => a.susunan - b.susunan)
        .forEach((x, i) => (x.susunan = i + 1));
    });
    return ok({ mesej: "Pelajaran telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Pelajaran tidak dijumpai.", 404);
    return fail("Gagal memadam pelajaran.", 400);
  }
}
