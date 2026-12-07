import { resetDb } from "@/server/db";
import { delay, ok } from "@/server/http";

export async function POST() {
  await delay();
  await resetDb();
  return ok({ mesej: "Data demo telah diset semula kepada data asal." });
}
