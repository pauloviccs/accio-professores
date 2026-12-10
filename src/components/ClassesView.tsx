import React, { useMemo, useState } from 'react';
import { Copy, Edit3, Minus, Plus, Trash2, Users } from 'lucide-react';
import { ALL_HOUSES, ALL_YEARS } from '../data/canonicalHogwarts';
import {
  AcademicDataset,
  AcademicYear,
  ClassGroup,
  ClassStatus,
  House,
} from '../types/hogwarts';
import { formatEndTime } from '../hooks/useHogwartsStore';

interface ClassesViewProps {
  data: AcademicDataset;
  searchQuery: string;
  initialYearFilter: 'all' | AcademicYear;
  initialProfessorFilter: string;
  onClearExternalFilters: () => void;
  onAddClass: () => void;
  onEditClass: (cls: ClassGroup) => void;
  onDeleteClass: (id: string) => void;
  onDuplicateClass: (id: string) => void;
  onAdjustEnrollment: (id: string, delta: number) => void;
}

const STATUS_OPTIONS: Array<'Todos' | ClassStatus> = [
  'Todos',
  'Ativa',
  'Vagas Abertas',
  'Lotada',
  'Pausada',
];

export const ClassesView: React.FC<ClassesViewProps> = ({
  data,
  searchQuery,
  initialYearFilter,
  initialProfessorFilter,
  onClearExternalFilters,
  onAddClass,
  onEditClass,
  onDeleteClass,
  onDuplicateClass,
  onAdjustEnrollment,
}) => {
  const [yearFilter, setYearFilter] = useState<'all' | AcademicYear>(initialYearFilter);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [houseFilter, setHouseFilter] = useState<'all' | House>('all');
  const [professorFilter, setProfessorFilter] = useState<string>(initialProfessorFilter);
  const [statusFilter, setStatusFilter] = useState<'Todos' | ClassStatus>('Todos');

  // Sync external filter updates (e.g., clicking a year row in Overview or professor in Faculty)
  React.useEffect(() => {
    setYearFilter(initialYearFilter);
  }, [initialYearFilter]);

  React.useEffect(() => {
    setProfessorFilter(initialProfessorFilter);
  }, [initialProfessorFilter]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.classes
      .filter((c) => {
        if (yearFilter !== 'all' && c.year !== yearFilter) return false;
        if (subjectFilter !== 'all' && c.subjectId !== subjectFilter) return false;
        if (houseFilter !== 'all' && !c.houses.includes(houseFilter)) return false;
        if (professorFilter !== 'all' && c.professorId !== professorFilter) return false;
        if (statusFilter !== 'Todos' && c.status !== statusFilter) return false;
        if (!q) return true;
        const subject = data.subjects.find((s) => s.id === c.subjectId);
        const prof = data.professors.find((p) => p.id === c.professorId);
        return (
          c.code.toLowerCase().includes(q) ||
          c.room.toLowerCase().includes(q) ||
          c.nextLessonTopic.toLowerCase().includes(q) ||
          (subject?.name.toLowerCase().includes(q) ?? false) ||
          (prof?.name.toLowerCase().includes(q) ?? false) ||
          c.houses.some((h) => h.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.year - b.year || a.code.localeCompare(b.code));
  }, [
    data.classes,
    data.subjects,
    data.professors,
    yearFilter,
    subjectFilter,
    houseFilter,
    professorFilter,
    statusFilter,
    searchQuery,
  ]);

  const totals = useMemo(() => {
    const enrolled = filteredClasses.reduce((s, c) => s + c.enrolledStudents, 0);
    const capacity = filteredClasses.reduce((s, c) => s + c.maxCapacity, 0);
    const openSeats = Math.max(0, capacity - enrolled);
    return { enrolled, capacity, openSeats };
  }, [filteredClasses]);

  const hasActiveFilters =
    yearFilter !== 'all' ||
    subjectFilter !== 'all' ||
    houseFilter !== 'all' ||
    professorFilter !== 'all' ||
    statusFilter !== 'Todos';

  const resetFilters = () => {
    setYearFilter('all');
    setSubjectFilter('all');
    setHouseFilter('all');
    setProfessorFilter('all');
    setStatusFilter('Todos');
    onClearExternalFilters();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-[#282020]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4EFE6]">
            Turmas & Controle de Alunos
          </h1>
          <p className="text-sm text-[#A6988C] mt-1">
            Ajuste a lotação de alunos em tempo real, filtre por ano letivo, matéria ou Casa e edite ementas das aulas.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#A6988C] shrink-0">
          <span className="font-mono tabular-nums text-[#F4EFE6]">
            {filteredClasses.length} turmas · {totals.enrolled}/{totals.capacity} alunos · {totals.openSeats} vagas livres
          </span>
        </div>
      </div>

      {/* Filters Row */}
      <div className="space-y-3">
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
            aria-label="Filtrar por matéria"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#141010] border border-[#282020] text-xs text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
          >
            <option value="all">Todas as matérias</option>
            {data.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por Casa"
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
            aria-label="Filtrar por professor"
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

          <select
            aria-label="Filtrar por status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'Todos' | ClassStatus)}
            className="h-9 px-3 rounded-lg bg-[#141010] border border-[#282020] text-xs text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st === 'Todos' ? 'Todos os status' : st}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 px-3 rounded-lg border border-[#3A2E2E] text-xs text-[#F5D276] hover:bg-[#1B1515] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {/* High-Density Data Grid */}
      <section className="rounded-xl border border-[#282020] bg-[#141010] overflow-hidden">
        {filteredClasses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Users className="w-8 h-8 text-[#9E4F1C] mx-auto" />
            <p className="text-sm font-medium text-[#F4EFE6]">
              Nenhuma turma corresponde aos filtros selecionados.
            </p>
            <div className="flex items-center justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F4EFE6] hover:bg-[#1B1515] transition-colors cursor-pointer"
                >
                  Mostrar Todas
                </button>
              )}
              <button
                type="button"
                onClick={onAddClass}
                className="px-4 py-2 rounded-lg bg-[#D89B35] text-[#0A0808] text-xs font-semibold hover:bg-[#F5D276] transition-colors cursor-pointer"
              >
                Criar Nova Turma
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#282020] text-xs font-medium text-[#A6988C]">
                  <th className="py-3 px-5">Turma & Matéria</th>
                  <th className="py-3 px-4">Ano & Casas</th>
                  <th className="py-3 px-4">Docente & Sala</th>
                  <th className="py-3 px-4">Horário</th>
                  <th className="py-3 px-4 text-right">Alunos</th>
                  <th className="py-3 px-4">Situação</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#221B1B] text-sm">
                {filteredClasses.map((cls) => {
                  const subject = data.subjects.find((s) => s.id === cls.subjectId);
                  const prof = data.professors.find((p) => p.id === cls.professorId);
                  const pct =
                    cls.maxCapacity > 0
                      ? Math.round((cls.enrolledStudents / cls.maxCapacity) * 100)
                      : 0;

                  const statusTextClass =
                    cls.status === 'Lotada'
                      ? 'text-[#E59A3C]'
                      : cls.status === 'Pausada'
                        ? 'text-[#A6988C]'
                        : cls.status === 'Vagas Abertas'
                          ? 'text-[#7BC47F]'
                          : 'text-[#F5D276]';

                  return (
                    <tr key={cls.id} className="hover:bg-[#1B1515] transition-colors">
                      <td className="py-3.5 px-5 align-top max-w-[270px]">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono tabular-nums text-xs font-semibold text-[#F5D276]">
                              {cls.code}
                            </span>
                            <span className="text-[#4A3D3D]" aria-hidden="true">·</span>
                            <span className="font-medium text-[#F4EFE6] truncate">
                              {subject?.name ?? 'Matéria'}
                            </span>
                          </div>
                          <p className="text-xs text-[#A6988C] truncate" title={cls.nextLessonTopic}>
                            {cls.nextLessonTopic}
                          </p>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="space-y-0.5">
                          <p className="font-mono tabular-nums text-xs font-semibold text-[#F4EFE6]">
                            {cls.year}º Ano
                          </p>
                          <p className="text-xs text-[#A6988C]">
                            {cls.houses.length === 4 ? 'Todas as 4 Casas' : cls.houses.join(', ')}
                          </p>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top max-w-[220px]">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-[#F4EFE6] truncate">
                            {prof?.name ?? 'Sem docente'}
                          </p>
                          <p className="text-xs text-[#A6988C] truncate">{cls.room}</p>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-[#F4EFE6]">{cls.dayOfWeek}</p>
                          <p className="font-mono tabular-nums text-xs text-[#A6988C]">
                            {cls.startTime}–{formatEndTime(cls.startTime, cls.durationMinutes)}
                          </p>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex flex-col items-end gap-1.5">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onAdjustEnrollment(cls.id, -1)}
                              disabled={cls.enrolledStudents <= 0}
                              aria-label={`Remover 1 aluno da turma ${cls.code}`}
                              className="w-6 h-6 rounded border border-[#342929] bg-[#0A0808] flex items-center justify-center text-[#C2B6AA] hover:border-[#D89B35] hover:text-[#F5D276] disabled:opacity-35 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono tabular-nums text-xs font-semibold text-[#F4EFE6] min-w-[46px] text-center">
                              {cls.enrolledStudents}/{cls.maxCapacity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAdjustEnrollment(cls.id, 1)}
                              disabled={cls.enrolledStudents >= cls.maxCapacity}
                              aria-label={`Adicionar 1 aluno à turma ${cls.code}`}
                              className="w-6 h-6 rounded border border-[#342929] bg-[#0A0808] flex items-center justify-center text-[#C2B6AA] hover:border-[#D89B35] hover:text-[#F5D276] disabled:opacity-35 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="w-24 h-1 rounded-full bg-[#241C1C] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-200"
                              style={{
                                width: `${Math.min(100, pct)}%`,
                                backgroundColor: pct >= 100 ? '#9E4F1C' : '#D89B35',
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span className={`text-xs font-medium ${statusTextClass}`}>
                          {cls.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditClass(cls)}
                            title="Editar turma"
                            aria-label={`Editar turma ${cls.code}`}
                            className="p-1.5 rounded-md text-[#A6988C] hover:text-[#F5D276] hover:bg-[#241C1C] transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateClass(cls.id)}
                            title="Duplicar turma"
                            aria-label={`Duplicar turma ${cls.code}`}
                            className="p-1.5 rounded-md text-[#A6988C] hover:text-[#F5D276] hover:bg-[#241C1C] transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteClass(cls.id)}
                            title="Excluir turma"
                            aria-label={`Excluir turma ${cls.code}`}
                            className="p-1.5 rounded-md text-[#A6988C] hover:text-[#E08A8A] hover:bg-[#2B080A] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
