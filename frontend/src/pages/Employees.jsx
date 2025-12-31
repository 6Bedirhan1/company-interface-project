import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from "../services/authService";

function Employees() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError] = useState(""); // Form hata mesajı
  const [form, setForm] = useState({
    employeeId: "",
    name: "",
    surname: "",
    photo: "",
    department: "",
    position: "",
    phone: "",
    email: "",
  });
  const [displayedEmployees, setDisplayedEmployees] = useState(9); // İlk 9 çalışan gösterilecek
  const itemsPerPage = 9; // Her seferinde 9 çalışan yüklenecek

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (departmentFilter) params.department = departmentFilter;
      
      const data = await getEmployees(params);
      setEmployees(data);
    } catch (error) {
      console.error("Load employees error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
    setDisplayedEmployees(9); // Filtre değiştiğinde gösterilen çalışan sayısını sıfırla
  }, [searchTerm, departmentFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(""); // Hata mesajını temizle
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, form);
      } else {
        await createEmployee(form);
      }
      setShowModal(false);
      setEditingEmployee(null);
      setFormError(""); // Başarılı olduğunda hata mesajını temizle
      setForm({
        employeeId: "",
        name: "",
        surname: "",
        photo: "",
        department: "",
        position: "",
        phone: "",
        email: "",
      });
      loadEmployees();
    } catch (error) {
      // Hata mesajını modal içinde göster
      setFormError(error.message || "Hata oluştu");
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormError(""); // Modal açıldığında hata mesajını temizle
    setForm({
      employeeId: employee.employeeId,
      name: employee.name,
      surname: employee.surname,
      photo: employee.photo || "",
      department: employee.department,
      position: employee.position,
      phone: employee.phone || "",
      email: employee.email,
    });
    setShowModal(true);
  };

  const handleDeleteClick = (employee) => {
    setDeleteTarget(employee);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteEmployee(deleteTarget.id);
      setDeleteTarget(null);
      loadEmployees();
    } catch (error) {
      alert(error.message || "Hata oluştu");
      setDeleteTarget(null);
    }
  };

  const departments = [...new Set(employees.map((e) => e.department))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const totalEmployees = employees.length;

  return (
    <div className="space-y-6">
      {/* Üst Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-sky-600 via-indigo-600 to-slate-900 px-6 py-6 sm:px-8 sm:py-7 shadow-lg">
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-sky-400 blur-3xl" />
          <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-indigo-500 blur-3xl" />
        </div>

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-sky-100/80 mb-1">
              ÇALIŞAN YÖNETİMİ
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
              Çalışanlar
            </h1>
            <p className="mt-2 text-sm text-sky-100/90">
              {user.role === "admin"
                ? "Tüm çalışanlarınızı tek bir yerden yönetin"
                : user.role === "employee"
                ? "Şirket çalışanlarını görüntüleyin ve iletişim bilgilerine erişin"
                : "Şirket çalışanlarını keşfedin ve iletişime geçin"}
            </p>
          </div>

          <div className="rounded-xl bg-sky-900/40 border border-sky-500/30 px-6 py-4 backdrop-blur-sm">
            <p className="text-xs uppercase tracking-wide text-sky-100/70 whitespace-nowrap">
              Toplam Çalışan
            </p>
            <p className="mt-1 text-2xl font-semibold text-white">
              {totalEmployees}
            </p>
          </div>
        </div>
      </div>

      {/* Üst Kontrol Paneli */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Filtreler */}
        <div className="flex-1 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Ara
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400 dark:text-gray-500">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="İsim, soyisim veya e-posta ile ara..."
                  className="w-full pl-10 pr-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500/60 focus:border-primary-500 placeholder:text-slate-400 dark:placeholder:text-gray-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Departman
              </label>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500/60 focus:border-primary-500"
              >
                <option value="">Tüm Departmanlar</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Yeni Çalışan Butonu */}
        {user.role === "admin" && (
          <button
            onClick={() => {
              setEditingEmployee(null);
              setFormError(""); // Modal açıldığında hata mesajını temizle
              setForm({
                employeeId: "",
                name: "",
                surname: "",
                photo: "",
                department: "",
                position: "",
                phone: "",
                email: "",
              });
              setShowModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 shadow-sm hover:shadow-md transition-all font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Yeni Çalışan Ekle</span>
          </button>
        )}
      </div>

      {/* Çalışan Listesi */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.slice(0, displayedEmployees).map((employee) => (
          <div
            key={employee.id}
            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-lg hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300"
          >
            {/* Üst Renkli Çizgi */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500" />
            
            {/* Fotoğraf Alanı */}
            <div className="relative h-64 bg-gradient-to-br from-sky-100 to-indigo-100 dark:from-gray-700 dark:to-gray-800 overflow-hidden flex items-center justify-center">
              {employee.photo ? (
                <img
                  src={employee.photo}
                  alt={`${employee.name} ${employee.surname}`}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="flex flex-col items-center justify-center">
                  <div className="h-24 w-24 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                    {employee.name.charAt(0).toUpperCase()}
                    {employee.surname.charAt(0).toUpperCase()}
                  </div>
                </div>
              )}
            </div>

            {/* Bilgi Alanı */}
            <div className="p-5 space-y-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {employee.name} {employee.surname}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  ID: {employee.employeeId}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-gray-700">
                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-gray-400 dark:text-gray-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Departman</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {employee.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-gray-400 dark:text-gray-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Pozisyon</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {employee.position}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-gray-400 dark:text-gray-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 dark:text-gray-400">E-posta</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {employee.email}
                    </p>
                  </div>
                </div>

                {employee.phone && (
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-gray-400 dark:text-gray-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Telefon</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {employee.phone}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Butonlar */}
              {user.role === "admin" && (
                <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-gray-700">
                  <button
                    onClick={() => handleEdit(employee)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Düzenle
                  </button>
                  <button
                    onClick={() => handleDeleteClick(employee)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Sil
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Daha Fazla Yükle Butonu */}
      {employees.length > displayedEmployees && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setDisplayedEmployees(prev => prev + itemsPerPage)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm shadow-sm hover:shadow-md transition-all duration-200 dark:bg-primary-500 dark:hover:bg-primary-600"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
            Daha Fazla Yükle ({employees.length - displayedEmployees} çalışan kaldı)
          </button>
        </div>
      )}

      {employees.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-dashed border-slate-200 dark:border-gray-700">
          <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">Çalışan bulunamadı</h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {searchTerm || departmentFilter
              ? "Arama kriterlerinize uygun çalışan bulunamadı."
              : "Henüz hiç çalışan eklenmemiş."}
          </p>
          {user.role === "admin" && !searchTerm && !departmentFilter && (
            <button
              onClick={() => {
                setEditingEmployee(null);
                setFormError(""); // Modal açıldığında hata mesajını temizle
                setForm({
                  employeeId: "",
                  name: "",
                  surname: "",
                  photo: "",
                  department: "",
                  position: "",
                  phone: "",
                  email: "",
                });
                setShowModal(true);
              }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              İlk çalışanı ekle
            </button>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && user.role === "admin" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 dark:border-gray-700">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-slate-100 dark:border-gray-700 px-6 py-4 z-10">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {editingEmployee ? "Çalışan Düzenle" : "Yeni Çalışan Ekle"}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingEmployee(null);
                    setFormError(""); // Modal kapatıldığında hata mesajını temizle
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6">
            {/* Hata Mesajı */}
            {formError && (
              <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-red-800 dark:text-red-300 font-medium">{formError}</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Çalışan ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.employeeId}
                    onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Fotoğraf URL
                  </label>
                  <input
                    type="text"
                    value={form.photo}
                    onChange={(e) => setForm({ ...form, photo: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Ad *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Soyad *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.surname}
                    onChange={(e) => setForm({ ...form, surname: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Departman *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Pozisyon *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  E-posta *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Telefon
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-6 border-t border-slate-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingEmployee(null);
                    setFormError(""); // Modal kapatıldığında hata mesajını temizle
                  }}
                  className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium shadow-sm hover:shadow-md transition-all"
                >
                  {editingEmployee ? "Güncelle" : "Ekle"}
                </button>
              </div>
            </form>
            </div>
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
                  Çalışanı Sil
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Bu işlem geri alınamaz
                </p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                <span className="font-semibold text-gray-900 dark:text-white">
                  {deleteTarget.name} {deleteTarget.surname}
                </span>
                {" "}adlı çalışanı silmek istediğinize emin misiniz?
              </p>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span>Departman: {deleteTarget.department}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{deleteTarget.email}</span>
                </div>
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

export default Employees;

