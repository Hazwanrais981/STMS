import { getDb } from "@/server/db";
import { delay, ok } from "@/server/http";

export async function GET() {
  await delay();
  const db = await getDb();
  return ok(db.categories);
}
