import type { FormEvent } from 'react';

type NoteComposerProps = {
  title: string;
  body: string;
  editing: boolean;
  saving: boolean;
  onTitleChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
};

export function NoteComposer({
  title,
  body,
  editing,
  saving,
  onTitleChange,
  onBodyChange,
  onSubmit,
  onCancel,
}: NoteComposerProps) {
  return (
    <form className="composer" onSubmit={onSubmit}>
      <p className="composer-kicker">{editing ? 'Revise this page' : 'New page'}</p>
      <div className="field">
        <label htmlFor="note-title">Title</label>
        <input
          id="note-title"
          name="title"
          value={title}
          maxLength={120}
          placeholder="A short title"
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="note-body">Body</label>
        <textarea
          id="note-body"
          name="body"
          value={body}
          maxLength={4000}
          rows={8}
          placeholder="Write what you want to keep."
          onChange={(event) => onBodyChange(event.target.value)}
        />
      </div>
      <div className="note-actions">
        <button className="button button-inline" type="submit" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add note'}
        </button>
        {editing ? (
          <button className="button button-inline button-quiet" type="button" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
