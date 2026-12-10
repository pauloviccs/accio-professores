import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Clock, Plus, Users } from 'lucide-react';
import { ALL_DAYS, ALL_HOUSES, ALL_YEARS } from '../data/canonicalHogwarts';
import {
  AcademicDataset,
  AcademicYear,
  ClassGroup,
  DayOfWeek,
  House,
  ScheduleConflict,
} from '../types/hogwarts';
import { formatEndTime } from '../hooks/useHogwartsStore';

interface ScheduleViewProps {
  data: AcademicDataset;
  conflicts: ScheduleConflict[];
  searchQuery: string;
  onEditClass: (cls: ClassGroup) => void;
  onAddClassOnDay: (day: DayOfWeek) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  data,
  conflicts,
  searchQuery,
  onEditClass,
  onAddClassOnDay,
}) => {
  const [yearFilter, setYearFilter] = useState<'all' | AcademicYear>('all');
  const [houseFilter, setHouseFilter] = useState<'all' | House>('all');
  const [professorFilter, setProfessorFilter] = useState<string>('all');

  const conflictClassIdSet = useMemo(() => {
    const set = new Set<string>();
    conflicts.forEach((c) => {
      set.add(c.classIds[0]);
      set.add(c.classIds[1]);
    });
    return set;
  }, [conflicts]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.classes.filter((c) => {
      if (yearFilter !== 'all' && c.year !== yearFilter) return false;
      if (houseFilter !== 'all' && !c.houses.includes(houseFilter)) return false;
      if (professorFilter !== 'all' && c.professorId !== professorFilter) return false;
      if (!q) return true;
      const subject = data.subjects.find((s) => s.id === c.subjectId);
      const prof = data.professors.find((p) => p.id === c.professorId);
      return (
        c.code.toLowerCase().includes(q) ||
        c.room.toLowerCase().includes(q) ||
        (subject?.name.toLowerCase().includes(q) ?? false) ||
        (prof?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [data.classes, data.subjects, data.professors, yearFilter, houseFilter, professorFilter, searchQuery]);

  const scheduleByDay = useMemo(() => {
    return ALL_DAYS.map((day) => ({
      day,
      sessions: filteredClasses
        .filter((c) => c.dayOfWeek === day)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    }));
  }, [filteredClasses]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-[#282020]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4EFE6]">
            Grade Horária Semanal
          </h1>
          <p className="text-sm text-[#A6988C] mt-1">
            Visualize todas as sessões de aula de segunda a domingo com detecção automática de conflitos de sala, docente ou turma.
          </p>
        </div>
        <span className="font-mono tabular-nums text-xs text-[#A6988C] shrink-0">
          {filteredClasses.length} aulas exibidas · {conflicts.length} conflito(s)
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#141010] border border-[#282020] overflow-x-auto">
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              yearFilter === 'all'
                ? 'bg-[#D89B35] text-[#0A0808]'
                : 'text-[#A6988C] hover:text-[#F4EFE6]'
            }`}
          >
            Todos os Anos
          </button>
          {ALL_YEARS.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYearFilter(y)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-mono tabular-nums font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                yearFilter === y
                  ? 'bg-[#D89B35] text-[#0A0808]'
                  : 'text-[#A6988C] hover:text-[#F4EFE6]'
              }`}
            >
              {y}º
            </button>
          ))}
        </div>

        <select
          aria-label="Filtrar grade por Casa"
          value={houseFilter}
          onChange={(e) => setHouseFilter(e.target.value as 'all' | House)}
          className="h-9 px-3 rounded-lg bg-[#141010] border border-[#282020] text-xs text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
        >
          <option value="all">Todas as Casas</option>
          {ALL_HOUSES.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar grade por professor"
          value={professorFilter}
          onChange={(e) => setProfessorFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-[#141010] border border-[#282020] text-xs text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
        >
          <option value="all">Todos os professores</option>
          {data.professors.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Conflicts Summary List */}
      {conflicts.length > 0 && (
        <section className="rounded-xl border border-[#9E4F1C] bg-[#2B080A]/50 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5D276]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Conflitos de Horário na Grade ({conflicts.length})</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#E2D6CA]">
            {conflicts.map((conflict) => (
              <li key={conflict.id} className="flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-[#F5D276] shrink-0">
                  {conflict.dayOfWeek} {conflict.timeRange}
                </span>
                <span aria-hidden="true" className="text-[#9E4F1C]">—</span>
                <span>{conflict.description}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 7-Day Columns (Responsive grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {scheduleByDay.map(({ day, sessions }) => (
          <section
            key={day}
            className="rounded-xl border border-[#282020] bg-[#141010] flex flex-col overflow-hidden"
          >
            <header className="px-4 py-3.5 border-b border-[#282020] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#D89B35]" />
                <h2 className="font-display text-sm font-semibold text-[#F4EFE6]">{day}</h2>
                <span className="font-mono tabular-nums text-xs text-[#A6988C]">
                  ({sessions.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAddClassOnDay(day)}
                title={`Agendar turma em ${day}`}
                aria-label={`Agendar turma em ${day}`}
                className="p-1 rounded-md text-[#A6988C] hover:text-[#F5D276] hover:bg-[#241C1C] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </header>

            <div className="divide-y divide-[#221B1B] flex-1">
              {sessions.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#7D7066]">
                  Sem aulas agendadas
                </div>
              ) : (
                sessions.map((cls) => {
                  const subject = data.subjects.find((s) => s.id === cls.subjectId);
                  const prof = data.professors.find((p) => p.id === cls.professorId);
                  const hasConflict = conflictClassIdSet.has(cls.id);

                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => onEditClass(cls)}
                      className={`w-full text-left p-4 hover:bg-[#1B1515] transition-colors space-y-2 cursor-pointer ${
                        hasConflict ? 'bg-[#2B080A]/35' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold text-[#F5D276]">
                          <Clock className="w-3 h-3" />
                          {cls.startTime}–{formatEndTime(cls.startTime, cls.durationMinutes)}
                        </span>
                        <span className="font-mono tabular-nums text-[#A6988C]">
                          {cls.year}º Ano
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#F4EFE6] leading-snug">
                          {subject?.name ?? 'Matéria'}
                        </p>
                        <p className="text-xs text-[#A6988C] truncate">
                          {cls.code} · {prof?.name ?? 'Sem docente'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-[#A6988C] pt-1">
                        <span className="truncate">
                          {cls.houses.length === 4 ? 'Todas as Casas' : cls.houses.join(', ')}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#F4EFE6] shrink-0">
                          <Users className="w-3 h-3 text-[#D89B35]" />
                          {cls.enrolledStudents}/{cls.maxCapacity}
                        </span>
                      </div>

                      {hasConflict && (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-[#F5D276] pt-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Conflito de horário</span>
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
