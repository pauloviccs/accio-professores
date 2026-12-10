export type AcademicYear = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type House = 'Grifinória' | 'Sonserina' | 'Corvinal' | 'Lufa-Lufa';

export type SubjectCategory = 'Obrigatória' | 'Eletiva' | 'Avançada' | 'Ingresso';

export type DayOfWeek =
  | 'Segunda'
  | 'Terça'
  | 'Quarta'
  | 'Quinta'
  | 'Sexta'
  | 'Sábado'
  | 'Domingo';

export type ClassStatus = 'Ativa' | 'Vagas Abertas' | 'Lotada' | 'Pausada';

export type SubjectArtworkKey =
  | 'potions'
  | 'dada'
  | 'astronomy'
  | 'herbology'
  | 'transfiguration'
  | 'charms'
  | 'history'
  | 'flying'
  | 'creatures'
  | 'divination'
  | 'muggle_studies'
  | 'arithmancy'
  | 'ancient_runes'
  | 'alchemy'
  | 'apparition';

export interface Professor {
  id: string;
  name: string;
  title: string;
  discordHandle: string;
  houseAffiliation: House | 'Sem Casa';
  specialty: string;
  availability: string;
  active: boolean;
}

export interface CanonicalSubject {
  id: string;
  code: string;
  name: string;
  englishName: string;
  category: SubjectCategory;
  yearsOffered: AcademicYear[];
  defaultRoom: string;
  leadProfessorId: string;
  artworkKey: SubjectArtworkKey;
  examTrack: string;
  description: string;
  requiredMaterials: string;
}

export interface ClassGroup {
  id: string;
  subjectId: string;
  code: string;
  year: AcademicYear;
  houses: House[];
  professorId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // HH:mm
  durationMinutes: number;
  room: string;
  enrolledStudents: number;
  maxCapacity: number;
  status: ClassStatus;
  nextLessonTopic: string;
  notes: string;
}

export interface ScheduleConflict {
  id: string;
  type: 'professor' | 'room' | 'students';
  description: string;
  classIds: [string, string];
  dayOfWeek: DayOfWeek;
  timeRange: string;
}

export interface AcademicDataset {
  termLabel: string;
  academicYearLabel: string;
  professors: Professor[];
  subjects: CanonicalSubject[];
  classes: ClassGroup[];
}
