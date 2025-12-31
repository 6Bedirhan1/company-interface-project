import { createContext, useContext, useState, useEffect } from "react";

const LayoutContext = createContext(null);

export const LayoutProvider = ({ children }) => {
  const [menuPosition, setMenuPosition] = useState("left");
  const [buttonStyle, setButtonStyle] = useState("primary");
  const [menuItems, setMenuItems] = useState([
    { id: "home", label: "Ana Sayfa", path: "/", visible: true, order: 0 },
    { id: "employees", label: "Çalışanlar", path: "/employees", visible: true, order: 1 },
    { id: "appointments", label: "Randevu", path: "/appointments", visible: true, order: 2 },
    { id: "tasks", label: "Görevler", path: "/tasks", visible: true, order: 3 },
    { id: "location", label: "Şirket Konumu", path: "/location", visible: true, order: 4 },
    { id: "profile", label: "Profil", path: "/profile", visible: true, order: 5 },
  ]);

  useEffect(() => {
    // LocalStorage'dan ayarları yükle
    const savedMenuPosition = localStorage.getItem("menuPosition");
    const savedButtonStyle = localStorage.getItem("buttonStyle");
    const savedMenuItems = localStorage.getItem("menuItems");

    if (savedMenuPosition) setMenuPosition(savedMenuPosition);
    if (savedButtonStyle) setButtonStyle(savedButtonStyle);
    if (savedMenuItems) {
      try {
        setMenuItems(JSON.parse(savedMenuItems));
      } catch (e) {
        console.error("Error parsing menu items:", e);
      }
    }
  }, []);

  const updateMenuPosition = (position) => {
    setMenuPosition(position);
    localStorage.setItem("menuPosition", position);
  };

  const updateButtonStyle = (style) => {
    setButtonStyle(style);
    localStorage.setItem("buttonStyle", style);
  };

  const updateMenuItems = (items) => {
    setMenuItems(items);
    localStorage.setItem("menuItems", JSON.stringify(items));
  };

  const resetLayout = () => {
    const defaultMenuItems = [
      { id: "home", label: "Ana Sayfa", path: "/", visible: true, order: 0 },
      { id: "employees", label: "Çalışanlar", path: "/employees", visible: true, order: 1 },
      { id: "appointments", label: "Randevu", path: "/appointments", visible: true, order: 2 },
      { id: "tasks", label: "Görevler", path: "/tasks", visible: true, order: 3 },
      { id: "location", label: "Şirket Konumu", path: "/location", visible: true, order: 4 },
      { id: "profile", label: "Profil", path: "/profile", visible: true, order: 5 },
    ];
    setMenuItems(defaultMenuItems);
    setMenuPosition("left");
    setButtonStyle("primary");
    localStorage.removeItem("menuPosition");
    localStorage.removeItem("buttonStyle");
    localStorage.removeItem("menuItems");
  };

  const value = {
    menuPosition,
    buttonStyle,
    menuItems,
    updateMenuPosition,
    updateButtonStyle,
    updateMenuItems,
    resetLayout,
  };

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
};

export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return context;
};

