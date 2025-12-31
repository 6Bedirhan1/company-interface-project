import { useState } from "react";
import { useLayout } from "../context/LayoutContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function LayoutSettings() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const {
    menuPosition,
    buttonStyle,
    menuItems,
    updateMenuPosition,
    updateButtonStyle,
    updateMenuItems,
    resetLayout,
  } = useLayout();

  const [localMenuItems, setLocalMenuItems] = useState([...menuItems]);

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const newItems = [...localMenuItems];
    [newItems[index], newItems[index - 1]] = [newItems[index - 1], newItems[index]];
    newItems.forEach((item, i) => {
      item.order = i;
    });
    setLocalMenuItems(newItems);
    updateMenuItems(newItems);
  };

  const handleMoveDown = (index) => {
    if (index === localMenuItems.length - 1) return;
    const newItems = [...localMenuItems];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    newItems.forEach((item, i) => {
      item.order = i;
    });
    setLocalMenuItems(newItems);
    updateMenuItems(newItems);
  };

  const handleToggleVisible = (index) => {
    const newItems = [...localMenuItems];
    newItems[index].visible = !newItems[index].visible;
    setLocalMenuItems(newItems);
    updateMenuItems(newItems);
  };

  const handleLabelChange = (index, newLabel) => {
    const newItems = [...localMenuItems];
    newItems[index].label = newLabel;
    setLocalMenuItems(newItems);
    updateMenuItems(newItems);
  };

  if (user.role !== "admin") {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow border border-slate-100 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400">Bu sayfaya erişim yetkiniz yok</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Arayüz Düzenleme</h1>
        <button
          onClick={resetLayout}
          className="px-4 py-2 bg-gray-600 dark:bg-gray-700 text-white rounded-md hover:bg-gray-700 dark:hover:bg-gray-600"
        >
          Varsayılanlara Dön
        </button>
      </div>

      {/* Tema Seçimi */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-slate-100 dark:border-gray-700">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Tema Seçimi</h2>
        <div className="flex space-x-4">
          <button
            onClick={() => {
              if (isDark) toggleTheme();
            }}
            className={`px-6 py-3 rounded-md flex items-center gap-2 transition-all ${
              !isDark
                ? "bg-primary-600 text-white shadow-md"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span>Açık Tema</span>
          </button>
          <button
            onClick={() => {
              if (!isDark) toggleTheme();
            }}
            className={`px-6 py-3 rounded-md flex items-center gap-2 transition-all ${
              isDark
                ? "bg-primary-600 text-white shadow-md"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
            <span>Koyu Tema</span>
          </button>
        </div>
      </div>

      {/* Menü Konumu */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-slate-100 dark:border-gray-700">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Menü Konumu</h2>
        <div className="flex space-x-4">
          <button
            onClick={() => updateMenuPosition("left")}
            className={`px-4 py-2 rounded-md ${
              menuPosition === "left"
                ? "bg-primary-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            Sol
          </button>
          <button
            onClick={() => updateMenuPosition("right")}
            className={`px-4 py-2 rounded-md ${
              menuPosition === "right"
                ? "bg-primary-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            Sağ
          </button>
          <button
            onClick={() => updateMenuPosition("top")}
            className={`px-4 py-2 rounded-md ${
              menuPosition === "top"
                ? "bg-primary-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            Üst
          </button>
        </div>
      </div>

      {/* Buton Stili */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-slate-100 dark:border-gray-700">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Buton Stili</h2>
        <div className="flex space-x-4">
          <button
            onClick={() => updateButtonStyle("primary")}
            className={`px-4 py-2 rounded-md ${
              buttonStyle === "primary"
                ? "bg-primary-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            Birincil (Mavi)
          </button>
          <button
            onClick={() => updateButtonStyle("green")}
            className={`px-4 py-2 rounded-md ${
              buttonStyle === "green"
                ? "bg-green-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            Yeşil
          </button>
          <button
            onClick={() => updateButtonStyle("purple")}
            className={`px-4 py-2 rounded-md ${
              buttonStyle === "purple"
                ? "bg-purple-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
          >
            Mor
          </button>
        </div>
      </div>

      {/* Menü Öğeleri */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-slate-100 dark:border-gray-700">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Menü Öğeleri</h2>
        <div className="space-y-3">
          {localMenuItems
            .sort((a, b) => a.order - b.order)
            .map((item, index) => (
              <div
                key={item.id}
                className="flex items-center space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/50"
              >
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => handleMoveDown(index)}
                    disabled={index === localMenuItems.length - 1}
                    className="px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ↓
                  </button>
                </div>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => handleLabelChange(index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={item.visible}
                    onChange={() => handleToggleVisible(index)}
                    className="w-4 h-4 text-primary-600 border-gray-300 dark:border-gray-600 rounded focus:ring-primary-500 bg-white dark:bg-gray-700"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Görünür</span>
                </label>
              </div>
            ))}
        </div>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <strong>Not:</strong> Değişiklikler anında uygulanır. Sayfayı yenilediğinizde
          ayarlar korunur.
        </p>
      </div>
    </div>
  );
}

export default LayoutSettings;

