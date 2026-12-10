import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_ACADEMIC_DATASET } from '../data/canonicalHogwarts';
import {
  AcademicDataset,
  CanonicalSubject,
  ClassGroup,
  Professor,
  ScheduleConflict,
} from '../types/hogwarts';

const STORAGE_KEY = 'accio_hogwarts_faculty_v1';

function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatEndTime(startTime: string, durationMinutes: number): string {
  const total = (parseTimeToMinutes(startTime) + durationMinutes) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function detectScheduleConflicts(
  classes: ClassGroup[],
  subjects: CanonicalSubject[],
  professors: Professor[]
): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  const activeClasses = classes.filter((c) => c.status !== 'Pausada');

  for (let i = 0; i < activeClasses.length; i++) {
    for (let j = i + 1; j < activeClasses.length; j++) {
      const a = activeClasses[i];
      const b = activeClasses[j];
      if (a.dayOfWeek !== b.dayOfWeek) continue;

      const aStart = parseTimeToMinutes(a.startTime);
      const aEnd = aStart + a.durationMinutes;
      const bStart = parseTimeToMinutes(b.startTime);
      const bEnd = bStart + b.durationMinutes;

      const overlaps = aStart < bEnd && bStart < aEnd;
      if (!overlaps) continue;

      const subA = subjects.find((s) => s.id === a.subjectId)?.name ?? a.code;
      const subB = subjects.find((s) => s.id === b.subjectId)?.name ?? b.code;
      const timeRange = `${a.startTime}–${formatEndTime(a.startTime, a.durationMinutes)}`;

      if (a.professorId === b.professorId) {
        const profName = professors.find((p) => p.id === a.professorId)?.name ?? 'Professor';
        conflicts.push({
          id: `prof-${a.id}-${b.id}`,
          type: 'professor',
          description: `${profName} está alocado(a) simultaneamente em ${a.code} (${subA}) e ${b.code} (${subB}).`,
          classIds: [a.id, b.id],
          dayOfWeek: a.dayOfWeek,
          timeRange,
        });
      }

      if (a.room.trim().toLowerCase() === b.room.trim().toLowerCase()) {
        conflicts.push({
          id: `room-${a.id}-${b.id}`,
          type: 'room',
          description: `Sala "${a.room}" reservada ao mesmo tempo para ${a.code} e ${b.code}.`,
          classIds: [a.id, b.id],
          dayOfWeek: a.dayOfWeek,
          timeRange,
        });
      }

      if (a.year === b.year) {
        const sharedHouses = a.houses.filter((h) => b.houses.includes(h));
        if (sharedHouses.length > 0) {
          conflicts.push({
            id: `stu-${a.id}-${b.id}`,
            type: 'students',
            description: `Alunos do ${a.year}º ano (${sharedHouses.join(', ')}) têm conflito entre ${a.code} (${subA}) e ${b.code} (${subB}).`,
            classIds: [a.id, b.id],
            dayOfWeek: a.dayOfWeek,
            timeRange,
          });
        }
      }
    }
  }

  return conflicts;
}

function loadInitialDataset(): AcademicDataset {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ACADEMIC_DATASET;
    const parsed = JSON.parse(raw) as Partial<AcademicDataset>;
    if (
      Array.isArray(parsed.subjects) &&
      Array.isArray(parsed.classes) &&
      Array.isArray(parsed.professors) &&
      parsed.subjects.length > 0
    ) {
      return {
        termLabel: parsed.termLabel || INITIAL_ACADEMIC_DATASET.termLabel,
        academicYearLabel: parsed.academicYearLabel || INITIAL_ACADEMIC_DATASET.academicYearLabel,
        professors: parsed.professors,
        subjects: parsed.subjects,
        classes: parsed.classes,
      };
    }
  } catch {
    // Fallback silently to canonical dataset if localStorage is malformed
  }
  return INITIAL_ACADEMIC_DATASET;
}

