import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <h1 className="text-7xl font-bold text-primary-700">404</h1>
      <p className="mt-4 text-xl font-semibold">Halaman Tidak Ditemukan</p>
      <Link to="/" className="mt-6 inline-block rounded-lg bg-primary-700 px-5 py-2.5 text-sm font-medium text-white">
        Kembali ke Beranda
      </Link>
    </section>
  );
}
