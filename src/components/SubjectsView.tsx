import React, { useMemo, useState } from 'react';
import { BookOpen, Edit3, Plus, Trash2, Users, X } from 'lucide-react';
import { ALL_YEARS } from '../data/canonicalHogwarts';
import {
  AcademicDataset,
  AcademicYear,
  CanonicalSubject,
  ClassGroup,
  SubjectCategory,
} from '../types/hogwarts';
import { SubjectArtwork } from './SubjectArtwork';
import { formatEndTime } from '../hooks/useHogwartsStore';

interface SubjectsViewProps {
  data: AcademicDataset;
  searchQuery: string;
  onAddSubject: () => void;
  onEditSubject: (subject: CanonicalSubject) => void;
  onDeleteSubject: (id: string) => void;
  onCreateClassForSubject: (subjectId: string) => void;
  onEditClass: (cls: ClassGroup) => void;
}

const CATEGORY_OPTIONS: Array<'Todas' | SubjectCategory> = [
  'Todas',
  'Obrigatória',
  'Ingresso',
  'Eletiva',
  'Avançada',
];

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  data,
  searchQuery,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onCreateClassForSubject,
  onEditClass,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'Todas' | SubjectCategory>('Todas');
  const [yearFilter, setYearFilter] = useState<'all' | AcademicYear>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.subjects.filter((s) => {
      if (categoryFilter !== 'Todas' && s.category !== categoryFilter) return false;
      if (yearFilter !== 'all' && !s.yearsOffered.includes(yearFilter)) return false;
      if (!q) return true;
      const prof = data.professors.find((p) => p.id === s.leadProfessorId)?.name ?? '';
      return (
        s.name.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.defaultRoom.toLowerCase().includes(q) ||
        prof.toLowerCase().includes(q)
      );
    });
  }, [data.subjects, data.professors, categoryFilter, yearFilter, searchQuery]);

  const selectedSubject = useMemo(
    () => data.subjects.find((s) => s.id === selectedSubjectId) ?? null,
    [data.subjects, selectedSubjectId]
  );

  const selectedSubjectClasses = useMemo(() => {
    if (!selectedSubject) return [];
    return data.classes
      .filter((c) => c.subjectId === selectedSubject.id)
      .sort((a, b) => a.year - b.year || a.startTime.localeCompare(b.startTime));
  }, [data.classes, selectedSubject]);

  const formatYearSpan = (years: AcademicYear[]) => {
    if (years.length === 0) return 'Sem anos definidos';
    const sorted = [...years].sort((a, b) => a - b);
    if (sorted.length === 1) return `${sorted[0]}º Ano`;
    const isContiguous = sorted[sorted.length - 1] - sorted[0] === sorted.length - 1;
    if (isContiguous) return `${sorted[0]}º ao ${sorted[sorted.length - 1]}º Ano`;
    return sorted.map((y) => `${y}º`).join(', ');
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2 border-b border-[#282020]">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F4EFE6]">
            Matérias Canônicas de Hogwarts
          </h1>
          <p className="text-sm text-[#A6988C] mt-1">
            Catálogo completo do currículo bruxo — clique em qualquer disciplina para abrir suas turmas, alunos e ementa.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddSubject}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D89B35]/60 bg-[#1B1515] text-[#F5D276] text-xs font-semibold hover:bg-[#D89B35] hover:text-[#0A0808] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          Adicionar Matéria
        </button>
      </div>

      {/* Filter Bar (Interactive Segmented Buttons) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#141010] border border-[#282020] overflow-x-auto">
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#D89B35] text-[#0A0808]'
                  : 'text-[#A6988C] hover:text-[#F4EFE6]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#141010] border border-[#282020] overflow-x-auto">
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              yearFilter === 'all'
                ? 'bg-[#2B080A] text-[#F5D276]'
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
                  ? 'bg-[#2B080A] text-[#F5D276]'
                  : 'text-[#A6988C] hover:text-[#F4EFE6]'
              }`}
            >
              {y}º
            </button>
          ))}
        </div>
      </div>

      {/* Subject Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="rounded-xl border border-[#282020] bg-[#141010] p-12 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-[#9E4F1C] mx-auto" />
          <p className="text-sm text-[#F4EFE6] font-medium">
            Nenhuma matéria encontrada para os filtros aplicados.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('Todas');
              setYearFilter('all');
            }}
            className="px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F5D276] hover:bg-[#1B1515] transition-colors cursor-pointer"
          >
            Limpar Filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSubjects.map((subject) => {
            const subClasses = data.classes.filter((c) => c.subjectId === subject.id);
            const totalEnrolled = subClasses.reduce((s, c) => s + c.enrolledStudents, 0);
            const totalCap = subClasses.reduce((s, c) => s + c.maxCapacity, 0);
            const leadProf = data.professors.find((p) => p.id === subject.leadProfessorId);

            return (
              <article
                key={subject.id}
                onClick={() => setSelectedSubjectId(subject.id)}
                className="group rounded-xl border border-[#282020] bg-[#141010] overflow-hidden hover:border-[#D89B35]/50 transition-colors flex flex-col cursor-pointer"
              >
                <div className="relative">
                  <SubjectArtwork
                    artworkKey={subject.artworkKey}
                    title={subject.name}
                    className="w-full h-44"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#F5D276] tracking-wider">
                      {subject.code}
                    </span>
                    <span className="text-xs text-[#C2B6AA]">
                      {subject.category} · {formatYearSpan(subject.yearsOffered)}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="font-display text-lg font-semibold text-[#F4EFE6] group-hover:text-[#F5D276] transition-colors">
                      {subject.name}
                    </h2>
                    <p className="text-xs text-[#A6988C] leading-relaxed line-clamp-2">
                      {subject.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#221B1B] space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[#C2B6AA]">
                      <span className="truncate">{leadProf?.name ?? 'Docente a definir'}</span>
                      <span className="font-mono tabular-nums text-[#F4EFE6] shrink-0 ml-2">
                        {subClasses.length} {subClasses.length === 1 ? 'turma' : 'turmas'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#A6988C]">
                      <span className="truncate">{subject.defaultRoom}</span>
                      <span className="font-mono tabular-nums text-[#F5D276] shrink-0 ml-2">
                        {totalEnrolled}/{totalCap} alunos
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Subject Detail Slide-Over Panel */}
      {selectedSubject && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex justify-end"
          onClick={() => setSelectedSubjectId(null)}
        >
          <div
            className="w-full max-w-2xl bg-[#100D0D] border-l border-[#282020] h-full overflow-y-auto flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative shrink-0">
              <SubjectArtwork
                artworkKey={selectedSubject.artworkKey}
                title={selectedSubject.name}
                className="w-full h-52"
              />
              <button
                type="button"
                onClick={() => setSelectedSubjectId(null)}
                aria-label="Fechar detalhes da matéria"
                className="absolute top-4 right-4 p-2 rounded-lg bg-[#0A0808]/85 border border-[#3A2E2E] text-[#F4EFE6] hover:text-[#F5D276] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <p className="text-xs text-[#F5D276] font-mono">
                  {selectedSubject.code} · {selectedSubject.category} · {selectedSubject.examTrack}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#F4EFE6] mt-1">
                  {selectedSubject.name}
                </h2>
              </div>
            </div>

            <div className="p-6 space-y-6 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#241C1C]">
                <div className="text-xs text-[#A6988C] space-y-1">
                  <p>
                    <span className="text-[#F4EFE6] font-medium">Titular:</span>{' '}
                    {data.professors.find((p) => p.id === selectedSubject.leadProfessorId)?.name ?? 'Não atribuído'}
                  </p>
                  <p>
                    <span className="text-[#F4EFE6] font-medium">Local padrão:</span>{' '}
                    {selectedSubject.defaultRoom}
                  </p>
                  <p>
                    <span className="text-[#F4EFE6] font-medium">Anos ofertados:</span>{' '}
                    {formatYearSpan(selectedSubject.yearsOffered)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEditSubject(selectedSubject)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#F4EFE6] hover:border-[#D89B35] hover:text-[#F5D276] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar Matéria
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteSubject(selectedSubject.id);
                      setSelectedSubjectId(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#542222] text-xs font-medium text-[#E08A8A] hover:bg-[#2B080A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Excluir
                  </button>
                </div>
              </div>

              <div className="space-y-3 text-sm text-[#C2B6AA]">
                <p className="leading-relaxed">{selectedSubject.description}</p>
                <p className="text-xs text-[#A6988C]">
                  <span className="text-[#F4EFE6] font-medium">Materiais exigidos:</span>{' '}
                  {selectedSubject.requiredMaterials}
                </p>
              </div>

              {/* Associated Classes */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-[#F4EFE6]">
                    Turmas Cadastradas ({selectedSubjectClasses.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onCreateClassForSubject(selectedSubject.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D89B35] text-[#0A0808] text-xs font-semibold hover:bg-[#F5D276] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Nova Turma desta Matéria
                  </button>
                </div>

                {selectedSubjectClasses.length === 0 ? (
                  <div className="rounded-lg border border-[#282020] bg-[#141010] p-6 text-center text-xs text-[#A6988C]">
                    Nenhuma turma aberta para {selectedSubject.name} ainda. Crie a primeira turma acima.
                  </div>
                ) : (
                  <div className="divide-y divide-[#221B1B] rounded-lg border border-[#282020] bg-[#141010]">
                    {selectedSubjectClasses.map((cls) => {
                      const prof = data.professors.find((p) => p.id === cls.professorId);
                      return (
                        <div
                          key={cls.id}
                          onClick={() => onEditClass(cls)}
                          className="p-4 hover:bg-[#1B1515] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap text-xs">
                              <span className="font-mono font-semibold text-[#F5D276]">
                                {cls.code}
                              </span>
                              <span className="text-[#4A3D3D]" aria-hidden="true">·</span>
                              <span className="text-[#F4EFE6] font-medium">{cls.year}º Ano</span>
                              <span className="text-[#4A3D3D]" aria-hidden="true">·</span>
                              <span className="text-[#A6988C]">{cls.houses.join(', ')}</span>
                            </div>
                            <p className="text-xs text-[#C2B6AA] truncate">{cls.nextLessonTopic}</p>
                            <p className="text-xs text-[#A6988C]">
                              {cls.dayOfWeek} · {cls.startTime}–{formatEndTime(cls.startTime, cls.durationMinutes)} · {prof?.name ?? 'Sem docente'}
                            </p>
                          </div>
                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs text-[#F4EFE6]">
                              <Users className="w-3.5 h-3.5 text-[#D89B35]" />
                              {cls.enrolledStudents}/{cls.maxCapacity}
                            </span>
                            <span className="text-xs text-[#A6988C]">{cls.status}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
