import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/books")
      .then(setBooks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-700">Katalog Perpustakaan</p>
          <h1 className="mt-1 text-3xl font-bold">Daftar Buku</h1>
        </div>
        {token && (
          <Link to="/books/new" className="rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-medium text-white">
            Tambah Buku
          </Link>
        )}
      </div>
      {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading ? (
        <p className="text-slate-500">Memuat buku...</p>
      ) : books.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500">Belum ada buku.</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <article key={book.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="h-44 bg-slate-100">
                {book.cover_url ? (
                  <img src={book.cover_url} alt={book.judul} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">Tanpa sampul</div>
                )}
              </div>
              <div className="p-5">
                <span className={`text-xs font-medium ${book.stok > 0 ? "text-emerald-700" : "text-red-700"}`}>
                  Stok: {book.stok}
                </span>
                <h2 className="mt-2 text-xl font-bold">
                  <Link to={`/books/${book.id}`} className="hover:text-primary-700">{book.judul}</Link>
                </h2>
                <p className="mt-1 text-sm text-slate-600">{book.penulis}</p>
                <p className="mt-3 text-sm text-slate-500">{book.penerbit} • {book.tahun_terbit}</p>
                <Link to={`/books/${book.id}`} className="mt-4 inline-block text-sm font-medium text-primary-700">
                  Lihat Detail →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
