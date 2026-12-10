import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, Calendar, Plus, Users } from 'lucide-react';
import { ALL_DAYS, ALL_HOUSES, ALL_YEARS, HOUSE_COLOR_HEX, YEAR_STAGE_LABELS } from '../data/canonicalHogwarts';
import {
  AcademicDataset,
  AcademicYear,
  ClassGroup,
  ScheduleConflict,
} from '../types/hogwarts';
import { HERO_ILLUSTRATION_URL } from './SubjectArtwork';
import { formatEndTime } from '../hooks/useHogwartsStore';

interface OverviewViewProps {
  data: AcademicDataset;
  conflicts: ScheduleConflict[];
  onNavigate: (tab: 'overview' | 'subjects' | 'classes' | 'schedule' | 'faculty' | 'brand') => void;
  onSelectYearFilter: (year: AcademicYear) => void;
  onEditClass: (cls: ClassGroup) => void;
  onOpenNewClass: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  data,
  conflicts,
  onNavigate,
  onSelectYearFilter,
  onEditClass,
  onOpenNewClass,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeClasses = data.classes.filter((c) => c.status !== 'Pausada');
  const totalSeats = activeClasses.reduce((sum, c) => sum + c.enrolledStudents, 0);
  const totalCapacity = activeClasses.reduce((sum, c) => sum + c.maxCapacity, 0);
  const occupancyRate = totalCapacity > 0 ? Math.round((totalSeats / totalCapacity) * 100) : 0;
  const activeProfessors = data.professors.filter((p) => p.active).length;

  const yearBreakdown = ALL_YEARS.map((year) => {
    const yearClasses = data.classes.filter((c) => c.year === year);
    const enrolled = yearClasses.reduce((s, c) => s + c.enrolledStudents, 0);
    const capacity = yearClasses.reduce((s, c) => s + c.maxCapacity, 0);
    const subjectsForYear = data.subjects.filter((s) => s.yearsOffered.includes(year));
    const pct = capacity > 0 ? Math.round((enrolled / capacity) * 100) : 0;
    return {
      year,
      stage: YEAR_STAGE_LABELS[year],
      classCount: yearClasses.length,
      subjectCount: subjectsForYear.length,
      enrolled,
      capacity,
      pct,
    };
  });

  const houseBreakdown = ALL_HOUSES.map((house) => {
    const houseClasses = activeClasses.filter((c) => c.houses.includes(house));
    // Estimate proportional seats per house across shared classes
    const estimatedSeats = houseClasses.reduce(
      (sum, c) => sum + Math.round(c.enrolledStudents / Math.max(1, c.houses.length)),
      0
    );
    return {
      house,
      classCount: houseClasses.length,
      estimatedSeats,
      color: HOUSE_COLOR_HEX[house],
    };
  });

