import { ok, delay } from "@/server/http";

export async function POST() {
  await delay();
  // Sesi demo disimpan di pihak klien; logout hanya pengesahan.
  return ok({ mesej: "Sesi telah ditamatkan." });
}
