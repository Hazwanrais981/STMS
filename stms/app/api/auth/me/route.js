import { getDb } from "@/server/db";
import { delay, ok, fail } from "@/server/http";

export async function GET(req) {
  await delay();
  const { token } = Object.fromEntries(new URL(req.url).searchParams);
  if (!token) return fail("Tiada token.", 401);
  const db = await getDb();
  const user = db.users.find((u) => u.id === token);
  if (!user) return fail("Sesi tidak sah atau telah tamat.", 401);
  const trainer = db.trainers.find((t) => t.userId === user.id);
  return ok({
    id: user.id,
    nama: user.nama,
    emel: user.emel,
    peranan: user.peranan,
    status: user.status,
    trainerId: trainer ? trainer.id : null,
  });
}