  const sortedUpcoming = [...activeClasses]
    .sort((a, b) => {
      const dayDiff = ALL_DAYS.indexOf(a.dayOfWeek) - ALL_DAYS.indexOf(b.dayOfWeek);
      if (dayDiff !== 0) return dayDiff;
      return a.startTime.localeCompare(b.startTime);
    })
    .slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Focal Anchor: Atmospheric 2009 Pottermore-style Faculty Archive Banner */}
      <section className="relative overflow-hidden rounded-xl border border-[#282020] bg-[#141010]">
        <div className="relative min-h-[260px] lg:min-h-[300px] flex flex-col justify-end p-6 sm:p-8 lg:p-10">
          {!heroImgFailed ? (
            <img
              src={HERO_ILLUSTRATION_URL}
              alt="Salão e Arquivo Docente de Hogwarts iluminado por velas flutuantes"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#2B080A] via-[#141010] to-[#0A0808]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0808]/95 via-[#0A0808]/75 to-[#0A0808]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0808] via-transparent to-transparent" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#F5D276]">
              {data.academicYearLabel} · {data.termLabel}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F4EFE6] leading-tight">
              Coordenação Docente de Hogwarts
            </h1>
            <p className="text-sm sm:text-base text-[#C2B6AA] leading-relaxed max-w-[60ch]">
              Organize todas as {data.subjects.length} matérias canônicas do castelo, distribua turmas por ano letivo e Casas, acompanhe a lotação de alunos em tempo real e mantenha a grade semanal sem conflitos.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenNewClass}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D89B35] text-[#0A0808] text-sm font-semibold hover:bg-[#F5D276] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Nova Turma
              </button>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#3A2E2E] bg-[#141010]/85 text-[#F4EFE6] text-sm font-medium hover:border-[#D89B35]/60 hover:text-[#F5D276] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#D89B35]" />
                Ver Grade Semanal
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Tabular KPI Strip */}
      <section aria-label="Resumo acadêmico" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#282020] bg-[#141010] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#A6988C]">
            <span>Matérias Canônicas</span>
            <BookOpen className="w-4 h-4 text-[#D89B35]" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-semibold text-[#F4EFE6]">
            {data.subjects.length}
          </p>
          <p className="text-xs text-[#A6988C]">
            Obrigatórias, eletivas e N.I.E.M.
          </p>
        </div>

        <div className="rounded-xl border border-[#282020] bg-[#141010] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#A6988C]">
            <span>Turmas em Atividade</span>
            <Calendar className="w-4 h-4 text-[#D89B35]" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-semibold text-[#F4EFE6]">
            {activeClasses.length}
            <span className="text-sm font-normal text-[#A6988C] ml-1.5">
              / {data.classes.length} total
            </span>
          </p>
          <p className="text-xs text-[#A6988C]">
            Distribuídas do 1º ao 7º ano
          </p>
        </div>

        <div className="rounded-xl border border-[#282020] bg-[#141010] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#A6988C]">
            <span>Vagas Preenchidas</span>
            <Users className="w-4 h-4 text-[#D89B35]" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-semibold text-[#F4EFE6]">
            {totalSeats}
            <span className="text-sm font-normal text-[#A6988C] ml-1.5">
              / {totalCapacity} ({occupancyRate}%)
            </span>
          </p>
          <div className="w-full h-1.5 rounded-full bg-[#241C1C] overflow-hidden">
            <div
              className="h-full bg-[#D89B35] rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, occupancyRate)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#282020] bg-[#141010] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#A6988C]">
            <span>Docentes & Conflitos</span>
            <AlertTriangle
              className={`w-4 h-4 ${conflicts.length > 0 ? 'text-[#E59A3C]' : 'text-[#D89B35]'}`}
            />
          </div>
          <p className="font-mono tabular-nums text-3xl font-semibold text-[#F4EFE6]">
            {activeProfessors}
            <span className="text-sm font-normal text-[#A6988C] ml-2">
              prof. ativos
            </span>
          </p>
          <p className="text-xs text-[#A6988C]">
            {conflicts.length === 0
              ? 'Nenhum conflito de horário detectado'
              : `${conflicts.length} conflito(s) na grade semanal`}
          </p>
        </div>
      </section>

      {/* Conflict Alert Banner (only shown if real conflicts exist) */}
      {conflicts.length > 0 && (
        <section className="rounded-xl border border-[#9E4F1C] bg-[#2B080A]/55 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F5D276]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Conflitos de horário detectados ({conflicts.length})</span>
              </div>
              <p className="text-xs text-[#C2B6AA]">
                {conflicts[0].dayOfWeek} · {conflicts[0].timeRange} — {conflicts[0].description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D89B35]/50 text-xs font-medium text-[#F5D276] hover:bg-[#D89B35]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Revisar na Grade
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Year-by-Year Academic Matrix (1º ao 7º Ano) */}
      <section className="rounded-xl border border-[#282020] bg-[#141010] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#282020] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
              Panorama por Ano Letivo (1º ao 7º Ano)
            </h2>
            <p className="text-xs text-[#A6988C] mt-0.5">
              Clique em qualquer ano para filtrar diretamente as turmas e vagas correspondentes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('classes')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5D276] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Gerenciar todas as turmas
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#282020] text-xs font-medium text-[#A6988C]">
                <th className="py-3 px-6">Ano</th>
                <th className="py-3 px-4">Etapa Curricular</th>
                <th className="py-3 px-4 text-right">Matérias Previstas</th>
                <th className="py-3 px-4 text-right">Turmas Abertas</th>
                <th className="py-3 px-4 text-right">Alunos Matriculados</th>
                <th className="py-3 px-6 text-right">Ocupação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#221B1B] text-sm">
              {yearBreakdown.map((row) => (
                <tr
                  key={row.year}
                  onClick={() => onSelectYearFilter(row.year)}
                  className="hover:bg-[#1B1515] transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-6 font-medium text-[#F5D276] font-mono tabular-nums whitespace-nowrap">
                    {row.year}º Ano
                  </td>
                  <td className="py-3.5 px-4 text-[#F4EFE6]">{row.stage}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#C2B6AA]">
                    {row.subjectCount}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#F4EFE6]">
                    {row.classCount}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#F4EFE6]">
                    {row.enrolled}
                    <span className="text-[#A6988C]"> / {row.capacity}</span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <div className="inline-flex items-center gap-3">
                      <div className="w-20 h-1.5 rounded-full bg-[#241C1C] overflow-hidden hidden sm:block">
                        <div
                          className="h-full rounded-full bg-[#D89B35]"
                          style={{ width: `${Math.min(100, row.pct)}%` }}
                        />
                      </div>
                      <span className="font-mono tabular-nums text-xs text-[#C2B6AA] w-9 text-right">
                        {row.pct}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom 2-Column Split: Upcoming Classes & House Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-8 rounded-xl border border-[#282020] bg-[#141010] overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-[#282020] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
                Próximas Aulas na Semana
              </h2>
              <p className="text-xs text-[#A6988C] mt-0.5">
                Sessões organizadas em ordem cronológica de segunda a domingo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs font-medium text-[#F5D276] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Abrir grade completa
            </button>
          </div>
          <div className="divide-y divide-[#221B1B] flex-1">
            {sortedUpcoming.map((cls) => {
              const subject = data.subjects.find((s) => s.id === cls.subjectId);
              const prof = data.professors.find((p) => p.id === cls.professorId);
              return (
                <div
                  key={cls.id}
                  onClick={() => onEditClass(cls)}
                  className="px-6 py-4 hover:bg-[#1B1515] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono tabular-nums text-xs text-[#F5D276]">
                        {cls.code}
                      </span>
                      <span className="text-[#4A3D3D]" aria-hidden="true">·</span>
                      <span className="text-sm font-semibold text-[#F4EFE6] truncate">
                        {subject?.name ?? 'Matéria'}
                      </span>
                      <span className="text-[#4A3D3D]" aria-hidden="true">·</span>
                      <span className="text-xs text-[#A6988C]">{cls.year}º Ano</span>
                    </div>
                    <p className="text-xs text-[#A6988C] truncate">
                      {cls.nextLessonTopic} — {prof?.name ?? 'Sem docente'}
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                    <span className="font-mono tabular-nums text-xs text-[#F4EFE6] whitespace-nowrap">
                      {cls.dayOfWeek} · {cls.startTime}–{formatEndTime(cls.startTime, cls.durationMinutes)}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#A6988C] whitespace-nowrap">
                      {cls.enrolledStudents}/{cls.maxCapacity} alunos · {cls.status}
                    </span>
                  </div>
                </div>
              );
            })}
            {sortedUpcoming.length === 0 && (
              <div className="p-8 text-center text-sm text-[#A6988C]">
                Nenhuma turma ativa cadastrada nesta semana.
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-4 rounded-xl border border-[#282020] bg-[#141010] overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-[#282020]">
            <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
              Distribuição por Casa
            </h2>
            <p className="text-xs text-[#A6988C] mt-0.5">
              Presença das quatro Casas nas turmas ativas.
            </p>
          </div>
          <div className="p-6 space-y-5 flex-1">
            {houseBreakdown.map((item) => {
              const share =
                activeClasses.length > 0
                  ? Math.round((item.classCount / activeClasses.length) * 100)
                  : 0;
              return (
                <div key={item.house} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#F4EFE6]">{item.house}</span>
                    <span className="font-mono tabular-nums text-xs text-[#A6988C]">
                      {item.classCount} turmas · ~{item.estimatedSeats} vagas
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#241C1C] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${share}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="pt-4 border-t border-[#241C1C] space-y-1.5 text-xs text-[#A6988C]">
              <p className="text-[#F4EFE6] font-medium">Nota da Coordenação</p>
              <p className="leading-relaxed">
                As turmas do 1º ao 4º ano podem ser combinadas em pares de Casas para otimizar o quórum nas sessões de RP; a partir do 5º ano (N.O.M. e N.I.E.M.), recomenda-se unificação por disciplina.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
