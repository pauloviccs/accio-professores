import React, { useMemo } from 'react';
import { ArrowRight, Edit3, Plus, Trash2, UserCheck } from 'lucide-react';
import { AcademicDataset, Professor } from '../types/hogwarts';

interface FacultyViewProps {
  data: AcademicDataset;
  searchQuery: string;
  onAddProfessor: () => void;
  onEditProfessor: (professor: Professor) => void;
  onDeleteProfessor: (id: string) => void;
  onViewProfessorClasses: (professorId: string) => void;
}

export const FacultyView: React.FC<FacultyViewProps> = ({
  data,
  searchQuery,
  onAddProfessor,
  onEditProfessor,
  onDeleteProfessor,
  onViewProfessorClasses,
}) => {
  const filteredProfessors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.professors.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.specialty.toLowerCase().includes(q) ||
        p.discordHandle.toLowerCase().includes(q) ||
        p.houseAffiliation.toLowerCase().includes(q)
      );
    });
  }, [data.professors, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-[#282020]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4EFE6]">
            Corpo Docente de Hogwarts
          </h1>
          <p className="text-sm text-[#A6988C] mt-1">
            Gerencie professores ativos, carga semanal de turmas, especialidades canônicas e quantidade de alunos atendidos.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddProfessor}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D89B35]/60 bg-[#1B1515] text-[#F5D276] text-xs font-semibold hover:bg-[#D89B35] hover:text-[#0A0808] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          Novo Professor
        </button>
      </div>

      {filteredProfessors.length === 0 ? (
        <div className="rounded-xl border border-[#282020] bg-[#141010] p-12 text-center space-y-3">
          <UserCheck className="w-8 h-8 text-[#9E4F1C] mx-auto" />
          <p className="text-sm text-[#F4EFE6] font-medium">Nenhum docente encontrado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredProfessors.map((prof) => {
            const profClasses = data.classes.filter((c) => c.professorId === prof.id);
            const profSubjects = data.subjects.filter(
              (s) => s.leadProfessorId === prof.id || profClasses.some((c) => c.subjectId === s.id)
            );
            const totalStudents = profClasses.reduce((s, c) => s + c.enrolledStudents, 0);
            const weeklyMinutes = profClasses
              .filter((c) => c.status !== 'Pausada')
              .reduce((s, c) => s + c.durationMinutes, 0);
            const weeklyHours = (weeklyMinutes / 60).toFixed(1).replace('.0', '');

            const initials = prof.name
              .replace(/^Profa?\.\s*/i, '')
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase();

            return (
              <article
                key={prof.id}
                className="rounded-xl border border-[#282020] bg-[#141010] p-5 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-[#2B080A] border border-[#9E4F1C]/60 flex items-center justify-center font-display text-sm font-bold text-[#F5D276] shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-semibold text-[#F4EFE6] truncate">
                          {prof.name}
                        </h2>
                        <p className="text-xs text-[#A6988C] truncate">{prof.title}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditProfessor(prof)}
                        aria-label={`Editar ${prof.name}`}
                        className="p-1.5 rounded-md text-[#A6988C] hover:text-[#F5D276] hover:bg-[#241C1C] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProfessor(prof.id)}
                        aria-label={`Remover ${prof.name}`}
                        className="p-1.5 rounded-md text-[#A6988C] hover:text-[#E08A8A] hover:bg-[#2B080A] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-[#C2B6AA] space-y-1.5">
                    <p>
                      <span className="text-[#A6988C]">Casa · Situação:</span>{' '}
                      {prof.houseAffiliation} · {prof.active ? 'Ativo' : 'Licença'}
                    </p>
                    <p>
                      <span className="text-[#A6988C]">Discord:</span>{' '}
                      <span className="font-mono text-[#F5D276]">{prof.discordHandle || '—'}</span>
                    </p>
                    <p>
                      <span className="text-[#A6988C]">Disponibilidade:</span> {prof.availability}
                    </p>
                    <p>
                      <span className="text-[#A6988C]">Disciplinas:</span>{' '}
                      {profSubjects.length > 0
                        ? profSubjects.map((s) => s.name).join(', ')
                        : 'Nenhuma atribuída'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#221B1B] flex items-center justify-between gap-2 text-xs">
                  <div className="font-mono tabular-nums text-[#C2B6AA]">
                    <span className="text-[#F4EFE6] font-semibold">{profClasses.length}</span> turmas ·{' '}
                    <span className="text-[#F4EFE6] font-semibold">{totalStudents}</span> alunos ·{' '}
                    <span className="text-[#F5D276]">{weeklyHours}h/sem</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewProfessorClasses(prof.id)}
                    className="inline-flex items-center gap-1 font-medium text-[#F5D276] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Ver turmas
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
