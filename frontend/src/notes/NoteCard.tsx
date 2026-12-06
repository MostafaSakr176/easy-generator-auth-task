import type { Note } from './types';

type NoteCardProps = {
  note: Note;
  editing: boolean;
  confirmingDelete: boolean;
  onEdit: (note: Note) => void;
  onAskDelete: (id: string) => void;
  onConfirmDelete: (id: string) => void;
  onKeep: () => void;
};

export function NoteCard({
  note,
  editing,
  confirmingDelete,
  onEdit,
  onAskDelete,
  onConfirmDelete,
  onKeep,
}: NoteCardProps) {
  const updated = new Date(note.updatedAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <li className={editing ? 'note-card is-editing' : 'note-card'}>
      <p className="note-stamp">{updated}</p>
      <h3>{note.title}</h3>
      <p className="note-body">{note.body}</p>
      <div className="note-actions">
        <button className="button button-inline button-quiet" type="button" onClick={() => onEdit(note)}>
          Edit
        </button>
        {confirmingDelete ? (
          <>
            <button className="button button-inline button-danger" type="button" onClick={() => onConfirmDelete(note.id)}>
              Delete
            </button>
            <button className="button button-inline button-quiet" type="button" onClick={onKeep}>
              Keep
            </button>
          </>
        ) : (
          <button className="button button-inline button-quiet" type="button" onClick={() => onAskDelete(note.id)}>
            Delete
          </button>
        )}
      </div>
    </li>
  );
}
