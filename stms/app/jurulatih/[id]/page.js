"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Briefcase, GraduationCap, Users2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import CourseCard from "@/components/CourseCard";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/services/api";
import { GlassCard, Avatar, SkeletonList, EmptyState, BintangPaparan, Badge } from "@/components/ui";

export default function ProfilJurulatih() {
  const { id } = useParams();
  const { t } = useApp();
  const [jurulatih, setJurulatih] = useState(null);
  const [ralat, setRalat] = useState("");

  useEffect(() => {
    api
      .butiranJurulatih(id)
      .then(setJurulatih)
      .catch((e) => setRalat(e.message));
  }, [id]);

  if (ralat) {
    return (
      <AppShell tajuk="Profil Jurulatih">
        <GlassCard className="p-6 text-center text-sm text-rose-400">Ralat: {ralat}</GlassCard>
      </AppShell>
    );
  }

  if (!jurulatih) {
    return (
      <AppShell tajuk="Profil Jurulatih">
        <SkeletonList n={2} tinggi="h-56" />
      </AppShell>
    );
  }

  const penilaianPurata = jurulatih.kursus.length
    ? +(
        jurulatih.kursus.reduce((s, c) => s + (c.ratingAvg || 0), 0) / jurulatih.kursus.length
      ).toFixed(1)
    : jurulatih.penilaianPurata;

  return (
    <AppShell tajuk={`Profil · ${jurulatih.nama}`}>
      <div className="grid gap-5 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <Avatar nama={jurulatih.nama} id={jurulatih.id} saiz="xl" />
            <h2 className="mt-3 text-lg font-extrabold text-fg">{jurulatih.nama}</h2>
            <BintangPaparan nilai={penilaianPurata} />
            <p className="mt-1 text-[11px] text-fg-faint">{jurulatih.jumlahUlasan} ulasan diterima</p>
            {jurulatih.emel && <p className="mt-1 text-xs text-primary-light">{jurulatih.emel}</p>}
          </div>
          <div className="mt-4 space-y-2 text-xs">
            <p className="flex items-center gap-2 text-fg-muted">
              <Briefcase className="h-4 w-4 text-primary-light" /> {jurulatih.pengalamanTahun} tahun pengalaman
            </p>
            <p className="flex items-center gap-2 text-fg-muted">
              <GraduationCap className="h-4 w-4 text-primary-light" /> {jurulatih.kursus.length} kursus ditadbir
            </p>
            <p className="flex items-center gap-2 text-fg-muted">
              <Users2 className="h-4 w-4 text-primary-light" />
              {jurulatih.kursus.reduce((s, c) => s + c.jumlahPeserta, 0)} peserta keseluruhan
            </p>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-fg-muted">{jurulatih.bio}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {(jurulatih.kepakaran || []).map((k) => (
              <Badge key={k} className="bg-primary/20 text-primary-light">{k}</Badge>
            ))}
          </div>
        </GlassCard>

        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-bold text-fg">Kursus Ditadbir</h3>
          {jurulatih.kursus.length === 0 ? (
            <GlassCard className="rounded-2xl">
              <EmptyState mesej="Jurulatih ini belum mentadbir sebarang kursus" />
            </GlassCard>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {jurulatih.kursus.map((c) => (
                <CourseCard key={c.id} kursus={c} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
