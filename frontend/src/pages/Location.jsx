import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getLocation, updateLocation } from "../services/authService";

function Location() {
  const { user } = useAuth();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  useEffect(() => {
    loadLocation();
  }, []);

  const loadLocation = async () => {
    try {
      const data = await getLocation();
      setLocation(data);
      setForm({
        name: data.name,
        address: data.address,
        latitude: data.latitude.toString(),
        longitude: data.longitude.toString(),
      });
    } catch (error) {
      console.error("Load location error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateLocation({
        name: form.name,
        address: form.address,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
      });

      setLocation(updated);
      setShowEditModal(false);
    } catch (error) {
      alert(error.message || "Hata oluştu");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!location) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <p className="text-gray-500">Şirket konumu bulunamadı</p>
      </div>
    );
  }

  // iframe ve yol tarifi URL'leri
  const mapSrc = `https://www.google.com/maps?q=${location.latitude},${location.longitude}&z=15&output=embed`;
  const directionUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Şirket Konumu
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            {location.name}
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            {location.address}
          </p>
        </div>

        {user.role === "admin" && (
          <button
            onClick={() => setShowEditModal(true)}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Konumu Düzenle
          </button>
        )}
      </div>

      {/* Harita (iframe) */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden border border-slate-100 dark:border-gray-700">
        <iframe
          title="Şirket Konumu"
          src={mapSrc}
          width="100%"
          height="600"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full"
        />
      </div>

      {/* Yol Tarifi */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-slate-100 dark:border-gray-700">
        <a
          href={directionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          Google Maps’te Yol Tarifi Al
        </a>
      </div>

      {/* Düzenleme Modal */}
      {showEditModal && user.role === "admin" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6 border border-slate-100 dark:border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              Şirket Konumunu Düzenle
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Şirket Adı
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Adres
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.latitude}
                    onChange={(e) =>
                      setForm({ ...form, latitude: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.longitude}
                    onChange={(e) =>
                      setForm({ ...form, longitude: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border rounded-md"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-md"
                >
                  Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Location;