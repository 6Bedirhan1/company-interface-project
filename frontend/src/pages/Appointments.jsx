import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  getAvailableTimes,
} from "../services/authService";

function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [form, setForm] = useState({
    date: "",
    time: "",
    notes: "",
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const data = await getAppointments();
      setAppointments(data);
    } catch (error) {
      console.error("Load appointments error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = async (date) => {
    setForm({ ...form, date, time: "" });
    if (date) {
      try {
        const data = await getAvailableTimes(date);
        setAvailableTimes(data.availableTimes || []);
      } catch (error) {
        console.error("Load available times error:", error);
        setAvailableTimes([]);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAppointment(form);
      setShowModal(false);
      setForm({ date: "", time: "", notes: "" });
      setAvailableTimes([]);
      loadAppointments();
    } catch (error) {
      alert(error.message || "Hata oluştu");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateAppointment(id, { status });
      loadAppointments();
    } catch (error) {
      alert(error.message || "Hata oluştu");
    }
  };

  const statusCounts = useMemo(() => {
    const initial = {
      total: appointments.length,
      pending: 0,
      approved: 0,
      rejected: 0,
      completed: 0,
    };

    return appointments.reduce((acc, apt) => {
      if (apt.status && acc[apt.status] !== undefined) {
        acc[apt.status] += 1;
      }
      return acc;
    }, initial);
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    let list = [...appointments];

    if (statusFilter) {
      list = list.filter((apt) => apt.status === statusFilter);
    }

    return list;
  }, [appointments, statusFilter]);

  const handleDeleteClick = (appointment) => {
    setDeleteTarget(appointment);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAppointment(deleteTarget.id);
      setDeleteTarget(null);
      loadAppointments();
    } catch (error) {
      alert(error.message || "Hata oluştu");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      completed: "bg-blue-100 text-blue-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusText = (status) => {
    const texts = {
      pending: "Beklemede",
      approved: "Onaylandı",
      rejected: "Reddedildi",
      completed: "Tamamlandı",
    };
    return texts[status] || status;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Randevular</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Toplam {statusCounts.total} randevu
          </p>
          <div className="mt-1 flex items-center gap-4 text-xs text-slate-600 dark:text-gray-300">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-yellow-400" />
              <span>Beklemede: {statusCounts.pending}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Onaylanan: {statusCounts.approved}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              <span>Tamamlanan: {statusCounts.completed}</span>
            </div>
          </div>
        </div>
        {user.role !== "admin" && (
          <button
            onClick={() => {
              setForm({ date: "", time: "", notes: "" });
              setAvailableTimes([]);
              setShowModal(true);
            }}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 shadow-sm"
          >
            Yeni Randevu Oluştur
          </button>
        )}
      </div>

      {/* Randevu Listesi */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Randevu Listesi</h2>
          <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-gray-300">
            <label className="flex items-center gap-2">
              <span>Durum:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-md border border-slate-300 dark:border-gray-600 px-2 py-1 text-xs bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Tümü</option>
                <option value="pending">Beklemede</option>
                <option value="approved">Onaylandı</option>
                <option value="completed">Tamamlandı</option>
                <option value="rejected">Reddedildi</option>
              </select>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                  TARİH & SAAT
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                  {user.role === "admin" ? "TALEP EDEN" : "YÖNETİCİ"}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                  NOTLAR
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                  DURUM
                </th>
                {user.role === "admin" && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                    İŞLEMLER
                  </th>
                )}
                {user.role !== "admin" && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 tracking-wider">
                    İŞLEM
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredAppointments.map((apt) => (
                <tr
                  key={apt.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(apt.date).toLocaleDateString("tr-TR", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{apt.time}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {user.role === "admin"
                        ? apt.requester?.name || "-"
                        : apt.admin?.name || "-"}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {user.role === "admin"
                        ? apt.requester?.email || "-"
                        : apt.admin?.email || "-"}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 dark:text-white">
                      {apt.notes || "-"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                        apt.status
                      )}`}
                    >
                      {getStatusText(apt.status)}
                    </span>
                  </td>
                  {user.role === "admin" && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {apt.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleStatusChange(apt.id, "approved")}
                            className="text-green-600 hover:text-green-900"
                          >
                            Onayla
                          </button>
                          <button
                            onClick={() => handleStatusChange(apt.id, "rejected")}
                            className="text-red-600 hover:text-red-900"
                          >
                            Reddet
                          </button>
                        </>
                      )}
                      {apt.status === "approved" && (
                        <button
                          onClick={() => handleStatusChange(apt.id, "completed")}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Tamamlandı
                        </button>
                      )}
                    </td>
                  )}
                  {user.role !== "admin" && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleDeleteClick(apt)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Sil
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredAppointments.length === 0 && (
          <div className="text-center py-12 px-4 border-t border-slate-100 dark:border-gray-700 bg-slate-50/80 dark:bg-gray-700/50">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              {appointments.length === 0
                ? "Henüz randevu yok."
                : "Seçilen filtrelere göre randevu bulunamadı."}
            </p>
            {appointments.length === 0 && user.role !== "admin" && (
              <button
                type="button"
                onClick={() => {
                  setForm({ date: "", time: "", notes: "" });
                  setAvailableTimes([]);
                  setShowModal(true);
                }}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 shadow-sm"
              >
                Henüz randevu yok, yeni randevu oluşturun
              </button>
            )}
          </div>
        )}
      </div>

      {/* Randevu Oluşturma Modal */}
      {showModal && user.role !== "admin" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6 border border-slate-100 dark:border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Yeni Randevu Oluştur</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tarih *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={form.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Saat *
                </label>
                {form.date && availableTimes.length > 0 ? (
                  <select
                    required
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Saat seçin</option>
                    {availableTimes.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                ) : form.date ? (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    Bu tarihte müsait saat bulunmuyor
                  </p>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Önce bir tarih seçin
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notlar
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setForm({ date: "", time: "", notes: "" });
                    setAvailableTimes([]);
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={!form.date || !form.time || availableTimes.length === 0}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Silme onayı modalı */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Randevuyu silmek istediğinize emin misiniz?
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              {new Date(deleteTarget.date).toLocaleDateString("tr-TR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}{" "}
              - {deleteTarget.time} tarihli bu randevu kalıcı olarak silinecek.
            </p>
            <div className="flex justify-end space-x-3 mt-4">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-md bg-red-600 text-sm font-medium text-white hover:bg-red-700"
              >
                Evet, sil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Appointments;

