"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function PublicNotePage() {
  const { slug } = useParams();
  const [note, setNote] = useState<Note | null>(null);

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/public/notes/${slug}`)
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (ok) setNote(data);
        else setError(data.error || "Note not found or not public");
      })
      .catch(() => setError("Network error"))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="bg-white rounded shadow p-6 max-w-xl mx-auto mt-10">
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        note ? (
          <>
            <h2 className="text-xl font-bold mb-2 text-blue-700">{note.title || "Untitled"}</h2>
            <div className="whitespace-pre-line text-gray-800 mb-4">{note.content}</div>
            <div className="text-xs text-gray-500">Shared by user: {note.owner?.email || "Unknown"}</div>
          </>
        ) : null
      )}
    </div>
  );
}
