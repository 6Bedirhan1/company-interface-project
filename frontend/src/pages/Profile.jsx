import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user } = useAuth();

  const getRoleName = (role) => {
    const roles = {
      admin: "Yönetici",
      employee: "Çalışan",
      guest: "Misafir",
    };
    return roles[role] || role;
  };

  return (
    <div className="space-y-6">
      {/* Üst başlık alanı */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-600 via-indigo-600 to-slate-900 px-6 py-6 sm:px-8 sm:py-7 shadow-lg">
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sky-400 blur-3xl" />
          <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-indigo-500 blur-3xl" />
        </div>

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-sky-100/90 flex items-center justify-center shadow-md">
              <span className="text-2xl sm:text-3xl font-bold text-sky-700">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-sky-100/80 mb-1">
                KULLANICI PROFİLİ
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {user?.name}
              </h1>
              <p className="text-sm text-sky-100/90">{user?.email}</p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2 text-xs text-sky-50/90">
            <span className="inline-flex items-center rounded-full bg-sky-900/40 px-3 py-1 text-[11px] font-medium border border-sky-400/30">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              {getRoleName(user?.role)}
            </span>
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium">
              Kullanıcı ID: <span className="ml-1 font-semibold">{user?.id}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Profil detay kartı */}
      <div className="max-w-3xl">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 p-6 sm:p-7 space-y-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Kişisel Bilgiler
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-gray-400 mb-1.5">
                Ad Soyad
              </label>
              <p className="text-sm sm:text-base text-slate-900 dark:text-white">{user?.name}</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-gray-400 mb-1.5">
                Rol
              </label>
              <p className="text-sm sm:text-base text-slate-900 dark:text-white">
                {getRoleName(user?.role)}
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-500 dark:text-gray-400 mb-1.5">
                E-posta
              </label>
              <p className="text-sm sm:text-base text-slate-900 dark:text-white">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-gray-700 pt-4 text-xs text-slate-500 dark:text-gray-400">
            <p>
              Profil bilgileriniz sistem yöneticisi tarafından yönetilmektedir.
              Herhangi bir değişiklik talebiniz için lütfen yönetici ile
              iletişime geçin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;

