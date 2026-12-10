import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ALL_DAYS, ALL_HOUSES, ALL_YEARS } from '../data/canonicalHogwarts';
import {
  AcademicYear,
  CanonicalSubject,
  ClassGroup,
  ClassStatus,
  DayOfWeek,
  House,
  Professor,
  SubjectArtworkKey,
  SubjectCategory,
} from '../types/hogwarts';

/* ========================= CLASS MODAL ========================= */
interface ClassModalProps {
  open: boolean;
  editingClass: ClassGroup | null;
  defaultSubjectId?: string;
  defaultDay?: DayOfWeek;
  subjects: CanonicalSubject[];
  professors: Professor[];
  onClose: () => void;
  onSave: (payload: Omit<ClassGroup, 'id'>, existingId?: string) => void;
}

export const ClassModal: React.FC<ClassModalProps> = ({
  open,
  editingClass,
  defaultSubjectId,
  defaultDay,
  subjects,
  professors,
  onClose,
  onSave,
}) => {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [code, setCode] = useState('');
  const [year, setYear] = useState<AcademicYear>(1);
  const [houses, setHouses] = useState<House[]>(['Grifinória', 'Sonserina']);
  const [professorId, setProfessorId] = useState(professors[0]?.id ?? '');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('Segunda');
  const [startTime, setStartTime] = useState('19:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [room, setRoom] = useState('');
  const [enrolledStudents, setEnrolledStudents] = useState(16);
  const [maxCapacity, setMaxCapacity] = useState(24);
  const [status, setStatus] = useState<ClassStatus>('Ativa');
  const [nextLessonTopic, setNextLessonTopic] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingClass) {
      setSubjectId(editingClass.subjectId);
      setCode(editingClass.code);
      setYear(editingClass.year);
      setHouses(editingClass.houses);
      setProfessorId(editingClass.professorId);
      setDayOfWeek(editingClass.dayOfWeek);
      setStartTime(editingClass.startTime);
      setDurationMinutes(editingClass.durationMinutes);
      setRoom(editingClass.room);
      setEnrolledStudents(editingClass.enrolledStudents);
      setMaxCapacity(editingClass.maxCapacity);
      setStatus(editingClass.status);
      setNextLessonTopic(editingClass.nextLessonTopic);
      setNotes(editingClass.notes);
    } else {
      const targetSub = subjects.find((s) => s.id === defaultSubjectId) ?? subjects[0];
      const defaultYear = targetSub?.yearsOffered[0] ?? 1;
      setSubjectId(targetSub?.id ?? '');
      setCode(`${targetSub?.code ?? 'CLS'}-${defaultYear}A`);
      setYear(defaultYear);
      setHouses(['Grifinória', 'Sonserina']);
      setProfessorId(targetSub?.leadProfessorId || professors[0]?.id || '');
      setDayOfWeek(defaultDay ?? 'Segunda');
      setStartTime('19:00');
      setDurationMinutes(60);
      setRoom(targetSub?.defaultRoom ?? '');
      setEnrolledStudents(12);
      setMaxCapacity(24);
      setStatus('Vagas Abertas');
      setNextLessonTopic('');
      setNotes('');
    }
  }, [open, editingClass, defaultSubjectId, defaultDay, subjects, professors]);

  if (!open) return null;

  const toggleHouse = (house: House) => {
    setHouses((prev) =>
      prev.includes(house)
        ? prev.length > 1
          ? prev.filter((h) => h !== house)
          : prev
        : [...prev, house]
    );
  };

  const handleSubjectChange = (nextSubId: string) => {
    setSubjectId(nextSubId);
    const sub = subjects.find((s) => s.id === nextSubId);
    if (sub && !editingClass) {
      const yr = sub.yearsOffered.includes(year) ? year : sub.yearsOffered[0] ?? 1;
      setYear(yr);
      setCode(`${sub.code}-${yr}A`);
      setRoom(sub.defaultRoom);
      if (sub.leadProfessorId) setProfessorId(sub.leadProfessorId);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeCapacity = Math.max(1, Number(maxCapacity) || 20);
    const safeEnrolled = Math.max(0, Math.min(safeCapacity, Number(enrolledStudents) || 0));
    onSave(
      {
        subjectId,
        code: code.trim().toUpperCase() || 'TURMA',
        year,
        houses,
        professorId,
        dayOfWeek,
        startTime,
        durationMinutes: Math.max(30, Number(durationMinutes) || 60),
        room: room.trim() || 'A definir',
        enrolledStudents: safeEnrolled,
        maxCapacity: safeCapacity,
        status,
        nextLessonTopic: nextLessonTopic.trim() || 'Aula regular conforme ementa canônica',
        notes: notes.trim(),
      },
      editingClass?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#342929] bg-[#141010]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#282020] flex items-center justify-between gap-4 sticky top-0 bg-[#141010] z-10">
          <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
            {editingClass ? `Editar Turma ${editingClass.code}` : 'Criar Nova Turma'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-md text-[#A6988C] hover:text-[#F4EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Matéria Canônica</span>
              <select
                required
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Código da Turma</span>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex.: POC-3A"
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] font-mono text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Ano Letivo</span>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value) as AcademicYear)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                {ALL_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}º Ano
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Professor Responsável</span>
              <select
                value={professorId}
                onChange={(e) => setProfessorId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                {professors.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Houses Multi-Select */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#C2B6AA]">Casas Participantes</span>
              <button
                type="button"
                onClick={() => setHouses([...ALL_HOUSES])}
                className="text-xs text-[#F5D276] hover:underline cursor-pointer"
              >
                Selecionar todas (Unificada)
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ALL_HOUSES.map((house) => {
                const active = houses.includes(house);
                return (
                  <button
                    key={house}
                    type="button"
                    onClick={() => toggleHouse(house)}
                    className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#D89B35] bg-[#2B080A] text-[#F5D276]'
                        : 'border-[#282020] bg-[#0A0808] text-[#A6988C] hover:text-[#F4EFE6]'
                    }`}
                  >
                    {house}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Dia da Semana</span>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                {ALL_DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Horário de Início</span>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] font-mono text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Duração (min)</span>
              <input
                type="number"
                min={30}
                max={240}
                step={15}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] font-mono text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Alunos Matriculados</span>
              <input
                type="number"
                min={0}
                max={200}
                value={enrolledStudents}
                onChange={(e) => setEnrolledStudents(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] font-mono text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Capacidade Máxima</span>
              <input
                type="number"
                min={1}
                max={200}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] font-mono text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Situação</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClassStatus)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                <option value="Ativa">Ativa</option>
                <option value="Vagas Abertas">Vagas Abertas</option>
                <option value="Lotada">Lotada</option>
                <option value="Pausada">Pausada</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Sala / Local no Castelo</span>
            <input
              type="text"
              required
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Ex.: Masmorra 01 · Ala Sul"
              className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Tema da Próxima Aula / Ementa</span>
            <input
              type="text"
              value={nextLessonTopic}
              onChange={(e) => setNextLessonTopic(e.target.value)}
              placeholder="Ex.: Poção Polissuco — preparo e maturação de ingredientes"
              className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Observações do Professor</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anotações de segurança, materiais extras ou notas de RP..."
              className="w-full p-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#241C1C]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#C2B6AA] hover:text-[#F4EFE6] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#D89B35] text-[#0A0808] text-xs font-semibold hover:bg-[#F5D276] transition-colors cursor-pointer"
            >
              {editingClass ? 'Salvar Alterações' : 'Criar Turma'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ========================= SUBJECT MODAL ========================= */
interface SubjectModalProps {
  open: boolean;
  editingSubject: CanonicalSubject | null;
  professors: Professor[];
  onClose: () => void;
  onSave: (payload: Omit<CanonicalSubject, 'id'>, existingId?: string) => void;
}

const ARTWORK_OPTIONS: Array<{ key: SubjectArtworkKey; label: string }> = [
  { key: 'transfiguration', label: 'Salão de Transfiguração (Ilustração)' },
  { key: 'potions', label: 'Masmorra de Poções (Ilustração)' },
  { key: 'dada', label: 'Galeria de Defesa (Ilustração)' },
  { key: 'astronomy', label: 'Torre de Astronomia (Ilustração)' },
  { key: 'herbology', label: 'Estufa de Herbologia (Ilustração)' },
  { key: 'charms', label: 'Varinha & Feitiços (Vetor SVG)' },
  { key: 'history', label: 'Ampulheta & História (Vetor SVG)' },
  { key: 'flying', label: 'Voo & Vassoura (Vetor SVG)' },
  { key: 'creatures', label: 'Criaturas Mágicas (Vetor SVG)' },
  { key: 'divination', label: 'Bola de Cristal (Vetor SVG)' },
  { key: 'muggle_studies', label: 'Globo & Estudo dos Trouxas (Vetor SVG)' },
  { key: 'arithmancy', label: 'Aritmancia VII (Vetor SVG)' },
  { key: 'ancient_runes', label: 'Pedra Rúnica (Vetor SVG)' },
  { key: 'alchemy', label: 'Selo Alquímico (Vetor SVG)' },
  { key: 'apparition', label: 'Anéis de Aparatação (Vetor SVG)' },
];

export const SubjectModal: React.FC<SubjectModalProps> = ({
  open,
  editingSubject,
  professors,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [englishName, setEnglishName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState<SubjectCategory>('Obrigatória');
  const [yearsOffered, setYearsOffered] = useState<AcademicYear[]>([1, 2, 3, 4, 5, 6, 7]);
  const [defaultRoom, setDefaultRoom] = useState('');
  const [leadProfessorId, setLeadProfessorId] = useState(professors[0]?.id ?? '');
  const [artworkKey, setArtworkKey] = useState<SubjectArtworkKey>('charms');
  const [examTrack, setExamTrack] = useState('N.O.M. (5º) e N.I.E.M. (7º)');
  const [description, setDescription] = useState('');
  const [requiredMaterials, setRequiredMaterials] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingSubject) {
      setName(editingSubject.name);
      setEnglishName(editingSubject.englishName);
      setCode(editingSubject.code);
      setCategory(editingSubject.category);
      setYearsOffered(editingSubject.yearsOffered);
      setDefaultRoom(editingSubject.defaultRoom);
      setLeadProfessorId(editingSubject.leadProfessorId);
      setArtworkKey(editingSubject.artworkKey);
      setExamTrack(editingSubject.examTrack);
      setDescription(editingSubject.description);
      setRequiredMaterials(editingSubject.requiredMaterials);
    } else {
      setName('');
      setEnglishName('');
      setCode('');
      setCategory('Eletiva');
      setYearsOffered([3, 4, 5, 6, 7]);
      setDefaultRoom('');
      setLeadProfessorId(professors[0]?.id ?? '');
      setArtworkKey('charms');
      setExamTrack('Eletiva N.O.M. e N.I.E.M.');
      setDescription('');
      setRequiredMaterials('');
    }
  }, [open, editingSubject, professors]);

  if (!open) return null;

  const toggleYear = (yr: AcademicYear) => {
    setYearsOffered((prev) =>
      prev.includes(yr)
        ? prev.length > 1
          ? prev.filter((y) => y !== yr)
          : prev
        : [...prev, yr].sort((a, b) => a - b)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        name: name.trim(),
        englishName: englishName.trim() || name.trim(),
        code: code.trim().toUpperCase() || 'MAT',
        category,
        yearsOffered,
        defaultRoom: defaultRoom.trim() || 'Sala a definir',
        leadProfessorId,
        artworkKey,
        examTrack: examTrack.trim() || 'Avaliação semestral',
        description: description.trim() || 'Disciplina do currículo de Hogwarts.',
        requiredMaterials: requiredMaterials.trim() || 'Varinha, pena e pergaminho.',
      },
      editingSubject?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#342929] bg-[#141010]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#282020] flex items-center justify-between gap-4 sticky top-0 bg-[#141010] z-10">
          <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
            {editingSubject ? `Editar Matéria: ${editingSubject.name}` : 'Adicionar Matéria'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-md text-[#A6988C] hover:text-[#F4EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="sm:col-span-2 block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Nome da Matéria</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Estudos Ghoul / Arte Mágica"
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Sigla</span>
              <input
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex.: ART"
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] font-mono text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Categoria</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SubjectCategory)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                <option value="Obrigatória">Obrigatória</option>
                <option value="Ingresso">Ingresso</option>
                <option value="Eletiva">Eletiva</option>
                <option value="Avançada">Avançada</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Professor Titular</span>
              <select
                value={leadProfessorId}
                onChange={(e) => setLeadProfessorId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                {professors.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-[#C2B6AA]">Anos Letivos Ofertados</span>
            <div className="flex flex-wrap gap-2">
              {ALL_YEARS.map((y) => {
                const active = yearsOffered.includes(y);
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => toggleYear(y)}
                    className={`h-9 px-3 rounded-lg border font-mono text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D89B35] bg-[#2B080A] text-[#F5D276]'
                        : 'border-[#282020] bg-[#0A0808] text-[#A6988C] hover:text-[#F4EFE6]'
                    }`}
                  >
                    {y}º Ano
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Sala Padrão</span>
              <input
                type="text"
                required
                value={defaultRoom}
                onChange={(e) => setDefaultRoom(e.target.value)}
                placeholder="Ex.: Sala 4C · 2º Andar"
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Arte / Emblema da Matéria</span>
              <select
                value={artworkKey}
                onChange={(e) => setArtworkKey(e.target.value as SubjectArtworkKey)}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                {ARTWORK_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Nome Original (Inglês)</span>
              <input
                type="text"
                value={englishName}
                onChange={(e) => setEnglishName(e.target.value)}
                placeholder="Opcional"
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Trilha de Exames</span>
              <input
                type="text"
                value={examTrack}
                onChange={(e) => setExamTrack(e.target.value)}
                placeholder="N.O.M. e N.I.E.M."
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Descrição Curricular</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Materiais Exigidos</span>
            <input
              type="text"
              value={requiredMaterials}
              onChange={(e) => setRequiredMaterials(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#241C1C]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#C2B6AA] hover:text-[#F4EFE6] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#D89B35] text-[#0A0808] text-xs font-semibold hover:bg-[#F5D276] transition-colors cursor-pointer"
            >
              {editingSubject ? 'Salvar Alterações' : 'Adicionar Matéria'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ========================= PROFESSOR MODAL ========================= */
interface ProfessorModalProps {
  open: boolean;
  editingProfessor: Professor | null;
  onClose: () => void;
  onSave: (payload: Omit<Professor, 'id'>, existingId?: string) => void;
}

export const ProfessorModal: React.FC<ProfessorModalProps> = ({
  open,
  editingProfessor,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [discordHandle, setDiscordHandle] = useState('');
  const [houseAffiliation, setHouseAffiliation] = useState<House | 'Sem Casa'>('Grifinória');
  const [specialty, setSpecialty] = useState('');
  const [availability, setAvailability] = useState('');
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (editingProfessor) {
      setName(editingProfessor.name);
      setTitle(editingProfessor.title);
      setDiscordHandle(editingProfessor.discordHandle);
      setHouseAffiliation(editingProfessor.houseAffiliation);
      setSpecialty(editingProfessor.specialty);
      setAvailability(editingProfessor.availability);
      setActive(editingProfessor.active);
    } else {
      setName('');
      setTitle('Docente de Hogwarts');
      setDiscordHandle('');
      setHouseAffiliation('Grifinória');
      setSpecialty('');
      setAvailability('Seg e Qua · 19h–21h');
      setActive(true);
    }
  }, [open, editingProfessor]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        name: name.trim(),
        title: title.trim() || 'Docente de Hogwarts',
        discordHandle: discordHandle.trim(),
        houseAffiliation,
        specialty: specialty.trim() || 'Ensino Geral',
        availability: availability.trim() || 'A combinar',
        active,
      },
      editingProfessor?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-xl border border-[#342929] bg-[#141010] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#282020] flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
            {editingProfessor ? `Editar ${editingProfessor.name}` : 'Cadastrar Professor'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-md text-[#A6988C] hover:text-[#F4EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Nome do Professor</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Prof. Alaric Sterling"
              className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Cargo / Título</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Titular de Feitiços"
              className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Discord (RP)</span>
              <input
                type="text"
                value={discordHandle}
                onChange={(e) => setDiscordHandle(e.target.value)}
                placeholder="@usuario"
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] font-mono text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#C2B6AA]">Casa</span>
              <select
                value={houseAffiliation}
                onChange={(e) => setHouseAffiliation(e.target.value as House | 'Sem Casa')}
                className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
              >
                {ALL_HOUSES.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
                <option value="Sem Casa">Sem Casa</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Especialidade</span>
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="Ex.: Poções Avançadas e Antídotos"
              className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#C2B6AA]">Disponibilidade Semanal</span>
            <input
              type="text"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              placeholder="Ex.: Seg, Qua e Sex · 19h–22h"
              className="w-full h-10 px-3 rounded-lg bg-[#0A0808] border border-[#282020] text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D89B35]"
            />
          </label>

          <label className="inline-flex items-center gap-2.5 text-xs text-[#C2B6AA] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-[#D89B35] w-4 h-4"
            />
            <span>Professor ativo no semestre atual</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#241C1C]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#3A2E2E] text-xs font-medium text-[#C2B6AA] hover:text-[#F4EFE6] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#D89B35] text-[#0A0808] text-xs font-semibold hover:bg-[#F5D276] transition-colors cursor-pointer"
            >
              {editingProfessor ? 'Salvar Alterações' : 'Cadastrar Professor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
