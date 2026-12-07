import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function POST(req) {
  await delay();
  try {
    const { emel, kataLaluan } = await req.json();
    const db = await getDb();
    const user = db.users.find((u) => u.emel === emel && u.kataLaluan === kataLaluan);
    if (!user) return fail("Emel atau kata laluan tidak sah. Sila cuba lagi.", 401);
    if (user.status !== "aktif") return fail("Akaun tidak aktif. Sila hubungi pentadbir.", 403);
    const trainer = db.trainers.find((t) => t.userId === user.id);
    return ok({
      id: user.id,
      nama: user.nama,
      emel: user.emel,
      peranan: user.peranan,
      status: user.status,
      trainerId: trainer ? trainer.id : null,
    });
  } catch {
    return fail("Permintaan tidak sah.", 400);
  }
}
