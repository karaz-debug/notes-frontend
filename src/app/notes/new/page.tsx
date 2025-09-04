"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewNotePage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const token = localStorage.getItem("accessToken");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/notes`);
      } else {
        setError(data.error || "Failed to create note");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-transparent">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center">
        <h2 className="text-3xl font-extrabold text-indigo-700 mb-2 tracking-tight drop-shadow text-center">Create New Note</h2>
        <p className="mb-6 text-gray-500 text-md font-medium text-center max-w-md">Add a title and your note content below. All notes are private by default.</p>
        <form onSubmit={handleCreate} className="space-y-6 w-full">
          <input
            type="text"
            placeholder="Note Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full border border-indigo-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-indigo-50 placeholder-indigo-400 text-indigo-900"
            required
          />
          <textarea
            placeholder="Note Content..."
            value={content}
            onChange={e => setContent(e.target.value)}
            className="w-full border border-indigo-200 rounded-xl px-4 py-3 text-lg min-h-[120px] focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-indigo-50 placeholder-indigo-400 text-indigo-900"
            required
          />
          {error && <div className="text-red-500 text-sm text-center">{error}</div>}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 text-white py-3 rounded-xl font-bold shadow-lg hover:from-indigo-600 hover:to-blue-600 transition text-lg"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Note"}
          </button>
        </form>
      </div>
    </div>
  );
}
