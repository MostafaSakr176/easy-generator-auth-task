import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/client';
import { messageFrom } from './message';
import { NoteCard } from './NoteCard';
import { NoteComposer } from './NoteComposer';
import type { Note } from './types';

export function NotesBoard({ token }: { token: string }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api<Note[]>('/notes', { token })
      .then((next) => {
        if (active) setNotes(next);
      })
      .catch((cause: unknown) => {
        if (active) setError(messageFrom(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextBody = body.trim();
    if (!nextTitle || !nextBody) {
      setError('Title and body are required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        const updated = await api<Note>(`/notes/${editingId}`, {
          method: 'PATCH',
          token,
          body: { title: nextTitle, body: nextBody },
        });
        setNotes((current) => current.map((note) => (note.id === updated.id ? updated : note)));
      } else {
        const created = await api<Note>('/notes', {
          method: 'POST',
          token,
          body: { title: nextTitle, body: nextBody },
        });
        setNotes((current) => [created, ...current]);
      }
      clearComposer();
    } catch (cause: unknown) {
      setError(messageFrom(cause));
    } finally {
      setSaving(false);
    }
  }

  function startEdit(note: Note) {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setPendingDelete(null);
    setError(null);
  }

  function clearComposer() {
    setEditingId(null);
    setTitle('');
    setBody('');
  }

  async function confirmDelete(id: string) {
    setError(null);
    try {
      await api<null>(`/notes/${id}`, { method: 'DELETE', token });
      setNotes((current) => current.filter((note) => note.id !== id));
      if (editingId === id) clearComposer();
      setPendingDelete(null);
    } catch (cause: unknown) {
      setError(messageFrom(cause));
    }
  }

  const countLabel = notes.length === 1 ? '1 page' : `${notes.length} pages`;

  return (
    <section className="notebook" aria-labelledby="notes-heading">
      <div className="notebook-head">
        <h2 id="notes-heading">Your notes</h2>
        <p className="hint">{loading ? 'Opening your notebook…' : countLabel}</p>
      </div>
      {error ? (
        <div className="banner" role="alert">
          {error}
        </div>
      ) : null}
      <div className="notebook-layout">
        <NoteComposer
          title={title}
          body={body}
          editing={editingId !== null}
          saving={saving}
          onTitleChange={setTitle}
          onBodyChange={setBody}
          onSubmit={handleSubmit}
          onCancel={clearComposer}
        />
        <div>
          {loading ? <p className="hint">Loading notes…</p> : null}
          {!loading && notes.length === 0 ? (
            <p className="empty-page">The notebook is empty. Write the first page here.</p>
          ) : null}
          <ul className="note-list">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                editing={note.id === editingId}
                confirmingDelete={pendingDelete === note.id}
                onEdit={startEdit}
                onAskDelete={setPendingDelete}
                onConfirmDelete={confirmDelete}
                onKeep={() => setPendingDelete(null)}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
