import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2, Lock, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { encryptNote, decryptNote } from '../lib/encryption';
import toast from 'react-hot-toast';

interface Note {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export function SecureNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showContent, setShowContent] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchNotes();
  }, []);

  async function fetchNotes() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('secure_notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const decryptedNotes = await Promise.all(
        (data || []).map(async (note) => ({
          ...note,
          content: await decryptNote(note.content)
        }))
      );

      setNotes(decryptedNotes);
    } catch (error) {
      console.error('Error fetching notes:', error);
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const encryptedContent = await encryptNote(content);
      
      const { data, error } = await supabase
        .from('secure_notes')
        .insert([
          {
            user_id: user.id,
            title: title.trim(),
            content: encryptedContent
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setNotes([{ ...data, content }, ...notes]);
      setTitle('');
      setContent('');
      toast.success('Note saved securely');
    } catch (error) {
      console.error('Error saving note:', error);
      toast.error('Failed to save note');
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(id: string) {
    try {
      const { error } = await supabase
        .from('secure_notes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setNotes(notes.filter(note => note.id !== id));
      toast.success('Note deleted');
    } catch (error) {
      console.error('Error deleting note:', error);
      toast.error('Failed to delete note');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 flex items-center justify-center">
        <div className="animate-pulse text-indigo-600">Loading notes...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="inline-block p-3 rounded-full bg-indigo-100 mb-4">
              <Lock className="w-8 h-8 text-indigo-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Secure Notes</h1>
            <p className="mt-2 text-gray-600">Store your private notes securely</p>
          </div>

          <form onSubmit={handleSubmit} className="mb-8 space-y-4">
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Your secure note content..."
                className="w-full h-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className={`w-full py-2 px-4 border border-transparent rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 flex items-center justify-center gap-2 ${
                saving && 'opacity-50 cursor-not-allowed'
              }`}
            >
              <Plus className="w-5 h-5" />
              {saving ? 'Saving...' : 'Add Note'}
            </button>
          </form>

          <div className="space-y-4">
            {notes.map((note) => (
              <div key={note.id} className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-medium text-gray-900">{note.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowContent({
                        ...showContent,
                        [note.id]: !showContent[note.id]
                      })}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      {showContent[note.id] ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                {showContent[note.id] && (
                  <p className="text-gray-600 whitespace-pre-wrap mt-2">
                    {note.content}
                  </p>
                )}
              </div>
            ))}
            {notes.length === 0 && (
              <p className="text-center text-gray-500">
                No secure notes yet. Add your first note above!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}