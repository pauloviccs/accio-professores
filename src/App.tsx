import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { AccioLogo } from './components/AccioLogo';
import { BrandAssetsView } from './components/BrandAssetsView';
import { ClassesView } from './components/ClassesView';
import { FacultyView } from './components/FacultyView';
import { ClassModal, ProfessorModal, SubjectModal } from './components/Modals';
import { OverviewView } from './components/OverviewView';
import { ScheduleView } from './components/ScheduleView';
import { SubjectsView } from './components/SubjectsView';
import { useHogwartsStore } from './hooks/useHogwartsStore';
import {
  AcademicYear,
  CanonicalSubject,
  ClassGroup,
  DayOfWeek,
  Professor,
} from './types/hogwarts';

type ActiveTab = 'overview' | 'subjects' | 'classes' | 'schedule' | 'faculty' | 'brand';

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'subjects', label: 'Matérias Canônicas', icon: BookOpen },
  { id: 'classes', label: 'Turmas & Alunos', icon: Users },
  { id: 'schedule', label: 'Grade Semanal', icon: Calendar },
  { id: 'faculty', label: 'Corpo Docente', icon: GraduationCap },
  { id: 'brand', label: 'Acervo SVG', icon: Shield },
];

export default function App() {
  const store = useHogwartsStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Cross-view contextual filters
  const [externalYearFilter, setExternalYearFilter] = useState<'all' | AcademicYear>('all');
  const [externalProfessorFilter, setExternalProfessorFilter] = useState<string>('all');

  // Modals state
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassGroup | null>(null);
  const [modalDefaultSubjectId, setModalDefaultSubjectId] = useState<string | undefined>(undefined);
  const [modalDefaultDay, setModalDefaultDay] = useState<DayOfWeek | undefined>(undefined);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<CanonicalSubject | null>(null);

  const [professorModalOpen, setProfessorModalOpen] = useState(false);
  const [editingProfessor, setEditingProfessor] = useState<Professor | null>(null);

  // Quiet toast feedback
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (msg: string) => setToast(msg);

  const openNewClass = (subjectId?: string, day?: DayOfWeek) => {
    setEditingClass(null);
    setModalDefaultSubjectId(subjectId);
    setModalDefaultDay(day);
    setClassModalOpen(true);
  };

  const openEditClass = (cls: ClassGroup) => {
    setEditingClass(cls);
    setModalDefaultSubjectId(undefined);
    setModalDefaultDay(undefined);
    setClassModalOpen(true);
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Visão Geral';

  const handleSelectYearFromOverview = (year: AcademicYear) => {
    setExternalYearFilter(year);
    setExternalProfessorFilter('all');
    setActiveTab('classes');
  };

  const handleViewProfessorClasses = (professorId: string) => {
    setExternalProfessorFilter(professorId);
    setExternalYearFilter('all');
    setActiveTab('classes');
  };

  return (
    <div className="min-h-screen bg-[#0A0808] text-[#F4EFE6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-[#282020] bg-[#100C0C] z-30">
        <div className="h-16 px-5 border-b border-[#282020] flex items-center gap-3 shrink-0">
          <AccioLogo variant="icon" className="w-9 h-9 shrink-0" />
          <span className="font-display text-base font-bold tracking-[0.14em] text-[#F5D276] whitespace-nowrap">
            ACCIO RP
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#2B080A] text-[#F5D276]'
                    : 'text-[#A6988C] hover:text-[#F4EFE6] hover:bg-[#191313]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D89B35]' : 'text-[#8C7D72]'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'schedule' && store.conflicts.length > 0 && (
                  <AlertTriangle className="w-3.5 h-3.5 text-[#E59A3C] shrink-0" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#282020] space-y-3 text-xs">
          <div className="space-y-0.5">
            <p className="font-medium text-[#F4EFE6] truncate">{store.data.termLabel}</p>
            <p className="text-[#A6988C] truncate">{store.data.academicYearLabel}</p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#221B1B] text-[#A6988C]">
            <a
              href="https://acciorp.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F5D276] transition-colors"
            >
              Portal Oficial
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://accio-branding.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#F5D276] transition-colors"
            >
              Marca
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 lg:hidden flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-68 bg-[#100C0C] border-r border-[#282020] h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-5 border-b border-[#282020] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <AccioLogo variant="icon" className="w-8 h-8" />
                <span className="font-display text-sm font-bold tracking-[0.14em] text-[#F5D276]">
                  ACCIO RP
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="p-2 text-[#A6988C] hover:text-[#F4EFE6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2B080A] text-[#F5D276]'
                        : 'text-[#A6988C] hover:text-[#F4EFE6] hover:bg-[#191313]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Strict 3-Zone Top Bar */}
        <header className="sticky top-0 z-20 h-16 border-b border-[#282020] bg-[#0A0808]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Mobile Trigger + Contextual Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir navegação"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#C2B6AA] hover:text-[#F4EFE6] hover:bg-[#141010]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 whitespace-nowrap">
              <span className="text-[#A6988C] hidden sm:inline">Sistema Docente</span>
              <span className="text-[#4A3D3D] hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-[#F4EFE6] truncate">{activeNavLabel}</span>
            </div>
          </div>

          {/* Zone 2: Live Global Search */}
          <div className="flex-1 max-w-md hidden md:block">
            <label className="relative block">
              <Search className="w-4 h-4 text-[#8C7D72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar matéria, código, sala ou professor..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#141010] border border-[#282020] text-xs text-[#F4EFE6] placeholder:text-[#7D7066] focus:outline-none focus:border-[#D89B35]"
              />
            </label>
          </div>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => openNewClass()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D89B35] text-[#0A0808] text-xs font-semibold hover:bg-[#F5D276] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nova Turma
            </button>
          </div>
        </header>

        {/* Mobile Search Bar */}
        <div className="px-4 pt-3 md:hidden">
          <label className="relative block">
            <Search className="w-4 h-4 text-[#8C7D72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar matéria, turma ou professor..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#141010] border border-[#282020] text-xs text-[#F4EFE6] placeholder:text-[#7D7066] focus:outline-none focus:border-[#D89B35]"
            />
          </label>
        </div>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView
              data={store.data}
              conflicts={store.conflicts}
              onNavigate={setActiveTab}
              onSelectYearFilter={handleSelectYearFromOverview}
              onEditClass={openEditClass}
              onOpenNewClass={() => openNewClass()}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              data={store.data}
              searchQuery={searchQuery}
              onAddSubject={() => {
                setEditingSubject(null);
                setSubjectModalOpen(true);
              }}
              onEditSubject={(sub) => {
                setEditingSubject(sub);
                setSubjectModalOpen(true);
              }}
              onDeleteSubject={(id) => {
                store.deleteSubject(id);
                notify('Matéria e turmas vinculadas removidas.');
              }}
              onCreateClassForSubject={(subjectId) => openNewClass(subjectId)}
              onEditClass={openEditClass}
            />
          )}

          {activeTab === 'classes' && (
            <ClassesView
              data={store.data}
              searchQuery={searchQuery}
              initialYearFilter={externalYearFilter}
              initialProfessorFilter={externalProfessorFilter}
              onClearExternalFilters={() => {
                setExternalYearFilter('all');
                setExternalProfessorFilter('all');
              }}
              onAddClass={() => openNewClass()}
              onEditClass={openEditClass}
              onDeleteClass={(id) => {
                store.deleteClass(id);
                notify('Turma excluída.');
              }}
              onDuplicateClass={(id) => {
                store.duplicateClass(id);
                notify('Turma duplicada.');
              }}
              onAdjustEnrollment={(id, delta) => store.adjustEnrollment(id, delta)}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              data={store.data}
              conflicts={store.conflicts}
              searchQuery={searchQuery}
              onEditClass={openEditClass}
              onAddClassOnDay={(day) => openNewClass(undefined, day)}
            />
          )}

          {activeTab === 'faculty' && (
            <FacultyView
              data={store.data}
              searchQuery={searchQuery}
              onAddProfessor={() => {
                setEditingProfessor(null);
                setProfessorModalOpen(true);
              }}
              onEditProfessor={(prof) => {
                setEditingProfessor(prof);
                setProfessorModalOpen(true);
              }}
              onDeleteProfessor={(id) => {
                store.deleteProfessor(id);
                notify('Professor removido do diretório.');
              }}
              onViewProfessorClasses={handleViewProfessorClasses}
            />
          )}

          {activeTab === 'brand' && (
            <BrandAssetsView
              data={store.data}
              onUpdateTerm={store.updateTermMetadata}
              onImportJson={store.importDataset}
              onResetCanonical={store.resetToCanonical}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ClassModal
        open={classModalOpen}
        editingClass={editingClass}
        defaultSubjectId={modalDefaultSubjectId}
        defaultDay={modalDefaultDay}
        subjects={store.data.subjects}
        professors={store.data.professors}
        onClose={() => setClassModalOpen(false)}
        onSave={(payload, existingId) => {
          if (existingId) {
            store.updateClass(existingId, payload);
            notify(`Turma ${payload.code} atualizada.`);
          } else {
            store.addClass(payload);
            notify(`Turma ${payload.code} criada.`);
          }
        }}
      />

      <SubjectModal
        open={subjectModalOpen}
        editingSubject={editingSubject}
        professors={store.data.professors}
        onClose={() => setSubjectModalOpen(false)}
        onSave={(payload, existingId) => {
          if (existingId) {
            store.updateSubject(existingId, payload);
            notify(`Matéria ${payload.name} atualizada.`);
          } else {
            store.addSubject(payload);
            notify(`Matéria ${payload.name} adicionada ao currículo.`);
          }
        }}
      />

      <ProfessorModal
        open={professorModalOpen}
        editingProfessor={editingProfessor}
        onClose={() => setProfessorModalOpen(false)}
        onSave={(payload, existingId) => {
          if (existingId) {
            store.updateProfessor(existingId, payload);
            notify(`${payload.name} atualizado(a).`);
          } else {
            store.addProfessor(payload);
            notify(`${payload.name} cadastrado(a) no corpo docente.`);
          }
        }}
      />

      {/* Quiet Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg border border-[#D89B35]/60 bg-[#1B1515] text-xs font-medium text-[#F5D276] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
