import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

const MAX_COVER_SIZE = 2 * 1024 * 1024;

export default function BookFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [cover, setCover] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/books/${id}`)
      .then((book) => {
        setForm({
          judul: book.judul,
          penulis: book.penulis,
          penerbit: book.penerbit,
          tahun_terbit: book.tahun_terbit,
          stok: book.stok,
        });
        setPreview(book.cover_url || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleCoverChange(event) {
    const selected = event.target.files[0] || null;
    if (!selected) return;
    if (!/\.(jpe?g|png)$/i.test(selected.name)) {
      setError("Format sampul harus JPG atau PNG.");
      event.target.value = "";
      setCover(null);
      return;
    }
    if (!["image/jpeg", "image/png"].includes(selected.type)) {
      setError("Format sampul harus JPG atau PNG.");
      event.target.value = "";
      setCover(null);
      setPreview("");
      return;
    }
    if (selected.size > MAX_COVER_SIZE) {
      setError("Ukuran sampul maksimal 2 MB.");
      event.target.value = "";
      setCover(null);
      setPreview("");
      return;
    }
    setError("");
    setCover(selected);
    setRemoveCover(false);
    setPreview(URL.createObjectURL(selected));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (cover) formData.append("cover", cover);
    if (isEdit) {
      formData.append("_method", "PATCH");
      if (removeCover && !cover) formData.append("remove_cover", "1");
    }
    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-slate-500">Memuat form buku...</p>;

  return (
    <section className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <Link to={isEdit ? `/books/${id}` : "/"} className="text-sm text-slate-500">← Batal & Kembali</Link>
      <h1 className="mt-3 text-2xl font-bold">{isEdit ? "Ubah Buku" : "Tambah Buku"}</h1>
      {error && <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {[
          ["judul", "Judul", "text"],
          ["penulis", "Penulis", "text"],
          ["penerbit", "Penerbit", "text"],
          ["tahun_terbit", "Tahun Terbit", "number"],
          ["stok", "Stok", "number"],
        ].map(([name, label, type]) => (
          <div key={name}>
            <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
            <input id={name} name={name} type={type} value={form[name]} onChange={handleChange} required min={name === "stok" ? 0 : name === "tahun_terbit" ? 1000 : undefined} max={name === "tahun_terbit" ? 2100 : undefined} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
        ))}
        <div>
          <label htmlFor="cover" className="mb-1 block text-sm font-medium">Sampul (JPG/PNG, maks. 2 MB)</label>
          <input id="cover" name="cover" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={handleCoverChange} className="w-full rounded-lg border border-slate-300 p-2" />
          {preview && (
            <div className="mt-3">
              <img src={preview} alt="Pratinjau sampul" className="h-48 w-36 rounded-lg border object-cover" />
            </div>
          )}
          {isEdit && preview && !cover && (
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={removeCover} onChange={(event) => setRemoveCover(event.target.checked)} />
              Hapus sampul saat ini
            </label>
          )}
        </div>
        <button disabled={submitting} className="w-full rounded-lg bg-primary-700 py-3 font-medium text-white disabled:opacity-50">
          {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Buku"}
        </button>
      </form>
    </section>
  );
}
