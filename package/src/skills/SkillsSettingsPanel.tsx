import React, { memo, useCallback, useMemo, useState } from 'react';
import { EmptyState } from '@mantine/core';
import { IconSparkles } from '@tabler/icons-react';
import { ConfirmDialog } from '../primitives/ConfirmDialog/ConfirmDialog';
import { MasterDetail, type MasterDetailLabels } from '../primitives/MasterDetail/MasterDetail';
import { SkillCatalog, type SkillCatalogLabels, type SkillCatalogProps } from './SkillCatalog';
import { SkillDetail, type SkillDetailLabels } from './SkillDetail';
import { DEFAULT_SKILL_EDITOR_LABELS, SkillEditor, type SkillEditorLabels } from './SkillEditor';
import { getDuplicateSkillName, skillToDraft } from './skill-utils';
import type { Skill, SkillDraft } from './types';
import classes from './Skills.module.css';

export interface SkillsSettingsPanelProps {
  /** Skills to manage */
  skills: Skill[];
  /** Shows skeletons in the catalog */
  loading?: boolean;
  /** Error message shown instead of the catalog */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert */
  onRetry?: () => void;
  /** Tool names offered in the editor */
  availableTools?: string[];
  /** Enables or disables a skill */
  onToggle?: (skill: Skill, enabled: boolean) => Promise<void> | void;
  /** Creates a skill from a draft, New skill and Duplicate are available only when set; return the created skill to select it */
  onCreate?: (draft: SkillDraft) => Promise<Skill | void> | Skill | void;
  /** Saves edits of a skill, Edit is available only when set */
  onUpdate?: (skill: Skill, draft: SkillDraft) => Promise<void> | void;
  /** Removes a skill after confirmation, the dialog stays open with the error when the returned promise rejects */
  onRemove?: (skill: Skill) => void | Promise<void>;
  /** Returns whether a skill can be edited, user and project skills by default */
  isEditable?: (skill: Skill) => boolean;
  /** Selected skill id, uncontrolled when omitted */
  selectedId?: string | null;
  /** Initially selected skill id when uncontrolled */
  defaultSelectedId?: string | null;
  /** Called when the selected skill changes */
  onSelectedIdChange?: (id: string | null) => void;
  /** BCP 47 locale of the dates in the detail, `en` by default */
  locale?: string;
  /** Catalog layout, `list` by default */
  catalogVariant?: 'list' | 'grid';
  /** Component width in px from which catalog and detail sit side by side, `720` by default */
  breakpoint?: number;
  /** Catalog pane width in px when wide, `340` by default */
  listWidth?: number;
  /** Attributes added to every row or card of the catalog, for example `data-cy` handles */
  getRowProps?: SkillCatalogProps['getRowProps'];
  /** Overrides of the default English labels of the panel and its parts */
  labels?: Partial<SkillsSettingsPanelLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element, give the panel a height */
  style?: React.CSSProperties;
}

export interface SkillRemoveLabels {
  title: string;
  message: (skill: Skill) => React.ReactNode;
  confirm: string;
  cancel: string;
  error: string;
}

export const DEFAULT_SKILL_REMOVE_LABELS: SkillRemoveLabels = {
  title: 'Remove skill?',
  message: (skill) => `${skill.name} will be removed. This cannot be undone.`,
  confirm: 'Remove',
  cancel: 'Cancel',
  error: 'Could not remove the skill',
};

export interface SkillsSettingsPanelLabels {
  /** Back button on narrow widths, `Skills` by default */
  back: string;
  /** Detail placeholder title when wide and nothing is selected, `Select a skill` by default */
  emptyTitle: string;
  /** Detail placeholder description, `Its instructions and allowed tools appear here` by default */
  emptyDescription: string;
  /** Labels of the two panes: the empty detail on wide widths and the back button; wins over `back`, `emptyTitle` and `emptyDescription` */
  masterDetail: Partial<MasterDetailLabels>;
  /** Labels of the catalog */
  catalog: Partial<SkillCatalogLabels>;
  /** Labels of the detail view */
  detail: Partial<SkillDetailLabels>;
  /** Labels of the editor */
  editor: Partial<SkillEditorLabels>;
  /** Labels of the remove confirmation */
  remove: Partial<SkillRemoveLabels>;
}

export const DEFAULT_SKILLS_SETTINGS_PANEL_LABELS: SkillsSettingsPanelLabels = {
  back: 'Skills',
  emptyTitle: 'Select a skill',
  emptyDescription: 'Its instructions and allowed tools appear here',
  masterDetail: {},
  catalog: {},
  detail: {},
  editor: {},
  remove: {},
};

type PanelMode =
  | { kind: 'view' }
  | { kind: 'edit'; id: string }
  | { kind: 'create'; draft?: Partial<SkillDraft>; key: number };

const defaultIsEditable = (skill: Skill) => skill.source === 'user' || skill.source === 'project';

