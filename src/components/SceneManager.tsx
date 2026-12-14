"use client";

import { memo, useState, type FormEvent } from "react";
import { EmptyState } from "@/components/EmptyState";
import { RowActions } from "@/components/RowActions";
import { formatDisplayTime } from "@/lib/utils";
import type { Scene, SceneInput, SceneUpdate } from "@/types/call-sheet";

interface SceneManagerProps {
  scenes: Scene[];
  onAddScene: (input: SceneInput) => void;
  onEditScene: (id: string, updates: SceneUpdate) => void;
  onDeleteScene: (id: string) => void;
}

interface SceneFormProps {
  idPrefix: string;
  formTitle: string;
  initialValues?: SceneInput;
  submitLabel: string;
  onSubmit: (values: SceneInput) => void;
  onCancel: () => void;
}

function SceneForm({
  idPrefix,
  formTitle,
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: SceneFormProps) {
  const [sceneNumber, setSceneNumber] = useState(
    initialValues?.sceneNumber ?? "",
  );
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  );
  const [time, setTime] = useState(initialValues?.time ?? "");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedNumber = sceneNumber.trim();
    const trimmedDescription = description.trim();
    const trimmedTime = time.trim();

    if (!trimmedNumber || !trimmedDescription || !trimmedTime) {
      setError(
        "Please complete the scene number, description, and scheduled time.",
      );
      return;
    }

    setError("");
    onSubmit({
      sceneNumber: trimmedNumber,
      description: trimmedDescription,
      time: trimmedTime,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={formTitle}
      className="border border-rule-strong bg-paper-elevated p-5"
    >
      <div className="mb-4 flex items-center justify-between border-b border-rule pb-3">
        <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink uppercase">
          {formTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-number`}
            className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
          >
            Scene Number
          </label>
          <input
            id={`${idPrefix}-number`}
            name="sceneNumber"
            type="text"
            required
            value={sceneNumber}
            onChange={(e) => {
              setSceneNumber(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. 12A"
            className="w-full border border-rule-strong bg-paper px-3 py-2 font-mono text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-time`}
            className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
          >
            Scheduled Time
          </label>
          <input
            id={`${idPrefix}-time`}
            name="time"
            type="time"
            required
            value={time}
            onChange={(e) => {
              setTime(e.target.value);
              if (error) setError("");
            }}
            className="w-full border border-rule-strong bg-paper px-3 py-2 font-mono text-sm text-ink transition-colors focus:border-ink focus:outline-none"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-description`}
            className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
          >
            Description
          </label>
          <textarea
            id={`${idPrefix}-description`}
            name="description"
            rows={2}
            required
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. INT. DINER — NIGHT · Maya confronts Detective Vance"
            className="w-full resize-y border border-rule-strong bg-paper px-3 py-2 text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-xs font-medium text-ink">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex items-center border border-ink bg-ink px-4 py-2 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center border border-rule-strong bg-transparent px-4 py-2 text-xs font-medium tracking-wide text-ink-secondary transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function SceneManagerComponent({
  scenes,
  onAddScene,
  onEditScene,
  onDeleteScene,
}: SceneManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);

  function handleStartAdd() {
    setEditingSceneId(null);
    setIsAdding(true);
  }

  function handleAddSubmit(values: SceneInput) {
    onAddScene(values);
    setIsAdding(false);
  }

  function handleStartEdit(id: string) {
    setIsAdding(false);
    setEditingSceneId(id);
  }

  function handleEditSubmit(id: string, values: SceneInput) {
    onEditScene(id, values);
    setEditingSceneId(null);
  }

  if (scenes.length === 0 && !isAdding) {
    return (
      <EmptyState
        title="No scenes scheduled yet"
        description="Add scenes to build out the day's stripboard and shooting order."
        actionLabel="Add Scene"
        onAction={handleStartAdd}
      />
    );
  }

  return (
    <div className="space-y-4">
      {scenes.length > 0 ? (
        <div className="border border-rule-strong bg-paper-elevated">
          <div className="overflow-x-auto">
            <table
              aria-label="Scheduled scenes"
              className="w-full border-collapse text-left"
            >
              <thead>
                <tr className="border-b border-rule-strong bg-paper-muted/50 font-mono text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase">
                  <th
                    scope="col"
                    className="py-2.5 pr-2 pl-3 whitespace-nowrap sm:pr-3 sm:pl-4"
                  >
                    Scene
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-2.5 whitespace-nowrap sm:px-3"
                  >
                    Time
                  </th>
                  <th scope="col" className="px-2 py-2.5 sm:px-3">
                    Description
                  </th>
                  <th
                    scope="col"
                    className="w-14 py-2.5 pr-2.5 pl-1 text-right whitespace-nowrap sm:pr-3.5 sm:pl-2"
                  >
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule text-xs">
                {scenes.map((scene) => {
                  if (editingSceneId === scene.id) {
                    return (
                      <tr key={scene.id}>
                        <td colSpan={4} className="p-4">
                          <SceneForm
                            key={scene.id}
                            idPrefix={`edit-scene-${scene.id}`}
                            formTitle={`Edit Scene ${scene.sceneNumber}`}
                            initialValues={{
                              sceneNumber: scene.sceneNumber,
                              description: scene.description,
                              time: scene.time,
                            }}
                            submitLabel="Save Changes"
                            onSubmit={(values) =>
                              handleEditSubmit(scene.id, values)
                            }
                            onCancel={() => setEditingSceneId(null)}
                          />
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={scene.id} className="align-middle">
                      <td className="py-2.5 pr-2 pl-3 font-mono font-semibold whitespace-nowrap text-ink sm:py-3 sm:pr-3 sm:pl-4">
                        SC {scene.sceneNumber}
                      </td>
                      <td className="px-2 py-2.5 font-mono whitespace-nowrap text-ink-secondary sm:px-3 sm:py-3">
                        {formatDisplayTime(scene.time)}
                      </td>
                      <td className="px-2 py-2.5 text-sm leading-snug [overflow-wrap:anywhere] text-ink sm:px-3 sm:py-3">
                        {scene.description}
                      </td>
                      <td className="py-2 pr-2 pl-1 text-right whitespace-nowrap sm:py-2.5 sm:pr-3 sm:pl-2">
                        <RowActions
                          itemLabel={`scene ${scene.sceneNumber}`}
                          onEdit={() => handleStartEdit(scene.id)}
                          onDelete={() => onDeleteScene(scene.id)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {isAdding ? (
        <SceneForm
          idPrefix="add-scene"
          formTitle="New Scene"
          submitLabel="Add Scene"
          onSubmit={handleAddSubmit}
          onCancel={() => setIsAdding(false)}
        />
      ) : (
        <div>
          <button
            type="button"
            onClick={handleStartAdd}
            className="inline-flex w-full items-center justify-center gap-2 border border-ink bg-ink px-4 py-2.5 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto sm:py-2"
          >
            <span aria-hidden="true" className="text-sm leading-none">
              +
            </span>
            <span>Add Scene</span>
          </button>
        </div>
      )}
    </div>
  );
}

export const SceneManager = memo(SceneManagerComponent);
