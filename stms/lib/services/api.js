// Lapisan perkhidmatan: semua capaian data UI melalui fail ini sahaja.
// (Pengasingan tatarajah data supaya UI tidak bergantung langsung pada API.)

async function req(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    throw new Error("Respons pelayan tidak sah.");
  }
  if (!res.ok || json.ok === false) {
    throw new Error(json.ralat || "Ralat pelayan. Sila cuba lagi.");
  }
  return json.data;
}

function get(path) {
  return req(path);
}
function post(path, body) {
  return req(path, { method: "POST", body: JSON.stringify(body || {}) });
}
function patch(path, body) {
  return req(path, { method: "PATCH", body: JSON.stringify(body || {}) });
}
function del(path) {
  return req(path, { method: "DELETE" });
}
function qs(params) {
  const u = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") u.set(k, v);
  });
  const s = u.toString();
  return s ? `?${s}` : "";
}

export const api = {
  // auth
  logMasuk: (emel, kataLaluan) => post("/auth/login", { emel, kataLaluan }),
  logKeluar: () => post("/auth/logout"),
  sesiSaya: (token) => get(`/auth/me${qs({ token })}`),

  // papan pemuka & laporan
  papanPemuka: (userId) => get(`/dashboard${qs({ userId })}`),
  laporan: (trainerId) => get(`/reports${qs({ trainerId })}`),
  notifikasi: (userId) => get(`/notifications${qs({ userId })}`),

  // kursus
  senaraiKursus: (f) => get(`/courses${qs(f)}`),
  butiranKursus: (id) => get(`/courses/${id}`),
  ciptaKursus: (b) => post("/courses", b),
  kemaskiniKursus: (id, b) => patch(`/courses/${id}`, b),
  padamKursus: (id) => del(`/courses/${id}`),

  // modul
  ciptaModul: (b) => post("/modules", b),
  kemaskiniModul: (id, b) => patch(`/modules/${id}`, b),
  padamModul: (id) => del(`/modules/${id}`),

  // pelajaran
  senaraiPelajaran: (f) => get(`/lessons${qs(f)}`),
  ciptaPelajaran: (b) => post("/lessons", b),
  kemaskiniPelajaran: (id, b) => patch(`/lessons/${id}`, b),
  padamPelajaran: (id) => del(`/lessons/${id}`),

  // bahan
  senaraiBahan: (f) => get(`/materials${qs(f)}`),
  ciptaBahan: (b) => post("/materials", b),
  kemaskiniBahan: (id, b) => patch(`/materials/${id}`, b),
  padamBahan: (id) => del(`/materials/${id}`),

  // kuiz
  senaraiKuiz: (f) => get(`/quizzes${qs(f)}`),
  butiranKuiz: (id) => get(`/quizzes/${id}`),
  ciptaKuiz: (b) => post("/quizzes", b),
  kemaskiniKuiz: (id, b) => patch(`/quizzes/${id}`, b),
  padamKuiz: (id) => del(`/quizzes/${id}`),

  // soalan
  ciptaSoalan: (b) => post("/questions", b),
  kemaskiniSoalan: (id, b) => patch(`/questions/${id}`, b),
  padamSoalan: (id) => del(`/questions/${id}`),

  // pendaftaran & kemajuan
  senaraiPendaftaran: (f) => get(`/enrollments${qs(f)}`),
  daftarKursus: (userId, courseId) => post("/enrollments", { userId, courseId }),
  butiranPendaftaran: (id) => get(`/enrollments/${id}`),
  kemaskiniPendaftaran: (id, b) => patch(`/enrollments/${id}`, b),
  tarikDiri: (id) => del(`/enrollments/${id}`),
  kemajuan: (enrollmentId) => get(`/progress${qs({ enrollmentId })}`),
  tandakanPelajaran: (enrollmentId, lessonId, selesai) =>
    post("/progress", { enrollmentId, lessonId, selesai }),

  // percubaan kuiz
  hantarKuiz: (userId, quizId, jawapan) => post("/quiz-attempts", { userId, quizId, jawapan }),
  percubaanKuiz: (f) => get(`/quiz-attempts${qs(f)}`),

  // jurulatih
  senaraiJurulatih: (f) => get(`/trainers${qs(f)}`),
  butiranJurulatih: (id) => get(`/trainers/${id}`),
  ciptaJurulatih: (b) => post("/trainers", b),
  kemaskiniJurulatih: (id, b) => patch(`/trainers/${id}`, b),
  padamJurulatih: (id) => del(`/trainers/${id}`),

  // kategori
  senaraiKategori: () => get("/categories"),

  // sesi & kehadiran
  senaraiSesi: (f) => get(`/sessions${qs(f)}`),
  butiranSesi: (id) => get(`/sessions/${id}`),
  ciptaSesi: (b) => post("/sessions", b),
  kemaskiniSesi: (id, b) => patch(`/sessions/${id}`, b),
  padamSesi: (id) => del(`/sessions/${id}`),
  kehadiran: (sessionId) => get(`/attendance${qs({ sessionId })}`),
  simpanKehadiran: (sessionId, rekod) => post("/attendance", { sessionId, rekod }),

  // ulasan
  senaraiUlasan: (f) => get(`/reviews${qs(f)}`),
  hantarUlasan: (courseId, userId, bintang, komen) =>
    post("/reviews", { courseId, userId, bintang, komen }),

  // tetapan
  setSemulaDemo: () => post("/reset"),
};
