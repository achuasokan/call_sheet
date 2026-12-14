"use client";

import { memo, useState, type FormEvent } from "react";
import { EmptyState } from "@/components/EmptyState";
import { RowActions } from "@/components/RowActions";
import { formatDisplayTime } from "@/lib/utils";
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

function CastManagerComponent({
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
        <div className="border border-rule-strong bg-paper-elevated">
          <div className="overflow-x-auto">
            <table
              aria-label="Cast call list"
              className="w-full border-collapse text-left"
            >
              <thead>
                <tr className="border-b border-rule-strong bg-paper-muted/50 font-mono text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase">
                  <th
                    scope="col"
                    className="py-2.5 pr-2 pl-3 whitespace-nowrap sm:pr-3 sm:pl-4"
                  >
                    Call
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-2.5 whitespace-nowrap sm:px-3"
                  >
                    Name
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-2.5 whitespace-nowrap sm:px-3"
                  >
                    Character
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
                {cast.map((member) => {
                  if (editingCastId === member.id) {
                    return (
                      <tr key={member.id}>
                        <td colSpan={4} className="p-4">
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
                            onSubmit={(values) =>
                              handleEditSubmit(member.id, values)
                            }
                            onCancel={() => setEditingCastId(null)}
                          />
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={member.id} className="align-middle">
                      <td className="py-2.5 pr-2 pl-3 font-mono whitespace-nowrap text-ink-secondary sm:py-3 sm:pr-3 sm:pl-4">
                        {formatDisplayTime(member.callTime)}
                      </td>
                      <td className="px-2 py-2.5 text-sm font-medium [overflow-wrap:anywhere] text-ink sm:px-3 sm:py-3">
                        {member.name}
                      </td>
                      <td className="px-2 py-2.5 text-sm [overflow-wrap:anywhere] text-ink-secondary sm:px-3 sm:py-3">
                        {member.character}
                      </td>
                      <td className="py-2 pr-2 pl-1 text-right whitespace-nowrap sm:py-2.5 sm:pr-3 sm:pl-2">
                        <RowActions
                          itemLabel={member.name}
                          onEdit={() => handleStartEdit(member.id)}
                          onDelete={() => onDeleteCastMember(member.id)}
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
            className="inline-flex w-full items-center justify-center gap-2 border border-ink bg-ink px-4 py-2.5 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto sm:py-2"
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

export const CastManager = memo(CastManagerComponent);
