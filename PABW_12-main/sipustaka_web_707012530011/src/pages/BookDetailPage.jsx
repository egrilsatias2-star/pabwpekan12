import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [borrowing, setBorrowing] = useState(false);

  useEffect(() => {
    apiRequest(`/books/${id}`)
      .then(setBook)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleBorrow() {
    if (!token) {
      navigate("/login", { state: { from: `/books/${id}` } });
      return;
    }
    setError("");
    setBorrowing(true);
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          tanggal_pinjam: new Date().toISOString().slice(0, 10),
          status: "Dipinjam",
        }),
      });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    } finally {
      setBorrowing(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Hapus buku beserta sampulnya?")) return;
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="text-slate-500">Memuat detail buku...</p>;
  if (!book) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <p className="text-red-700">{error || "Buku tidak ditemukan"}</p>
        <Link to="/" className="mt-4 inline-block text-primary-700">← Kembali</Link>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {error && <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <div className="h-80 overflow-hidden rounded-xl bg-slate-100">
          {book.cover_url ? (
            <img src={book.cover_url} alt={book.judul} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">Tanpa sampul</div>
          )}
        </div>
        <div>
          <Link to="/" className="text-sm text-slate-500">← Semua Buku</Link>
          <h1 className="mt-3 text-3xl font-bold">{book.judul}</h1>
          <p className="mt-2 text-lg text-slate-600">{book.penulis}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4 text-sm">
            <div><dt className="text-slate-500">Penerbit</dt><dd className="font-medium">{book.penerbit}</dd></div>
            <div><dt className="text-slate-500">Tahun Terbit</dt><dd className="font-medium">{book.tahun_terbit}</dd></div>
            <div><dt className="text-slate-500">Stok</dt><dd className="font-medium">{book.stok}</dd></div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            {book.stok > 0 && (
              <button onClick={handleBorrow} disabled={borrowing} className="rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">
                {borrowing ? "Memproses..." : "Pinjam Buku"}
              </button>
            )}
            {token && (
              <>
                <Link to={`/books/${id}/edit`} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium">Ubah</Link>
                <button onClick={handleDelete} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white">Hapus</button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
