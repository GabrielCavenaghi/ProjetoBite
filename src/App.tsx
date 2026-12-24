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
import { AuthBar } from './components/auth/AuthBar';
import { useAuth } from './hooks/useAuth';
import { SkillsPanel } from './components/sheet/SkillsPanel';
import { SheetShell, type SheetTab } from './components/SheetShell';
import type { SheetManualDraft } from './engine/types';
import { useCharacters } from './hooks/useCharacters';
import { INITIAL_TAB } from './mocks/characterMock';
import { CharactersHubPage } from './pages/CharactersHubPage';
import { CreateCharacterPage } from './pages/CreateCharacterPage';
import { LandingPage } from './pages/LandingPage';
import { RollPopup } from './components/sheet/RollPopup';
import type { CharacterMock, RitualVersion } from './mocks/characterMock';
import {
  DEFAULT_EXTRAS,
  type EntryModalType,
  type RollPopupEntry,
} from './types/sheet';
import {
  DiceParseError,
  applyCritMultiplier,
  getNaturalDieForCrit,
  parseCritConfig,
  rollDiceExpression,
} from './utils/dice';

type AppView = 'landing' | 'sheets' | 'create' | 'sheet';

export function App() {
  const {
    user,
    authLoading,
    authError,
    isSupabaseConfigured,
    signInWithGoogle,
    signOut,
    clearAuthError,
  } = useAuth();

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
    syncStatus,
    syncError,
    localImportCount,
    importLocalCharacters,
    dismissLocalImport,
    retrySync,
  } = useCharacters(user, authLoading);

  const [view, setView] = useState<AppView>('landing');
  const [editMode, setEditMode] = useState(false);
  const [modalOpen, setModalOpen] = useState<EntryModalType | null>(null);

  const [rollCurrent, setRollCurrent] = useState<RollPopupEntry | null>(null);
  const [rollHistory, setRollHistory] = useState<RollPopupEntry[]>([]);

  function pushRoll(entry: RollPopupEntry) {
    setRollCurrent(entry);
    setRollHistory((prev) => [entry, ...prev].slice(0, 15));
  }

  function handleRollFree(expression: string): string | null {
    try {
      const result = rollDiceExpression(expression);
      pushRoll({
        id: `roll-${Date.now()}`,
        kind: 'free',
        title: 'Rolagem livre',
        subtitle: result.expression,
        damageTotal: result.total,
        damageRoll: result,
        timestamp: Date.now(),
      });
      return null;
    } catch (err) {
      return err instanceof DiceParseError ? err.message : 'Erro ao rolar dados.';
    }
  }

  function handleRollAttack(atk: CharacterMock['attacks'][number]) {
    try {
      const attackExpr = atk.attackFormula?.trim() || '1d20';
      const attackRoll = rollDiceExpression(attackExpr);
      const damageRoll = rollDiceExpression(atk.damage);
      const critCfg = parseCritConfig(atk.crit, atk.critMargin, atk.critMultiplier);
      const naturalDie = getNaturalDieForCrit(attackRoll);
      const isCrit =
        critCfg.multiplier > 1 &&
        naturalDie !== null &&
        naturalDie >= critCfg.margin;

      const finalDamage = isCrit
        ? applyCritMultiplier(damageRoll.total, critCfg.multiplier)
        : damageRoll.total;

      pushRoll({
        id: `roll-${Date.now()}`,
        kind: 'attack',
        title: atk.name,
        attackTotal: attackRoll.total,
        naturalDie,
        isCrit,
        critMargin: critCfg.margin,
        critMultiplier: critCfg.multiplier,
        baseDamage: damageRoll.total,
        damageTotal: finalDamage,
        attackRoll,
        damageRoll,
        timestamp: Date.now(),
      });
    } catch (err) {
      const msg =
        err instanceof DiceParseError ? err.message : 'Fórmula de ataque inválida.';
      window.alert(`${atk.name}: ${msg}`);
    }
  }

  function handleRollRitual(ritualTitle: string, version: RitualVersion) {
    try {
      const damageRoll = rollDiceExpression(version.formula);
      pushRoll({
        id: `roll-${Date.now()}`,
        kind: 'ritual',
        title: ritualTitle,
        subtitle: `${version.label} • ${version.formula}`,
        damageTotal: damageRoll.total,
        damageRoll,
        timestamp: Date.now(),
      });
    } catch (err) {
      const msg =
        err instanceof DiceParseError ? err.message : 'Fórmula do ritual inválida.';
      window.alert(`${ritualTitle}: ${msg}`);
    }
  }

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

  const authBar = (
    <AuthBar
      user={user}
      authLoading={authLoading}
      authError={authError}
      isSupabaseConfigured={isSupabaseConfigured}
      syncStatus={syncStatus}
      syncError={syncError}
      localImportCount={localImportCount}
      onSignIn={signInWithGoogle}
      onSignOut={signOut}
      onImportLocal={importLocalCharacters}
      onDismissImport={dismissLocalImport}
      onRetrySync={retrySync}
      onClearAuthError={clearAuthError}
    />
  );

  if (authLoading || syncStatus === 'loading') {
    return (
      <>
        {authBar}
        <div className="flex min-h-[calc(100vh-37px)] items-center justify-center bg-[#0d0d10] text-sm text-zinc-400">
          Sincronizando suas fichas...
        </div>
      </>
    );
  }

  if (view === 'landing') {
    return (
      <>
        {authBar}
        <LandingPage
          characters={summaries}
          onStartCreate={() => setView('create')}
          onOpenCharacters={() => setView('sheets')}
          onSelectCharacter={handleSelectCharacter}
        />
      </>
    );
  }

  if (view === 'create') {
    return (
      <>
        {authBar}
        <CreateCharacterPage
          onCancel={() => setView('sheets')}
          onCreate={handleCreateCharacter}
        />
      </>
    );
  }

  if (view === 'sheets' || !activeRecord) {
    return (
      <>
        {authBar}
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
        onRollAttack={handleRollAttack}
        onRollFree={handleRollFree}
      />
    ),
    rituais: (
      <RituaisTab
        char={char}
        editMode={editMode}
        onUpdateSheet={updateActiveSheet}
        onOpenNew={() => setModalOpen('ritual')}
        onRollRitual={handleRollRitual}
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
      {authBar}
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
      <RollPopup
        current={rollCurrent}
        history={rollHistory}
        onSelectHistory={setRollCurrent}
        onClose={() => setRollCurrent(null)}
      />
    </>
  );
}

export default App;