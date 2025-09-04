"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Note {
  id: string;
  title: string;
  content: string;
  isPublic: boolean;
  publicSlug?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  owner?: { id: string; email: string };
}

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notes`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
    })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (ok) setNotes(data);
        else setError(data.error || "Failed to load notes");
      })
      .catch(() => setError("Network error"))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    window.location.href = "/login";
  }

  return (
  <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center">
        <h1 className="text-4xl font-extrabold text-indigo-700 mb-2 tracking-tight drop-shadow">Notes App</h1>
        <p className="mb-8 text-gray-500 text-lg font-medium">Create, edit, and share your notes securely.</p>
        <div className="w-full bg-gradient-to-r from-indigo-100 to-blue-100 rounded-2xl shadow p-8 mb-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-indigo-700">Your Notes</h2>
            <button
              onClick={handleLogout}
              className="text-base text-gray-500 hover:text-red-500 transition-colors font-semibold px-4 py-2 rounded-lg border border-gray-200 bg-gray-50 shadow-sm"
            >
              Logout
            </button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <span className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></span>
              <span className="ml-4 text-indigo-600 font-medium">Loading...</span>
            </div>
          ) : error ? (
            <div className="text-red-500 text-lg font-semibold text-center py-4">{error}</div>
          ) : (
            <>
              <Link
                href="/notes/new"
                className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:from-indigo-600 hover:to-blue-600 transition mb-6 block text-center"
              >
                + New Note
              </Link>
              {notes.length === 0 ? (
                <div className="text-gray-400 text-center py-8 text-lg">No notes yet. Start by creating one!</div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {notes.map((note: Note) => (
                    <li key={note.id} className="py-5 flex justify-between items-center group hover:bg-indigo-50 transition rounded-lg px-2">
                      <Link
                        href={`/notes/${note.id}`}
                        className="text-xl font-semibold text-indigo-700 group-hover:underline"
                      >
                        {note.title || "Untitled"}
                      </Link>
                      <div className="flex items-center gap-2">
                        {note.isPublic && note.publicSlug && (
                          <Link
                            href={`/public/${note.publicSlug}`}
                            className="text-xs text-green-600 font-bold px-2 py-1 rounded bg-green-50 border border-green-200 hover:bg-green-100 transition"
                          >
                            Shared
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