export const SkillsSettingsPanel = memo(function SkillsSettingsPanel({
  skills,
  loading,
  error,
  onRetry,
  availableTools,
  onToggle,
  onCreate,
  onUpdate,
  onRemove,
  isEditable = defaultIsEditable,
  selectedId: selectedIdProp,
  defaultSelectedId = null,
  onSelectedIdChange,
  locale,
  catalogVariant = 'list',
  breakpoint,
  listWidth = 340,
  getRowProps,
  labels: labelsProp,
  className,
  style,
}: SkillsSettingsPanelProps) {
  const [selectedIdState, setSelectedIdState] = useState<string | null>(defaultSelectedId);
  const [mode, setMode] = useState<PanelMode>({ kind: 'view' });
  const [editorDirty, setEditorDirty] = useState(false);
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
  const [removeTarget, setRemoveTarget] = useState<Skill | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  const labels = { ...DEFAULT_SKILLS_SETTINGS_PANEL_LABELS, ...labelsProp };
  const discardText = { ...DEFAULT_SKILL_EDITOR_LABELS, ...labels.editor };
  const removeText = { ...DEFAULT_SKILL_REMOVE_LABELS, ...labels.remove };

  const selectedId = selectedIdProp !== undefined ? selectedIdProp : selectedIdState;
  const selected = skills.find((skill) => skill.id === selectedId) ?? null;
  const existingNames = useMemo(() => skills.map((skill) => skill.name), [skills]);

  const select = (id: string | null) => {
    setSelectedIdState(id);
    onSelectedIdChange?.(id);
  };

  const leaveEditor = (action: () => void) => {
    if (mode.kind !== 'view' && editorDirty) {
      setPendingLeave(() => action);
      return;
    }
    action();
  };

  const closeEditor = () => {
    setEditorDirty(false);
    setMode({ kind: 'view' });
  };

  const handleDirtyChange = useCallback((dirty: boolean) => setEditorDirty(dirty), []);

  const startCreate = (draft?: Partial<SkillDraft>) =>
    leaveEditor(() => {
      setEditorDirty(false);
      setMode({ kind: 'create', draft, key: Date.now() });
    });

  const edit = onUpdate
    ? (skill: Skill) =>
        leaveEditor(() => {
          setEditorDirty(false);
          select(skill.id);
          setMode({ kind: 'edit', id: skill.id });
        })
    : undefined;

  const editingSkill =
    mode.kind === 'edit' ? skills.find((skill) => skill.id === mode.id) : undefined;

  let detail: React.ReactNode = null;
  if (mode.kind === 'create' && onCreate) {
    detail = (
      <SkillEditor
        key={`create-${mode.key}`}
        initialDraft={mode.draft}
        availableTools={availableTools}
        existingNames={existingNames}
        labels={labels.editor}
        onCancel={closeEditor}
        onDirtyChange={handleDirtyChange}
        onSave={async (draft) => {
          const created = await onCreate(draft);
          closeEditor();
          if (created) {
            select(created.id);
          }
        }}
      />
    );
  } else if (editingSkill && onUpdate) {
    detail = (
      <SkillEditor
        key={`edit-${editingSkill.id}`}
        skill={editingSkill}
        availableTools={availableTools}
        existingNames={existingNames}
        labels={labels.editor}
        onCancel={closeEditor}
        onDirtyChange={handleDirtyChange}
        onSave={async (draft) => {
          await onUpdate(editingSkill, draft);
          closeEditor();
        }}
      />
    );
  } else if (selected) {
    detail = (
      <SkillDetail
        key={selected.id}
        skill={selected}
        onToggle={onToggle}
        onEdit={edit && isEditable(selected) ? edit : undefined}
        locale={locale}
        labels={labels.detail}
      />
    );
  }

  return (
    <>
      <MasterDetail
        className={className}
        style={style}
        breakpoint={breakpoint}
        listWidth={listWidth}
        detail={detail}
        labels={{ back: labels.back, ...labels.masterDetail }}
        emptyDetail={
          <EmptyState
            h="100%"
            p="xl"
            icon={<IconSparkles />}
            title={labels.masterDetail.emptyTitle ?? labels.emptyTitle}
            description={labels.masterDetail.emptyDescription ?? labels.emptyDescription}
          />
        }
        onBack={() =>
          leaveEditor(() => {
            closeEditor();
            select(null);
          })
        }
        list={
          <SkillCatalog
            skills={skills}
            loading={loading}
            error={error}
            onRetry={onRetry}
            variant={catalogVariant}
            selectedId={selectedId}
            getRowProps={getRowProps}
            labels={labels.catalog}
            className={classes.panelCatalog}
            isEditable={isEditable}
            onSelect={(skill) => {
              if (mode.kind === 'edit' && mode.id === skill.id) {
                return;
              }
              leaveEditor(() => {
                closeEditor();
                select(skill.id);
              });
            }}
            onToggle={onToggle}
            onEdit={edit}
            onDuplicate={
              onCreate
                ? (skill) =>
                    startCreate({
                      ...skillToDraft(skill),
                      name: getDuplicateSkillName(skill.name, existingNames),
                    })
                : undefined
            }
            onRemove={
              onRemove
                ? (skill) => {
                    setRemoveTarget(skill);
                    setRemoveOpen(true);
                  }
                : undefined
            }
            onCreate={onCreate ? () => startCreate() : undefined}
          />
        }
      />
      <ConfirmDialog
        opened={pendingLeave !== null}
        title={discardText.discardTitle}
        message={discardText.discardMessage}
        labels={{ confirm: discardText.discard, cancel: discardText.keepEditing }}
        danger
        onConfirm={() => pendingLeave?.()}
        onClose={() => setPendingLeave(null)}
      />
      {onRemove && (
        <ConfirmDialog
          opened={removeOpen}
          title={removeText.title}
          message={removeTarget ? removeText.message(removeTarget) : null}
          labels={{
            confirm: removeText.confirm,
            cancel: removeText.cancel,
            error: removeText.error,
          }}
          danger
          onConfirm={async () => {
            if (!removeTarget) {
              return;
            }
            await onRemove(removeTarget);
            if (removeTarget.id === selectedId) {
              closeEditor();
              select(null);
            }
          }}
          onClose={() => setRemoveOpen(false)}
        />
      )}
    </>
  );
});

SkillsSettingsPanel.displayName = 'SkillsSettingsPanel';
