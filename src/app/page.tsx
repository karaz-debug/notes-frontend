import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center">
        <Image
          src="/next.svg"
          alt="Notes App Logo"
          width={120}
          height={32}
          priority
          className="mb-6"
        />
        <h1 className="text-4xl font-extrabold text-indigo-700 mb-2 tracking-tight drop-shadow text-center">Welcome to Notes App</h1>
        <p className="mb-8 text-gray-500 text-lg font-medium text-center max-w-md">
          Create, edit, and share your notes securely. Organize your thoughts, collaborate, and access your notes anywhere.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-8">
          <Link
            href="/register"
            className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:from-indigo-600 hover:to-blue-600 transition text-center"
          >
            Get Started
          </Link>
          <Link
            href="/notes"
            className="bg-white border border-indigo-200 text-indigo-700 px-6 py-3 rounded-xl font-bold shadow hover:bg-indigo-50 transition text-center"
          >
            View Notes
          </Link>
        </div>
        <div className="w-full flex flex-col gap-2 items-center mt-4">
          <span className="text-gray-400 text-sm">Powered by Next.js & Vercel</span>
        </div>
      </div>
    </div>
  );
}
