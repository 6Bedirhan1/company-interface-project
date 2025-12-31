const express = require("express");
const router = express.Router();
const CompanyLocation = require("../models/CompanyLocation");
const { authenticate } = require("../middleware/auth");

// Şirket konumunu getir
router.get("/", authenticate, async (req, res) => {
  try {
    const location = await CompanyLocation.findOne({
      where: { isActive: true },
    });

    if (!location) {
      return res.status(404).json({ message: "Şirket konumu bulunamadı" });
    }

    res.json(location);
  } catch (error) {
    console.error("Get location error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Şirket konumunu güncelle (sadece admin)
router.put("/", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Bu işlem için yetkiniz yok" });
    }

    const { name, address, latitude, longitude } = req.body;

    if (!name || !address || !latitude || !longitude) {
      return res.status(400).json({ message: "Tüm alanlar zorunludur" });
    }

    let location = await CompanyLocation.findOne({
      where: { isActive: true },
    });

    if (location) {
      await location.update({
        name,
        address,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      });
    } else {
      // Eğer aktif konum yoksa yeni oluştur
      location = await CompanyLocation.create({
        name,
        address,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        isActive: true,
      });
    }

    res.json(location);
  } catch (error) {
    console.error("Update location error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

module.exports = router;

