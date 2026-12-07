// Fungsi pengayaan (enrichment) untuk menggabungkan data antara koleksi.
function enrichCourse(db, c) {
  const trainer = db.trainers.find((t) => t.id === c.trainerId);
  const cat = db.categories.find((x) => x.id === c.categoryId);
  const reviews = db.reviews.filter((r) => r.courseId === c.id);
  const ratingAvg = reviews.length
    ? +(reviews.reduce((s, r) => s + r.bintang, 0) / reviews.length).toFixed(1)
    : 0;
  const mods = db.modules.filter((m) => m.courseId === c.id);
  const lessonIds = new Set(
    db.lessons.filter((l) => mods.some((m) => m.id === l.moduleId)).map((l) => l.id)
  );
  const peserta = db.enrollments.filter((e) => e.courseId === c.id);
  return {
    ...c,
    trainerNama: trainer ? trainer.nama : "-",
    categoryNama: cat ? cat.nama : "-",
    ratingAvg,
    ratingCount: reviews.length,
    jumlahModul: mods.length,
    jumlahPelajaran: lessonIds.size,
    jumlahPeserta: peserta.length,
  };
}

function courseDetail(db, c) {
  const base = enrichCourse(db, c);
  const trainer = db.trainers.find((t) => t.id === c.trainerId) || null;
  const modules = db.modules
    .filter((m) => m.courseId === c.id)
    .sort((a, b) => a.susunan - b.susunan)
    .map((m) => ({
      ...m,
      lessons: db.lessons
        .filter((l) => l.moduleId === m.id)
        .sort((a, b) => a.susunan - b.susunan),
      quizzes: db.quizzes
        .filter((q) => q.moduleId === m.id)
        .map((q) => ({
          ...q,
          jumlahSoalan: db.questions.filter((s) => s.quizId === q.id).length,
        })),
    }));
  const reviews = db.reviews
    .filter((r) => r.courseId === c.id)
    .map((r) => {
      const u = db.users.find((x) => x.id === r.userId);
      return { ...r, namaPeserta: u ? u.nama : "Peserta" };
    })
    .sort((a, b) => (a.tarikh < b.tarikh ? 1 : -1));
  return { ...base, trainer, modules, reviews };
}

function enrichSession(db, s) {
  const course = db.courses.find((c) => c.id === s.courseId);
  const trainer = db.trainers.find((t) => t.id === s.trainerId);
  return {
    ...s,
    tajukKursus: course ? course.tajuk : "-",
    trainerNama: trainer ? trainer.nama : "-",
  };
}

function statKursus(db, c) {
  const enr = db.enrollments.filter((e) => e.courseId === c.id);
  const selesai = enr.filter((e) => e.status === "selesai");
  const mods = db.modules.filter((m) => m.courseId === c.id);
  const quizIds = new Set(db.quizzes.filter((q) => mods.some((m) => m.id === q.moduleId)).map((q) => q.id));
  const attempts = db.quizAttempts.filter((a) => quizIds.has(a.quizId));
  const markahPurata = attempts.length
    ? +(attempts.reduce((s, a) => s + a.markah, 0) / attempts.length).toFixed(1)
    : 0;
  const reviews = db.reviews.filter((r) => r.courseId === c.id);
  const penilaian = reviews.length
    ? +(reviews.reduce((s, r) => s + r.bintang, 0) / reviews.length).toFixed(1)
    : 0;
  const trainer = db.trainers.find((t) => t.id === c.trainerId);
  return {
    courseId: c.id,
    tajuk: c.tajuk,
    status: c.status,
    trainerNama: trainer ? trainer.nama : "-",
    bilPeserta: enr.length,
    bilSelesai: selesai.length,
    kadarPenyiapan: enr.length ? Math.round((selesai.length / enr.length) * 100) : 0,
    markahPurata,
    penilaian,
  };
}

module.exports = { enrichCourse, courseDetail, enrichSession, statKursus };
