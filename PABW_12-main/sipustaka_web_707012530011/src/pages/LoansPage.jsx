import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLoans() {
    try {
      setError("");
      setLoading(true);
      setLoans(await apiRequest("/loans"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans();
  }, []);

  async function returnLoan(loan) {
    try {
      await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "Dikembalikan",
          tanggal_kembali: new Date().toISOString().slice(0, 10),
        }),
      });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteLoan(loan) {
    if (!window.confirm("Hapus peminjaman ini?")) return;
    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary-700">Aktivitas Saya</p>
        <h1 className="mt-1 text-3xl font-bold">Peminjaman Saya</h1>
      </div>
      {error && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading ? (
        <p className="text-slate-500">Memuat peminjaman...</p>
      ) : loans.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-slate-500">Belum ada peminjaman.</p>
          <Link to="/" className="mt-4 inline-block font-medium text-primary-700">Cari Buku</Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Tanggal Pinjam</th>
                <th className="px-4 py-3">Tanggal Kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium">
                    {loan.book ? (
                      <Link to={`/books/${loan.book.id}`} className="text-primary-700">{loan.book.judul}</Link>
                    ) : `Buku #${loan.book_id}`}
                  </td>
                  <td className="px-4 py-3">{loan.tanggal_pinjam}</td>
                  <td className="px-4 py-3">{loan.tanggal_kembali || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${loan.status === "Dikembalikan" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {loan.status !== "Dikembalikan" && (
                        <button onClick={() => returnLoan(loan)} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-emerald-700">
                          Kembalikan
                        </button>
                      )}
                      <button onClick={() => deleteLoan(loan)} className="rounded-lg border border-red-300 px-3 py-1.5 text-red-700">
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
