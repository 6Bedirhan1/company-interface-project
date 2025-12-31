import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getUsers,
} from "../services/authService";
import Select from "../components/Select";

function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: "",
    assignedToId: null,
  });
  const [users, setUsers] = useState([]);
  const [displayedTasks, setDisplayedTasks] = useState(9); // İlk 9 görev gösterilecek
  const itemsPerPage = 9; // Her seferinde 9 görev yüklenecek

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (user.role === "admin") {
      loadUsers();
    }
  }, [user.role]);

  useEffect(() => {
    filterTasks();
    setDisplayedTasks(9); // Filtre değiştiğinde gösterilen görev sayısını sıfırla
  }, [tasks, statusFilter, priorityFilter, searchTerm]);

  const loadTasks = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (searchTerm) params.search = searchTerm;

      const data = await getTasks(params);
      setTasks(data);
      setFilteredTasks(data);
    } catch (error) {
      console.error("Load tasks error:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      // Sadece çalışan rolündeki kullanıcıları getiriyoruz
      const data = await getUsers({ role: "employee" });
      setUsers(data);
    } catch (error) {
      console.error("Load users error:", error);
    }
  };

  const filterTasks = () => {
    let filtered = [...tasks];

    if (statusFilter) {
      filtered = filtered.filter((task) => task.status === statusFilter);
    }

    if (priorityFilter) {
      filtered = filtered.filter((task) => task.priority === priorityFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (task.description &&
            task.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredTasks(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        // Çalışanlar sadece görev durumunu güncelleyebilir
        if (user.role !== "admin") {
          await updateTask(editingTask.id, { status: form.status });
        } else {
          await updateTask(editingTask.id, form);
        }
      } else {
        await createTask(form);
      }
      setShowModal(false);
      setEditingTask(null);
      setForm({
        title: "",
        description: "",
        priority: "medium",
        status: "pending",
        dueDate: "",
        assignedToId: null,
      });
      loadTasks();
    } catch (error) {
      alert(error.message || "Hata oluştu");
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
      assignedToId: task.assignedToId,
    });
    setShowModal(true);
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateTask(id, { status });
      loadTasks();
    } catch (error) {
      alert(error.message || "Hata oluştu");
    }
  };

  const handleDeleteClick = (task) => {
    setDeleteTarget(task);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTask(deleteTarget.id);
      setDeleteTarget(null);
      loadTasks();
    } catch (error) {
      alert(error.message || "Hata oluştu");
      setDeleteTarget(null);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
      medium: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
      high: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
    };
    return colors[priority] || "bg-slate-100 text-slate-700";
  };

  const getPriorityText = (priority) => {
    const texts = {
      low: "Düşük",
      medium: "Orta",
      high: "Yüksek",
    };
    return texts[priority] || priority;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
      in_progress: "bg-sky-50 text-sky-700 ring-1 ring-sky-100",
      completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    };
    return colors[status] || "bg-slate-100 text-slate-700";
  };

  const getStatusText = (status) => {
    const texts = {
      pending: "Bekliyor",
      in_progress: "Devam Ediyor",
      completed: "Tamamlandı",
    };
    return texts[status] || status;
  };

  return (
    <div className="space-y-6">
      {/* Başlık alanı */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-sky-500 uppercase mb-1">
            GÖREV YÖNETİMİ
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
            Görevler
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
            Tüm görevlerinizi duruma, önceliğe ve aramaya göre yönetin.
          </p>
        </div>
        {user.role === "admin" && (
          <button
            onClick={() => {
              setEditingTask(null);
              setForm({
                title: "",
                description: "",
                priority: "medium",
                status: "pending",
                dueDate: "",
                assignedToId: null,
              });
              setShowModal(true);
            }}
            className="inline-flex items-center justify-center rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
          >
            <span className="mr-2 text-base">+</span>
            Yeni Görev Ekle
          </button>
        )}
      </div>

      {/* Filtreler & küçük özet */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-slate-100 dark:border-gray-700 rounded-2xl shadow-sm p-4 md:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-gray-400">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
              Toplam {filteredTasks.length} görev
            </span>
            {loading && (
              <span className="inline-flex items-center gap-1 text-sky-600">
                <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                Yükleniyor...
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-gray-300 mb-1.5">
              Ara
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400 dark:text-gray-500">
                🔍
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  filterTasks();
                }}
                placeholder="Görev başlığı veya açıklama ile ara..."
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500/60 focus:border-primary-500 placeholder:text-slate-400 dark:placeholder:text-gray-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-gray-300 mb-1.5">
              Durum
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                filterTasks();
              }}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500/60 focus:border-primary-500"
            >
              <option value="">Tüm Durumlar</option>
              <option value="pending">Bekliyor</option>
              <option value="in_progress">Devam Ediyor</option>
              <option value="completed">Tamamlandı</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-gray-300 mb-1.5">
              Öncelik
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                filterTasks();
              }}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500/60 focus:border-primary-500"
            >
              <option value="">Tüm Öncelikler</option>
              <option value="low">Düşük</option>
              <option value="medium">Orta</option>
              <option value="high">Yüksek</option>
            </select>
          </div>
        </div>
      </div>

      {/* Görev Listesi */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.slice(0, displayedTasks).map((task) => (
          <div
            key={task.id}
            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-lg hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300"
          >
            {/* Üst Renkli Çizgi - Önceliğe göre */}
            <div
              className={`absolute inset-x-0 top-0 h-1.5 ${
                task.priority === "high"
                  ? "bg-gradient-to-r from-red-500 to-rose-600"
                  : task.priority === "medium"
                  ? "bg-gradient-to-r from-amber-500 to-orange-500"
                  : "bg-gradient-to-r from-emerald-500 to-green-500"
              }`}
            />

            <div className="p-6 space-y-4">
              {/* Başlık ve Öncelik */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {task.title}
                  </h3>
                  {task.assignedTo && (
                    <div className="mt-2 flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <p className="text-xs text-slate-600 dark:text-gray-400">
                        <span className="font-medium text-slate-700 dark:text-gray-300">
                          {task.assignedTo.name}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
                <span
                  className={`px-2.5 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${getPriorityColor(
                    task.priority
                  )}`}
                >
                  {getPriorityText(task.priority)}
                </span>
              </div>

              {/* Açıklama - Scroll ile sınırlı */}
              {task.description && (
                <div className="pt-2 border-t border-slate-100 dark:border-gray-700">
                  <div className="max-h-32 overflow-y-auto select-dropdown">
                    <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap break-words pr-2">
                      {task.description}
                    </p>
                  </div>
                </div>
              )}

              {/* Durum ve Tarih Bilgileri */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-gray-700">
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium ${getStatusColor(
                    task.status
                  )}`}
                >
                  {getStatusText(task.status)}
                </span>
                {task.dueDate && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-gray-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium">
                      {new Date(task.dueDate).toLocaleDateString("tr-TR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )}
              </div>

              {/* Butonlar */}
              <div className="flex gap-2 pt-2">
                {user.role === "admin" ? (
                  <>
                    <button
                      onClick={() => handleEdit(task)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-gray-600 bg-slate-50 dark:bg-gray-700/50 px-3 py-2.5 text-xs font-medium text-slate-800 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Düzenle
                    </button>
                    <button
                      onClick={() => handleDeleteClick(task)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2.5 text-xs font-medium text-white hover:bg-red-700 transition-colors shadow-sm hover:shadow-md"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Sil
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleEdit(task)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary-600 px-3 py-2.5 text-xs font-medium text-white hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Düzenle
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Daha Fazla Yükle Butonu */}
      {filteredTasks.length > displayedTasks && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setDisplayedTasks(prev => prev + itemsPerPage)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm shadow-sm hover:shadow-md transition-all duration-200 dark:bg-primary-500 dark:hover:bg-primary-600"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
            Daha Fazla Yükle ({filteredTasks.length - displayedTasks} görev kaldı)
          </button>
        </div>
      )}

      {filteredTasks.length === 0 && !loading && (
        <div className="text-center py-12 bg-white/80 dark:bg-gray-800/80 border border-dashed border-slate-200 dark:border-gray-600 rounded-2xl">
          <p className="text-sm text-slate-500 dark:text-gray-400 mb-2">
            {tasks.length === 0 &&
            !statusFilter &&
            !priorityFilter &&
            !searchTerm
              ? "Henüz hiç görev oluşturulmamış."
              : "Seçilen filtrelere göre görev bulunamadı."}
          </p>
          {user.role === "admin" &&
            tasks.length === 0 &&
            !statusFilter &&
            !priorityFilter &&
            !searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setForm({
                    title: "",
                    description: "",
                    priority: "medium",
                    status: "pending",
                    dueDate: "",
                    assignedToId: null,
                  });
                  setShowModal(true);
                }}
                className="inline-flex items-center justify-center rounded-lg bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary-700 transition-colors"
              >
                İlk görevi oluştur
              </button>
            )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 border border-slate-100 dark:border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              {user.role === "admin"
                ? editingTask
                  ? "Görev Düzenle"
                  : "Yeni Görev Ekle"
                : "Görev Durumunu Güncelle"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {user.role === "admin" ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Başlık *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Açıklama
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Öncelik *
                      </label>
                      <Select
                        value={form.priority}
                        onChange={(e) =>
                          setForm({ ...form, priority: e.target.value })
                        }
                        options={[
                          { value: "low", label: "Düşük" },
                          { value: "medium", label: "Orta" },
                          { value: "high", label: "Yüksek" },
                        ]}
                        placeholder="Öncelik seçin"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Durum *
                      </label>
                      <Select
                        value={form.status}
                        onChange={(e) =>
                          setForm({ ...form, status: e.target.value })
                        }
                        options={[
                          { value: "pending", label: "Bekliyor" },
                          { value: "in_progress", label: "Devam Ediyor" },
                          { value: "completed", label: "Tamamlandı" },
                        ]}
                        placeholder="Durum seçin"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Çalışan (Atanan Kişi)
                    </label>
                    <Select
                      value={form.assignedToId ? String(form.assignedToId) : ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          assignedToId: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      options={[
                        { value: "", label: "Seçiniz (opsiyonel)" },
                        ...users.map((u) => ({
                          value: String(u.id),
                          label: `${u.name} (${u.email})`,
                        })),
                      ]}
                      placeholder="Çalışan seçin"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Son Tarih
                    </label>
                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) =>
                        setForm({ ...form, dueDate: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {form.title}
                    </p>
                    {form.description && (
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        {form.description}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Durum *
                    </label>
                    <Select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                      options={[
                        { value: "pending", label: "Bekliyor" },
                        { value: "in_progress", label: "Devam Ediyor" },
                        { value: "completed", label: "Tamamlandı" },
                      ]}
                      placeholder="Durum seçin"
                    />
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Çalışanlar yalnızca görev durumunu güncelleyebilir.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTask(null);
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  {editingTask ? "Güncelle" : "Ekle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Silme Onay Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100 dark:border-gray-700">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Görevi Sil
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Bu işlem geri alınamaz
                </p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                <span className="font-semibold text-gray-900 dark:text-white">
                  {deleteTarget.title}
                </span>
                {" "}adlı görevi silmek istediğinize emin misiniz?
              </p>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 space-y-1.5 text-xs">
                {deleteTarget.description && (
                  <div className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                    <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                    </svg>
                    <span className="line-clamp-2">{deleteTarget.description}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Öncelik: {getPriorityText(deleteTarget.priority)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span>Durum: {getStatusText(deleteTarget.status)}</span>
                </div>
                {deleteTarget.dueDate && (
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Son Tarih: {new Date(deleteTarget.dueDate).toLocaleDateString("tr-TR")}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-sm font-medium text-white hover:bg-red-700 transition-colors shadow-sm hover:shadow-md"
              >
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;

