"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function NoteDetailPage() {
  function handleClose() {
    router.push("/notes");
  }
  const { id } = useParams();
  const router = useRouter();
  const [note, setNote] = useState<Note | null>(null); // 'note' is used, so no change needed here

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
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notes/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (ok) {
          setNote(data);
          setTitle(data.title);
          setContent(data.content);
          setVersion(data.version);
          setIsPublic(data.isPublic);
          setShareUrl(data.isPublic && data.publicSlug ? `${window.location.origin}/public/${data.publicSlug}` : null);
        } else {
          setError(data.error || "Failed to load note");
        }
      })
      .catch(() => setError("Network error"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const token = localStorage.getItem("accessToken");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content, version }),
      });
      const data = await res.json();
      if (res.ok) {
        setNote(data);
        setVersion(data.version);
        setError("");
        router.push("/notes");
      } else if (res.status === 409) {
        setError("Version conflict! Please reload and try again.");
      } else {
        setError(data.error || "Failed to update note");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    const token = localStorage.getItem("accessToken");
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notes/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        router.push("/notes");
      } else {
        setError("Failed to delete note");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleShare() {
    const token = localStorage.getItem("accessToken");
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/notes/${id}/share`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isPublic: !isPublic }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsPublic(!isPublic);
        setShareUrl(data.shareUrl);
        setError("");
      } else if (res.status === 403) {
        setError("You are not allowed to share or unshare this note.");
      } else if (res.status === 404) {
        setError("Note not found or you do not have access.");
      } else {
        setError(data.error || "Failed to update sharing");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-transparent">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center relative">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-indigo-600 text-2xl font-bold px-2 py-1 rounded-full focus:outline-none"
          title="Close"
        >
          ×
        </button>
        {loading ? (
          <div className="text-indigo-600 font-bold text-lg">Loading...</div>
        ) : error ? (
          <div className="text-red-500 text-lg font-semibold text-center py-4">{error}</div>
        ) : (
          <>
            <h2 className="text-3xl font-extrabold text-indigo-700 mb-2 tracking-tight drop-shadow text-center">Edit Note</h2>
            <form onSubmit={handleUpdate} className="space-y-6 w-full mt-4">
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full border border-indigo-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-indigo-50 placeholder-indigo-400 text-indigo-900"
                placeholder="Title"
                required
              />
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full border border-indigo-200 rounded-xl px-4 py-3 text-lg min-h-[120px] focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-indigo-50 placeholder-indigo-400 text-indigo-900"
                placeholder="Content"
                required
              />
              <div className="flex gap-4 w-full">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-indigo-500 to-blue-500 text-white py-3 rounded-xl font-bold shadow-lg hover:from-indigo-600 hover:to-blue-600 transition text-lg"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-red-600 transition text-lg"
                  disabled={loading}
                >
                  Delete
                </button>
              </div>
            </form>
            <div className="mt-8 flex items-center gap-4 w-full justify-center">
              <button
                onClick={handleShare}
                className={`py-2 px-6 rounded-xl font-bold shadow ${isPublic ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700"} transition`}
                disabled={loading}
              >
                {isPublic ? "Unshare" : "Share"}
              </button>
              {shareUrl && (
                <span className="text-sm text-green-700">Shared: <a href={shareUrl} target="_blank" rel="noopener noreferrer" className="underline">{shareUrl}</a></span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
