import { getDb, writeDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function PATCH(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    const body = await req.json();
    let updated;
    await writeDb((db) => {
      const b = db.materials.find((x) => x.id === id);
      if (!b) throw new Error("not-found");
      ["tajuk", "jenis", "url", "teks", "lessonId", "dimuatNaikOleh"].forEach((k) => {
        if (body[k] !== undefined) b[k] = body[k];
      });
      if (body.saizKB !== undefined) b.saizKB = Number(body.saizKB) || 0;
      updated = b;
    });
    return ok(updated);
  } catch (e) {
    if (e.message === "not-found") return fail("Bahan tidak dijumpai.", 404);
    return fail("Gagal mengemas kini bahan.", 400);
  }
}

export async function DELETE(req, { params }) {
  await delay();
  const { id } = await params;
  try {
    await writeDb((db) => {
      const b = db.materials.find((x) => x.id === id);
      if (!b) throw new Error("not-found");
      db.materials = db.materials.filter((x) => x.id !== id);
    });
    return ok({ mesej: "Bahan telah dipadam." });
  } catch (e) {
    if (e.message === "not-found") return fail("Bahan tidak dijumpai.", 404);
    return fail("Gagal memadam bahan.", 400);
  }
}
