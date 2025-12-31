import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLayout } from "../context/LayoutContext";
import { useTheme } from "../context/ThemeContext";

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { menuPosition, buttonStyle, menuItems } = useLayout();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getRoleName = (role) => {
    const roles = {
      admin: "Yönetici",
      employee: "Çalışan",
      guest: "Misafir",
    };
    return roles[role] || role;
  };

  // Rol bazlı menü filtreleme ve görünürlük kontrolü
  const roleBasedMenuItems = [
    { id: "home", path: "/", label: "Ana Sayfa", roles: ["admin", "employee", "guest"] },
    { id: "employees", path: "/employees", label: "Çalışanlar", roles: ["admin", "employee", "guest"] },
    { id: "appointments", path: "/appointments", label: "Randevu", roles: ["admin", "employee", "guest"] },
    { id: "tasks", path: "/tasks", label: "Görevler", roles: ["admin", "employee"] },
    { id: "location", path: "/location", label: "Şirket Konumu", roles: ["admin", "employee", "guest"] },
    { id: "profile", path: "/profile", label: "Profil", roles: ["admin", "employee", "guest"] },
  ];

  // LayoutContext'ten gelen menü öğelerini kullan, görünür olanları ve rol bazlı filtrele
  const filteredMenuItems = menuItems
    .filter((item) => {
      const roleItem = roleBasedMenuItems.find((r) => r.id === item.id);
      return (
        item.visible &&
        roleItem &&
        roleItem.roles.includes(user?.role)
      );
    })
    .sort((a, b) => a.order - b.order)
    .map((item) => {
      const roleItem = roleBasedMenuItems.find((r) => r.id === item.id);
      return {
        ...item,
        path: roleItem?.path || item.path,
        label: item.label || roleItem?.label || item.id,
      };
    });

  const isActive = (path) => location.pathname === path;

  // Buton stili sınıfları
  const getButtonClass = (baseClass) => {
    const styleClasses = {
      primary: "bg-primary-600 hover:bg-primary-700 focus:ring-primary-500",
      green: "bg-green-600 hover:bg-green-700 focus:ring-green-500",
      purple: "bg-purple-600 hover:bg-purple-700 focus:ring-purple-500",
    };
    return styleClasses[buttonStyle] || styleClasses.primary;
  };

  // Menü konumuna göre layout
  const renderSidebar = () => (
    <aside
      className={`${
        isMenuOpen ? "block" : "hidden"
      } lg:block lg:static lg:inset-0 fixed inset-y-0 ${
        menuPosition === "right" ? "right-0" : "left-0"
      } z-50 lg:z-auto w-64 bg-white dark:bg-gray-800 shadow-lg lg:shadow-none`}
    >
      <nav className="mt-5 px-2 space-y-1">
        {filteredMenuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setIsMenuOpen(false)}
            className={`${
              isActive(item.path)
                ? `bg-primary-100 dark:bg-primary-900/30 text-primary-900 dark:text-primary-300 ${
                    menuPosition === "right" ? "border-l-4" : "border-r-4"
                  } border-primary-600 dark:border-primary-500`
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            } group flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors`}
          >
            {item.label}
          </Link>
        ))}
        {user?.role === "admin" && (
          <Link
            to="/layout-settings"
            onClick={() => setIsMenuOpen(false)}
            className={`${
              isActive("/layout-settings")
                ? `bg-primary-100 dark:bg-primary-900/30 text-primary-900 dark:text-primary-300 ${
                    menuPosition === "right" ? "border-l-4" : "border-r-4"
                  } border-primary-600 dark:border-primary-500`
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
            } group flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors`}
          >
            Arayüz Düzenleme
          </Link>
        )}
      </nav>
    </aside>
  );

  const renderTopMenu = () => (
    <nav className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 overflow-x-auto">
          {filteredMenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`${
                isActive(item.path)
                  ? "bg-primary-100 dark:bg-primary-900/30 text-primary-900 dark:text-primary-300 border-b-2 border-primary-600 dark:border-primary-500"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
              } px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap`}
            >
              {item.label}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link
              to="/layout-settings"
              className={`${
                isActive("/layout-settings")
                  ? "bg-primary-100 dark:bg-primary-900/30 text-primary-900 dark:text-primary-300 border-b-2 border-primary-600 dark:border-primary-500"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
              } px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap`}
            >
              Arayüz Düzenleme
            </Link>
          )}
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              {menuPosition !== "top" && (
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="lg:hidden p-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    {isMenuOpen ? (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    ) : (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 12h16M4 18h16"
                      />
                    )}
                  </svg>
                </button>
              )}
              <h1 className="ml-4 lg:ml-0 text-xl font-bold text-gray-900 dark:text-white">
                Şirket Yönetim Sistemi
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {user?.name} ({getRoleName(user?.role)})
              </span>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                aria-label={isDark ? "Açık temaya geç" : "Koyu temaya geç"}
                title={isDark ? "Açık temaya geç" : "Koyu temaya geç"}
              >
                {isDark ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>
              <button
                onClick={handleLogout}
                className={`px-4 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${getButtonClass()}`}
              >
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </header>

      {menuPosition === "top" ? (
        <>
          {renderTopMenu()}
          <main className="p-6">{children}</main>
        </>
      ) : (
        <div className="flex">
          {menuPosition === "right" ? (
            <>
              <main className="flex-1 p-6">{children}</main>
              {renderSidebar()}
            </>
          ) : (
            <>
              {renderSidebar()}
              <main className="flex-1 p-6">{children}</main>
            </>
          )}
        </div>
      )}

      {/* Overlay for mobile menu */}
      {isMenuOpen && menuPosition !== "top" && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-40 lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default Layout;

