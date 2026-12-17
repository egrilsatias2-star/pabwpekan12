import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", { state: { message: "Registrasi berhasil. Silakan login." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Buat Akun</h1>
      {error && <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {[
          ["name", "Nama Lengkap", "text"],
          ["email", "Email", "email"],
          ["password", "Password", "password"],
        ].map(([name, label, type]) => (
          <div key={name}>
            <label className="mb-1 block text-sm font-medium" htmlFor={name}>{label}</label>
            <input id={name} name={name} type={type} value={form[name]} onChange={handleChange} minLength={name === "password" ? 8 : undefined} required className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
        ))}
        <button disabled={submitting} className="w-full rounded-lg bg-primary-700 py-2.5 font-medium text-white disabled:opacity-50">
          {submitting ? "Mendaftarkan..." : "Daftar"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm">Sudah punya akun? <Link className="font-medium text-primary-700" to="/login">Login</Link></p>
    </section>
  );
}
