import { useState, type ReactNode } from 'react';
import { DeleteCharacterModal } from './components/sheet/DeleteCharacterModal';
import { EntryModal } from './components/sheet/EntryModal';
import { SheetHeader } from './components/sheet/SheetHeader';
import { SheetSidebar } from './components/sheet/SheetSidebar';
import {
  CombateTab,
  DescricaoTab,
  HabilidadesTab,
  InventarioTab,
  RituaisTab,
} from './components/sheet/SheetTabs';
import { SkillsPanel } from './components/sheet/SkillsPanel';
import { SheetShell, type SheetTab } from './components/SheetShell';
import type { SheetManualDraft } from './engine/types';
import { useCharacters } from './hooks/useCharacters';
import { INITIAL_TAB } from './mocks/characterMock';
import { CharactersHubPage } from './pages/CharactersHubPage';
import { CreateCharacterPage } from './pages/CreateCharacterPage';
import { LandingPage } from './pages/LandingPage';
import { DEFAULT_EXTRAS, type EntryModalType } from './types/sheet';

type AppView = 'landing' | 'sheets' | 'create' | 'sheet';

export function App() {
  const {
    activeRecord,
    summaries,
    deleteTarget,
    setDeleteTargetId,
    selectCharacter,
    updateActiveSheet,
    updateExtras,
    changeAttribute,
    createCharacter,
    confirmDelete,
    adjustBar,
    setBarValue,
    updateSkill,
    addSkill,
    removeSkill,
    createEntry,
  } = useCharacters();

  const [view, setView] = useState<AppView>('landing');
  const [editMode, setEditMode] = useState(false);
  const [modalOpen, setModalOpen] = useState<EntryModalType | null>(null);

  function handleSelectCharacter(id: string) {
    if (!selectCharacter(id)) return;
    setEditMode(false);
    setView('sheet');
  }

  function handleCreateCharacter(draft: SheetManualDraft) {
    createCharacter(draft);
    setEditMode(true);
    setView('sheet');
  }

  function handleConfirmDelete() {
    const { deletedActive } = confirmDelete();
    if (deletedActive) {
      setEditMode(false);
      if (view === 'sheet') setView('sheets');
    }
  }

  const deleteModal = (
    <DeleteCharacterModal
      characterName={deleteTarget ? deleteTarget.sheet.name : null}
      onCancel={() => setDeleteTargetId(null)}
      onConfirm={handleConfirmDelete}
    />
  );

  if (view === 'landing') {
    return (
      <LandingPage
        characters={summaries}
        onStartCreate={() => setView('create')}
        onOpenCharacters={() => setView('sheets')}
        onSelectCharacter={handleSelectCharacter}
      />
    );
  }

  if (view === 'create') {
    return (
      <CreateCharacterPage
        onCancel={() => setView('sheets')}
        onCreate={handleCreateCharacter}
      />
    );
  }

  if (view === 'sheets' || !activeRecord) {
    return (
      <>
        <CharactersHubPage
          characters={summaries}
          onBackLanding={() => setView('landing')}
          onCreateNew={() => setView('create')}
          onOpenSheet={handleSelectCharacter}
          onDeleteCharacter={(id) => setDeleteTargetId(id)}
        />
        {deleteModal}
      </>
    );
  }

  const char = activeRecord.sheet;
  const extras = { ...DEFAULT_EXTRAS, ...activeRecord.armagedom };

  const tabsContent: Record<SheetTab, ReactNode> = {
    combate: (
      <CombateTab
        char={char}
        editMode={editMode}
        onUpdateSheet={updateActiveSheet}
        onOpenNew={() => setModalOpen('ataque')}
      />
    ),
    habilidades: (
      <HabilidadesTab
        char={char}
        editMode={editMode}
        onUpdateSheet={updateActiveSheet}
        onOpenNew={() => setModalOpen('habilidade')}
      />
    ),
    rituais: (
      <RituaisTab
        char={char}
        editMode={editMode}
        onUpdateSheet={updateActiveSheet}
        onOpenNew={() => setModalOpen('ritual')}
      />
    ),
    inventario: (
      <InventarioTab
        char={char}
        editMode={editMode}
        onUpdateSheet={updateActiveSheet}
        onOpenNew={() => setModalOpen('item')}
      />
    ),
    descricao: (
      <DescricaoTab
        char={char}
        editMode={editMode}
        onUpdateSheet={updateActiveSheet}
      />
    ),
  };

  return (
    <>
      <SheetShell
        header={
          <SheetHeader
            char={char}
            editMode={editMode}
            onToggleEditMode={() => setEditMode((prev) => !prev)}
            onUpdateSheet={updateActiveSheet}
            onGoLanding={() => setView('landing')}
            onGoSheets={() => setView('sheets')}
            onGoCreate={() => setView('create')}
            onRequestDelete={() => setDeleteTargetId(activeRecord.id)}
          />
        }
        sidebar={
          <SheetSidebar
            char={char}
            extras={extras}
            editMode={editMode}
            onChangeAttribute={changeAttribute}
            onUpdateSheet={updateActiveSheet}
            onUpdateExtras={updateExtras}
            onAdjustBar={adjustBar}
            onSetBarValue={setBarValue}
          />
        }
        skills={
          <SkillsPanel
            skills={char.skills}
            attributes={char.attributes}
            editMode={editMode}
            onUpdateSkill={updateSkill}
            onAddSkill={addSkill}
            onRemoveSkill={removeSkill}
          />
        }
        tabsContent={tabsContent}
        defaultTab={INITIAL_TAB}
      />

      <EntryModal
        type={modalOpen}
        defaultDt={extras.dt}
        onClose={() => setModalOpen(null)}
        onSubmit={createEntry}
      />

      {deleteModal}
    </>
  );
}

export default App;