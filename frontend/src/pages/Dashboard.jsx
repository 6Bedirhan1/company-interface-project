import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getAppointments, getTasks } from "../services/authService";
import { Link } from "react-router-dom";

function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [appointmentsData, tasksData] = await Promise.all([
          getAppointments(),
          user.role !== "guest" ? getTasks() : Promise.resolve([]),
        ]);

        setAppointments(appointmentsData);
        setTasks(tasksData);
      } catch (error) {
        console.error("Dashboard data load error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user.role]);

  const getRoleName = (role) => {
    const roles = {
      admin: "Yönetici",
      employee: "Çalışan",
      guest: "Misafir",
    };
    return roles[role] || role;
  };

  const getAppointmentStatusText = (status) => {
    const statusMap = {
      pending: "Beklemede",
      approved: "Onaylandı",
      rejected: "Reddedildi",
      completed: "Tamamlandı",
    };
    return statusMap[status] || status;
  };

  const getTaskStatusText = (status) => {
    const statusMap = {
      pending: "Bekliyor",
      in_progress: "Devam Ediyor",
      completed: "Tamamlandı",
    };
    return statusMap[status] || status;
  };

  const getTaskPriorityText = (priority) => {
    const priorityMap = {
      low: "Düşük",
      medium: "Orta",
      high: "Yüksek",
    };
    return priorityMap[priority] || priority;
  };

  const stats = useMemo(() => {
    const now = new Date();

    const upcomingAppointments = appointments.filter((apt) => {
      const datePart = new Date(apt.date);

      // Saat bilgisini de hesaba kat (HH:MM formatı bekleniyor)
      if (apt.time) {
        const [h, m] = apt.time.split(":").map((v) => parseInt(v, 10));
        if (!Number.isNaN(h) && !Number.isNaN(m)) {
          datePart.setHours(h, m, 0, 0);
        }
      }

      const isFuture = datePart.getTime() > now.getTime();
      const isUpcomingStatus =
        apt.status === "pending" || apt.status === "approved";

      return isFuture && isUpcomingStatus;
    });

    const completedAppointments = appointments.filter(
      (apt) => apt.status === "completed"
    );

    const myTasks = tasks;
    const completedTasks = myTasks.filter((t) => t.status === "completed");
    const inProgressTasks = myTasks.filter((t) => t.status === "in_progress");

    return {
      upcomingAppointmentsCount: upcomingAppointments.length,
      completedAppointmentsCount: completedAppointments.length,
      totalTasks: myTasks.length,
      completedTasks: completedTasks.length,
      inProgressTasks: inProgressTasks.length,
      pendingTasks: myTasks.filter((t) => t.status === "pending").length,
      nextAppointments: upcomingAppointments
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 3),
      recentTasks: myTasks.slice(0, 3),
    };
  }, [appointments, tasks]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Üst hoş geldin alanı */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-600 via-indigo-600 to-slate-900 px-6 py-6 sm:px-8 sm:py-7 shadow-lg">
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sky-400 blur-3xl" />
          <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-indigo-500 blur-3xl" />
        </div>

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-sky-100/80 mb-1">
              ŞİRKET YÖNETİM SİSTEMİ
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
              Hoş Geldiniz,{" "}
              <span className="whitespace-nowrap">{user.name}</span>
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sky-100/90 text-sm">
              <span className="inline-flex items-center rounded-full bg-sky-900/40 px-3 py-1 text-xs font-medium border border-sky-400/30">
                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                {getRoleName(user.role)}
              </span>
              <span className="hidden sm:inline-block text-sky-100/80">
                {new Date().toLocaleDateString("tr-TR", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

            <div className="flex flex-col sm:flex-row gap-3 text-sm text-sky-50/90">
            <div className="flex-1 rounded-xl bg-sky-900/40 border border-sky-500/30 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-wide text-sky-100/70 whitespace-nowrap">
                Yaklaşan Randevular
              </p>
              <p className="mt-1 text-2xl font-semibold">
                {stats.upcomingAppointmentsCount}
              </p>
            </div>
            {user.role !== "guest" && (
              <div className="flex-1 rounded-xl bg-indigo-900/40 border border-indigo-500/40 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs tracking-wide text-indigo-100/70">
                  AKTİF GÖREVLER
                </p>
                <p className="mt-1 text-2xl font-semibold">
                  {stats.inProgressTasks + stats.pendingTasks}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Özet istatistik kutuları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all">
          <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-sky-50 dark:bg-sky-900/30 group-hover:bg-sky-100/70 dark:group-hover:bg-sky-900/50 transition-colors" />
          <div className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-gray-400 uppercase tracking-wide">
                  Toplam Randevu
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                  {appointments.length}
                </p>
              </div>
              <div className="h-9 w-9 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7V3m8 4V3M5 11h14M5 9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9Z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all">
          <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-emerald-50 dark:bg-emerald-900/30 group-hover:bg-emerald-100/70 dark:group-hover:bg-emerald-900/50 transition-colors" />
          <div className="p-4 relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-gray-400 uppercase tracking-wide">
                  Tamamlanan Randevu
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                  {stats.completedAppointmentsCount}
                </p>
              </div>
              <div className="h-9 w-9 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m5 13 4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {user.role !== "guest" && (
          <>
            <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all">
              <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-indigo-50 dark:bg-indigo-900/30 group-hover:bg-indigo-100/70 dark:group-hover:bg-indigo-900/50 transition-colors" />
              <div className="p-4 relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-gray-400 uppercase tracking-wide">
                      Toplam Görev
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                      {stats.totalTasks}
                    </p>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6M7 7h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-md transition-all">
              <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-violet-50 dark:bg-violet-900/30 group-hover:bg-violet-100/70 dark:group-hover:bg-violet-900/50 transition-colors" />
              <div className="p-4 relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-gray-400 uppercase tracking-wide">
                      Tamamlanan Görev
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                      {stats.completedTasks}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                      Aktif: {stats.inProgressTasks + stats.pendingTasks}
                    </p>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-violet-100 dark:bg-violet-900/50 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6l3 3m5-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Alt içerik alanı */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Yaklaşan randevular */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-gray-700">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Yaklaşan Randevular
              </h2>
              <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                Önümüzdeki randevularınızın kısa özeti.
              </p>
            </div>
            <Link
              to="/appointments"
              className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 underline-offset-2 hover:underline"
            >
              Tüm Randevular
            </Link>
          </div>
          <div className="px-5 py-4 space-y-3">
            {stats.nextAppointments.length > 0 ? (
              stats.nextAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-gray-700 bg-slate-50/60 dark:bg-gray-700/60 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-center justify-center rounded-lg bg-white dark:bg-gray-800 px-3 py-2 text-center shadow-sm">
                      <span className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wide">
                        {new Date(apt.date).toLocaleDateString("tr-TR", {
                          weekday: "short",
                        })}
                      </span>
                      <span className="text-lg font-semibold text-slate-900 dark:text-white leading-none mt-1">
                        {new Date(apt.date).getDate().toString().padStart(2, "0")}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {new Date(apt.date).toLocaleDateString("tr-TR", {
                          month: "long",
                          year: "numeric",
                        })}{" "}
                        · {apt.time}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                        {apt.notes || "Not eklenmemiş"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300">
                    {getAppointmentStatusText(apt.status)}
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-gray-600 bg-slate-50/80 dark:bg-gray-700/50 px-4 py-6 text-center">
                <p className="text-sm text-slate-500 dark:text-gray-400">
                  Yaklaşan randevunuz bulunmuyor.
                </p>
                {user.role !== "admin" && (
                  <Link
                    to="/appointments"
                    className="mt-2 inline-flex text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 underline-offset-2 hover:underline"
                  >
                    Randevu oluştur
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Görev özeti & hızlı erişim */}
        <div className="space-y-4">
          {user.role !== "guest" && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-gray-700">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Görev Özeti
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                    Son görevlerinizin durumu.
                  </p>
                </div>
                <Link
                  to="/tasks"
                  className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 underline-offset-2 hover:underline"
                >
                  Tüm Görevler
                </Link>
              </div>
              <div className="px-5 py-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-gray-300">
                  <span>Bekleyen</span>
                  <span className="font-semibold">{stats.pendingTasks}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-gray-300">
                  <span>Devam Eden</span>
                  <span className="font-semibold">{stats.inProgressTasks}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-gray-300">
                  <span>Tamamlanan</span>
                  <span className="font-semibold">{stats.completedTasks}</span>
                </div>

                <div className="mt-3 space-y-2">
                  {stats.recentTasks.length > 0 ? (
                    stats.recentTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-slate-100 dark:border-gray-700 bg-slate-50 dark:bg-gray-700/50 px-3 py-2"
                      >
                        <p className="text-xs font-medium text-slate-900 dark:text-white leading-tight">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-gray-400">
                          {getTaskPriorityText(task.priority)} ·{" "}
                          {getTaskStatusText(task.status)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-gray-400">
                      Görev bulunamadı. Yönetici iseniz yeni görevler
                      oluşturabilirsiniz.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-gray-700">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Hızlı Erişim
              </h2>
              <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
                Sık kullandığınız sayfalara tek tıkla geçin.
              </p>
            </div>
            <div className="px-5 py-3 space-y-1.5 text-sm">
              <Link
                to="/employees"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span>Çalışanlar</span>
                <span className="text-xs text-primary-600 dark:text-primary-400">Git</span>
              </Link>
              <Link
                to="/appointments"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span>Randevular</span>
                <span className="text-xs text-primary-600 dark:text-primary-400">Git</span>
              </Link>
              {user.role !== "guest" && (
                <Link
                  to="/tasks"
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <span>Görevler</span>
                  <span className="text-xs text-primary-600 dark:text-primary-400">Git</span>
                </Link>
              )}
              <Link
                to="/location"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span>Şirket Konumu</span>
                <span className="text-xs text-primary-600 dark:text-primary-400">Git</span>
              </Link>
              <Link
                to="/profile"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <span>Profil</span>
                <span className="text-xs text-primary-600 dark:text-primary-400">Git</span>
              </Link>
              {user.role === "admin" && (
                <Link
                  to="/layout-settings"
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <span>Arayüz Düzenleme</span>
                  <span className="text-xs text-primary-600 dark:text-primary-400">Git</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

