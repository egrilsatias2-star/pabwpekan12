import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-primary-700">
          SiPustaka
        </Link>
        <div className="flex items-center gap-2">
          {token ? (
            <>
              {user?.name && (
                <span className="hidden text-sm text-slate-600 sm:inline">
                  Halo, <strong>{user.name}</strong>
                </span>
              )}
              <Link to="/loans" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100">
                Peminjaman
              </Link>
              <Link to="/books/new" className="rounded-lg bg-primary-700 px-3 py-2 text-sm font-medium text-white hover:bg-primary-800">
                Tambah Buku
              </Link>
              <button onClick={handleLogout} className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100">Login</Link>
              <Link to="/register" className="rounded-lg bg-primary-700 px-3 py-2 text-sm font-medium text-white hover:bg-primary-800">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
