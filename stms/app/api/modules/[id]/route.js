import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

// PATCH: kemas kini tajuk atau susun semula (arah: naik / turun)
export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated, tertibBaru;
    await writeDb((db) => {
      const m = db.modules.find((x) => x.id === id);
      if (!m) throw new Error("not-found");
      if (body.tajuk) m.tajuk = body.tajuk;
      if (body.arah) {
        const adikBeradik = db.modules
          .filter((x) => x.courseId === m.courseId)
          .sort((a, b) => a.susunan - b.susunan);
        const idx = adikBeradik.findIndex((x) => x.id === id);
        const swapIdx = body.arah === "naik" ? idx - 1 : idx + 1;
        if (swapIdx >= 0 && swapIdx < adikBeradik.length) {
          const jiran = adikBeradik[swapIdx];
          const tmp = m.susunan;
          m.susunan = jiran.susunan;
          jiran.susunan = tmp;
        }
      }
      updated = m;
      tertibBaru = db.modules
        .filter((x) => x.courseId === m.courseId)
        .sort((a, b) => a.susunan - b.susunan)
        .map((x) => ({ id: x.id, tajuk: x.tajuk, susunan: x.susunan }));
    });
    return ok({ modul: updated, susunan: tertibBaru });
  } catch (e) {
    if (e.message === "not-found") return fail("Modul tidak dijumpai.", 404);
    return fail("Gagal mengemas kini modul.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const m = db.modules.find((x) => x.id === id);
      if (!m) throw new Error("not-found");
      const lessonIds = db.lessons.filter((l) => l.moduleId === id).map((l) => l.id);
      const quizIds = db.quizzes.filter((q) => q.moduleId === id).map((q) => q.id);
      db.modules = db.modules.filter((x) => x.id !== id);
      db.lessons = db.lessons.filter((l) => l.moduleId !== id);
      db.materials = db.materials.filter((b) => !lessonIds.includes(b.lessonId));
      db.quizzes = db.quizzes.filter((q) => q.moduleId !== id);
      db.questions = db.questions.filter((s) => !quizIds.includes(s.quizId));
      // susun semula
      db.modules
        .filter((x) => x.courseId === m.courseId)
        .sort((a, b) => a.susunan - b.susunan)
        .forEach((x, i) => (x.susunan = i + 1));
    });
    return ok({ mesej: "Modul telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Modul tidak dijumpai.", 404);
    return fail("Gagal memadam modul.", 400);
  }
}
