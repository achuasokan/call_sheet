"use client";

import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/EmptyState";
import type {
  CastMember,
  CastMemberInput,
  CastMemberUpdate,
} from "@/types/call-sheet";

interface CastManagerProps {
  cast: CastMember[];
  onAddCastMember: (input: CastMemberInput) => void;
  onEditCastMember: (id: string, updates: CastMemberUpdate) => void;
  onDeleteCastMember: (id: string) => void;
}

interface CastFormProps {
  idPrefix: string;
  formTitle: string;
  initialValues?: CastMemberInput;
  submitLabel: string;
  onSubmit: (values: CastMemberInput) => void;
  onCancel: () => void;
}

function CastForm({
  idPrefix,
  formTitle,
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: CastFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [character, setCharacter] = useState(initialValues?.character ?? "");
  const [callTime, setCallTime] = useState(initialValues?.callTime ?? "");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedCharacter = character.trim();
    const trimmedCallTime = callTime.trim();

    if (!trimmedName || !trimmedCharacter || !trimmedCallTime) {
      setError(
        "Please complete the cast member's name, character, and call time.",
      );
      return;
    }

    setError("");
    onSubmit({
      name: trimmedName,
      character: trimmedCharacter,
      callTime: trimmedCallTime,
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
            htmlFor={`${idPrefix}-name`}
            className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
          >
            Name
          </label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Elena Rostova"
            className="w-full border border-rule-strong bg-paper px-3 py-2 text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-call-time`}
            className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
          >
            Call Time
          </label>
          <input
            id={`${idPrefix}-call-time`}
            name="callTime"
            type="time"
            required
            value={callTime}
            onChange={(e) => {
              setCallTime(e.target.value);
              if (error) setError("");
            }}
            className="w-full border border-rule-strong bg-paper px-3 py-2 font-mono text-sm text-ink transition-colors focus:border-ink focus:outline-none"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-character`}
            className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
          >
            Character
          </label>
          <input
            id={`${idPrefix}-character`}
            name="character"
            type="text"
            required
            value={character}
            onChange={(e) => {
              setCharacter(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Maya Vance"
            className="w-full border border-rule-strong bg-paper px-3 py-2 text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-none"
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

export function CastManager({
  cast,
  onAddCastMember,
  onEditCastMember,
  onDeleteCastMember,
}: CastManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingCastId, setEditingCastId] = useState<string | null>(null);

  function handleStartAdd() {
    setEditingCastId(null);
    setIsAdding(true);
  }

  function handleAddSubmit(values: CastMemberInput) {
    onAddCastMember(values);
    setIsAdding(false);
  }

  function handleStartEdit(id: string) {
    setIsAdding(false);
    setEditingCastId(id);
  }

  function handleEditSubmit(id: string, values: CastMemberInput) {
    onEditCastMember(id, values);
    setEditingCastId(null);
  }

  if (cast.length === 0 && !isAdding) {
    return (
      <EmptyState
        title="No cast members added yet"
        description="Add cast members to assign pickup, hair/makeup, and on-set call times."
        actionLabel="Add Cast Member"
        onAction={handleStartAdd}
      />
    );
  }

  return (
    <div className="space-y-4">
      {cast.length > 0 ? (
        <ul
          aria-label="Cast call list"
          className="divide-y divide-rule border border-rule-strong bg-paper-elevated"
        >
          {cast.map((member) => {
            if (editingCastId === member.id) {
              return (
                <li key={member.id} className="p-4">
                  <CastForm
                    key={member.id}
                    idPrefix={`edit-cast-${member.id}`}
                    formTitle={`Edit ${member.name}`}
                    initialValues={{
                      name: member.name,
                      character: member.character,
                      callTime: member.callTime,
                    }}
                    submitLabel="Save Changes"
                    onSubmit={(values) => handleEditSubmit(member.id, values)}
                    onCancel={() => setEditingCastId(null)}
                  />
                </li>
              );
            }

            return (
              <li
                key={member.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="border border-rule-strong bg-paper px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase">
                      CALL {member.callTime}
                    </span>
                    <span className="text-sm font-medium text-ink">
                      {member.name}
                    </span>
                  </div>
                  <p className="text-xs tracking-wide text-ink-secondary">
                    Role: <span className="text-ink">{member.character}</span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4 pt-1 sm:pt-0">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(member.id)}
                    aria-label={`Edit ${member.name}`}
                    className="font-mono text-[11px] font-medium tracking-[0.1em] text-ink-secondary uppercase underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Edit
                  </button>
                  <span aria-hidden="true" className="h-3 w-px bg-rule-strong" />
                  <button
                    type="button"
                    onClick={() => onDeleteCastMember(member.id)}
                    aria-label={`Delete ${member.name}`}
                    className="font-mono text-[11px] font-medium tracking-[0.1em] text-ink-muted uppercase underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {isAdding ? (
        <CastForm
          idPrefix="add-cast"
          formTitle="New Cast Member"
          submitLabel="Add Cast Member"
          onSubmit={handleAddSubmit}
          onCancel={() => setIsAdding(false)}
        />
      ) : (
        <div>
          <button
            type="button"
            onClick={handleStartAdd}
            className="inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span aria-hidden="true" className="text-sm leading-none">
              +
            </span>
            <span>Add Cast Member</span>
          </button>
        </div>
      )}
    </div>
  );
}
