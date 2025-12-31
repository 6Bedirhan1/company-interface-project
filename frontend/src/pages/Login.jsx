import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!form.email || !form.password) {
        setError("E-posta ve şifre zorunludur");
        setLoading(false);
        return;
      }

      const result = await login(form);

      if (result.token && result.user) {
        authLogin(result.user, result.token);

        // Rol bazlı yönlendirme
        navigate("/");
      } else {
        setError(result.message || "Giriş başarısız");
      }
    } catch (error) {
      setError(error.message || "Giriş yapılırken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo / başlık */}
        <div className="mb-8 text-center space-y-2">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Şirket Yönetim Sistemi
          </h1>
          <p className="text-base sm:text-lg text-slate-300">
            Randevu, görev ve çalışanlarınızı tek bir yerden yönetin.
          </p>
        </div>

        {/* Login kartı */}
        <div className="bg-slate-900/90 border border-slate-800 shadow-2xl rounded-2xl px-7 py-8 sm:px-9 sm:py-9">
          <div className="mb-6 text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Giriş Yap
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Hesabınızla panele erişmek için bilgilerinizi girin.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-900/40 border border-red-500/60 text-red-100 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-base font-medium text-slate-200 mb-2"
                >
                  E-posta adresi
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="block w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-50 shadow-sm placeholder-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60 focus:outline-none text-base"
                  placeholder="ornek@firma.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-base font-medium text-slate-200"
                  >
                    Şifre
                  </label>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    className="block w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 pr-11 text-slate-50 shadow-sm placeholder-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60 focus:outline-none text-base"
                    placeholder="Şifreniz"
                    value={form.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200 focus:outline-none"
                    aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  >
                    {showPassword ? (
                      // Göz kapalı ikonu
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 3l18 18" />
                        <path d="M10.584 10.587A3 3 0 0 0 13.414 13.41M9.88 4.24A9.86 9.86 0 0 1 12 4c5 0 9 3 11 8-0.545 1.454-1.32 2.74-2.29 3.82M6.18 6.18C4.27 7.33 2.78 8.94 2 12c1.27 3.81 4.02 6.17 7.28 7.07" />
                      </svg>
                    ) : (
                      // Göz açık ikonu
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent text-base sm:text-lg font-semibold rounded-2xl text-white bg-sky-600 hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-sky-500/25"
              >
                {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
              </button>
            </div>

            <div className="text-center text-sm sm:text-base text-slate-300 pt-2">
              <span>Hesabınız yok mu? </span>
              <Link
                to="/register"
                className="font-semibold text-sky-400 hover:text-sky-300"
              >
                Kayıt Ol
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