export function useHogwartsStore() {
  const [data, setData] = useState<AcademicDataset>(loadInitialDataset);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const conflicts = useMemo(
    () => detectScheduleConflicts(data.classes, data.subjects, data.professors),
    [data.classes, data.subjects, data.professors]
  );

  const updateTermMetadata = useCallback((termLabel: string, academicYearLabel: string) => {
    setData((prev) => ({
      ...prev,
      termLabel: termLabel.trim() || prev.termLabel,
      academicYearLabel: academicYearLabel.trim() || prev.academicYearLabel,
    }));
  }, []);

  const addClass = useCallback((newClass: Omit<ClassGroup, 'id'>) => {
    const id = `cls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setData((prev) => ({
      ...prev,
      classes: [{ ...newClass, id }, ...prev.classes],
    }));
  }, []);

  const updateClass = useCallback((id: string, updated: Omit<ClassGroup, 'id'>) => {
    setData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === id ? { ...updated, id } : c)),
    }));
  }, []);

  const deleteClass = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => c.id !== id),
    }));
  }, []);

  const duplicateClass = useCallback((id: string) => {
    setData((prev) => {
      const source = prev.classes.find((c) => c.id === id);
      if (!source) return prev;
      const copy: ClassGroup = {
        ...source,
        id: `cls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        code: `${source.code}-B`,
      };
      return {
        ...prev,
        classes: [copy, ...prev.classes],
      };
    });
  }, []);

  const adjustEnrollment = useCallback((id: string, delta: number) => {
    setData((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => {
        if (c.id !== id) return c;
        const nextEnrolled = Math.max(0, Math.min(c.maxCapacity, c.enrolledStudents + delta));
        let nextStatus = c.status;
        if (c.status !== 'Pausada') {
          if (nextEnrolled >= c.maxCapacity) {
            nextStatus = 'Lotada';
          } else if (nextEnrolled / c.maxCapacity < 0.85) {
            nextStatus = 'Vagas Abertas';
          } else {
            nextStatus = 'Ativa';
          }
        }
        return {
          ...c,
          enrolledStudents: nextEnrolled,
          status: nextStatus,
        };
      }),
    }));
  }, []);

  const addSubject = useCallback((subject: Omit<CanonicalSubject, 'id'>) => {
    const id = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { ...subject, id }],
    }));
  }, []);

  const updateSubject = useCallback((id: string, subject: Omit<CanonicalSubject, 'id'>) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...subject, id } : s)),
    }));
  }, []);

  const deleteSubject = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      classes: prev.classes.filter((c) => c.subjectId !== id),
    }));
  }, []);

  const addProfessor = useCallback((professor: Omit<Professor, 'id'>) => {
    const id = `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setData((prev) => ({
      ...prev,
      professors: [...prev.professors, { ...professor, id }],
    }));
  }, []);

  const updateProfessor = useCallback((id: string, professor: Omit<Professor, 'id'>) => {
    setData((prev) => ({
      ...prev,
      professors: prev.professors.map((p) => (p.id === id ? { ...professor, id } : p)),
    }));
  }, []);

  const deleteProfessor = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      professors: prev.professors.filter((p) => p.id !== id),
    }));
  }, []);

  const resetToCanonical = useCallback(() => {
    setData(INITIAL_ACADEMIC_DATASET);
  }, []);

  const importDataset = useCallback((jsonText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<AcademicDataset>;
      if (
        !Array.isArray(parsed.subjects) ||
        !Array.isArray(parsed.classes) ||
        !Array.isArray(parsed.professors)
      ) {
        return {
          ok: false,
          message: 'Arquivo inválido: estrutura de matérias, turmas e professores não encontrada.',
        };
      }
      setData({
        termLabel: parsed.termLabel || INITIAL_ACADEMIC_DATASET.termLabel,
        academicYearLabel: parsed.academicYearLabel || INITIAL_ACADEMIC_DATASET.academicYearLabel,
        professors: parsed.professors,
        subjects: parsed.subjects,
        classes: parsed.classes,
      });
      return { ok: true, message: 'Dados importados com sucesso.' };
    } catch {
      return { ok: false, message: 'Erro ao ler o arquivo JSON. Verifique a formatação.' };
    }
  }, []);

  return {
    data,
    conflicts,
    updateTermMetadata,
    addClass,
    updateClass,
    deleteClass,
    duplicateClass,
    adjustEnrollment,
    addSubject,
    updateSubject,
    deleteSubject,
    addProfessor,
    updateProfessor,
    deleteProfessor,
    resetToCanonical,
    importDataset,
  };
}
