import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "employee",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");
  const [passwordLevel, setPasswordLevel] = useState(0); // 0-5
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false,
  });

  const evaluatePassword = (password) => {
    const checks = {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };

    const score = Object.values(checks).filter(Boolean).length;
    let label = "";
    if (!password) {
      label = "";
    } else if (score <= 2) {
      label = "Zayıf";
    } else if (score <= 4) {
      label = "Orta";
    } else {
      label = "Güçlü";
    }

    setPasswordChecks(checks);
    setPasswordLevel(score);
    setPasswordStrength(label);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = { ...form, [name]: value };
    setForm(updatedForm);
    setError("");
    setSuccess("");

    if (name === "password") {
      evaluatePassword(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // Validasyon
      if (!form.name || !form.email || !form.password || !form.confirmPassword) {
        setError("Tüm alanlar zorunludur");
        setLoading(false);
        return;
      }

      if (form.password.length < 8) {
        setError("Şifre en az 8 karakter olmalıdır");
        setLoading(false);
        return;
      }

      const strengthScore = Object.values(passwordChecks).filter(Boolean).length;
      if (strengthScore < 3) {
        setError("Şifre çok zayıf. Lütfen daha güçlü bir şifre belirleyin.");
        setLoading(false);
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Şifreler eşleşmiyor");
        setLoading(false);
        return;
      }

      const { confirmPassword, ...registerData } = form;
      const result = await register(registerData);

      if (result.message) {
        // Başarılı kayıt: kullanıcıya bilgiyi göster, login ekranına yönlendir
        setSuccess(result.message || "Kayıt başarılı. Giriş ekranına yönlendiriliyorsunuz...");
        // Formu temizle
        setForm({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
          role: "employee",
        });
        setPasswordStrength("");
        setPasswordLevel(0);
        setPasswordChecks({
          length: false,
          upper: false,
          lower: false,
          number: false,
          special: false,
        });
        // 2 saniye sonra login sayfasına git
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setError(result.message || "Kayıt başarısız");
      }
    } catch (error) {
      setError(error.message || "Kayıt olurken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  // Şifre güç barı için renk ve genişlik
  const getStrengthBarClasses = () => {
    const width = `${(passwordLevel / 5) * 100}%`;
    let color = "bg-red-500";
    if (passwordLevel >= 3 && passwordLevel <= 4) color = "bg-yellow-400";
    if (passwordLevel === 5) color = "bg-emerald-500";
    return { width, color };
  };

  const { width, color } = getStrengthBarClasses();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center space-y-2">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Hesap Oluştur
          </h1>
          <p className="text-base sm:text-lg text-slate-300">
            Şirket yönetim sistemine erişmek için yeni bir kullanıcı oluşturun.
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 shadow-2xl rounded-2xl px-7 py-8 sm:px-10 sm:py-9">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-900/40 border border-red-500/60 text-red-100 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-emerald-900/40 border border-emerald-500/60 text-emerald-100 px-4 py-3 rounded-lg text-sm">
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label
                  htmlFor="name"
                  className="block text-base font-medium text-slate-200 mb-2"
                >
                  Ad Soyad
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="block w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-50 shadow-sm placeholder-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60 focus:outline-none text-base"
                  placeholder="Adınız ve soyadınız"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="email"
                  className="block text-base font-medium text-slate-200 mb-2"
                >
                  E-posta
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
                <label
                  htmlFor="role"
                  className="block text-base font-medium text-slate-200 mb-2"
                >
                  Rol
                </label>
                <select
                  id="role"
                  name="role"
                  className="block w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-50 shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60 focus:outline-none text-base"
                  value={form.role}
                  onChange={handleChange}
                >
                  <option value="employee">Çalışan</option>
                  <option value="guest">Misafir</option>
                  <option value="admin">Yönetici</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-base font-medium text-slate-200 mb-2"
                >
                  Şifre
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    className="block w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 pr-11 text-slate-50 shadow-sm placeholder-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60 focus:outline-none text-base"
                    placeholder="Güçlü bir şifre belirleyin"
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

              <div className="sm:col-span-2 space-y-2">
                {/* Şifre güç seviyesi barı */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Şifre gücü</span>
                  <span className="text-xs font-medium text-slate-200">
                    {passwordStrength}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${color}`}
                    style={{ width }}
                  />
                </div>

                {/* Kurallar listesi */}
                <ul className="mt-2 space-y-1 text-xs sm:text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        passwordChecks.length ? "bg-emerald-400" : "bg-slate-500"
                      }`}
                    ></span>
                    En az 8 karakter
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        passwordChecks.upper ? "bg-emerald-400" : "bg-slate-500"
                      }`}
                    ></span>
                    En az bir büyük harf (A-Z)
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        passwordChecks.lower ? "bg-emerald-400" : "bg-slate-500"
                      }`}
                    ></span>
                    En az bir küçük harf (a-z)
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        passwordChecks.number ? "bg-emerald-400" : "bg-slate-500"
                      }`}
                    ></span>
                    En az bir rakam (0-9)
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        passwordChecks.special ? "bg-emerald-400" : "bg-slate-500"
                      }`}
                    ></span>
                    En az bir özel karakter (!, ?, #, vb.)
                  </li>
                </ul>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="confirmPassword"
                  className="block text-base font-medium text-slate-200 mb-2"
                >
                  Şifre Tekrar
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    className="block w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 pr-11 text-slate-50 shadow-sm placeholder-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60 focus:outline-none text-base"
                    placeholder="Şifrenizi tekrar girin"
                    value={form.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200 focus:outline-none"
                    aria-label={showConfirmPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  >
                    {showConfirmPassword ? (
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
                {loading ? "Kayıt yapılıyor..." : "Kayıt Ol"}
              </button>
            </div>

            <div className="text-center text-sm sm:text-base text-slate-300 pt-2">
              <span>Zaten hesabınız var mı? </span>
              <Link
                to="/login"
                className="font-semibold text-sky-400 hover:text-sky-300"
              >
                Giriş Yap
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;
