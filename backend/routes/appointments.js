const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { authenticate } = require("../middleware/auth");
const { Op } = require("sequelize");

// Tüm randevuları listele
router.get("/", authenticate, async (req, res) => {
  try {
    let where = {};

    // Rol bazlı filtreleme
    if (req.user.role === "admin") {
      where.adminId = req.user.id;
    } else {
      where.userId = req.user.id;
    }

    const appointments = await Appointment.findAll({
      where,
      include: [
        { model: User, as: "requester", attributes: ["id", "name", "email"] },
        { model: User, as: "admin", attributes: ["id", "name", "email"] },
      ],
      order: [["date", "ASC"], ["time", "ASC"]],
    });

    res.json(appointments);
  } catch (error) {
    console.error("Get appointments error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Müsait saatleri getir (belirli bir tarih için)
router.get("/available", authenticate, async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: "Tarih gereklidir" });
    }

    // O tarihte alınmış randevuları bul
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const bookedAppointments = await Appointment.findAll({
      where: {
        date: {
          [Op.between]: [startDate, endDate],
        },
        status: {
          [Op.in]: ["pending", "approved"],
        },
      },
      attributes: ["time"],
    });

    const bookedTimes = bookedAppointments.map((apt) => apt.time);

    // Çalışma saatleri (09:00 - 17:00, 30 dakikalık aralıklarla)
    const workHours = [];
    for (let hour = 9; hour < 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
        workHours.push(timeString);
      }
    }

    // Müsait saatler
    const availableTimes = workHours.filter((time) => !bookedTimes.includes(time));

    res.json({ availableTimes, bookedTimes });
  } catch (error) {
    console.error("Get available times error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Yeni randevu oluştur (çalışan veya misafir)
router.post("/", authenticate, async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Yöneticiler randevu oluşturamaz" });
    }

    const { date, time, notes } = req.body;

    if (!date || !time) {
      return res.status(400).json({ message: "Tarih ve saat zorunludur" });
    }

    // Admin kullanıcısını bul
    const admin = await User.findOne({ where: { role: "admin" } });
    if (!admin) {
      return res.status(400).json({ message: "Yönetici bulunamadı" });
    }

    // Randevu çakışma kontrolü
    const appointmentDate = new Date(date);
    appointmentDate.setHours(0, 0, 0, 0);

    const existingAppointment = await Appointment.findOne({
      where: {
        date: {
          [Op.between]: [
            new Date(appointmentDate.setHours(0, 0, 0, 0)),
            new Date(appointmentDate.setHours(23, 59, 59, 999)),
          ],
        },
        time: time,
        status: {
          [Op.in]: ["pending", "approved"],
        },
      },
    });

    if (existingAppointment) {
      return res.status(400).json({ message: "Bu saat için randevu zaten mevcut" });
    }

    const appointment = await Appointment.create({
      date: appointmentDate,
      time,
      notes,
      userId: req.user.id,
      adminId: admin.id,
      status: "pending",
    });

    const newAppointment = await Appointment.findByPk(appointment.id, {
      include: [
        { model: User, as: "requester", attributes: ["id", "name", "email"] },
        { model: User, as: "admin", attributes: ["id", "name", "email"] },
      ],
    });

    res.status(201).json(newAppointment);
  } catch (error) {
    console.error("Create appointment error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Randevu durumunu güncelle (sadece admin)
router.put("/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Bu işlem için yetkiniz yok" });
    }

    const { status } = req.body;
    if (!["pending", "approved", "rejected", "completed"].includes(status)) {
      return res.status(400).json({ message: "Geçersiz durum" });
    }

    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Randevu bulunamadı" });
    }

    await appointment.update({ status });

    const updatedAppointment = await Appointment.findByPk(appointment.id, {
      include: [
        { model: User, as: "requester", attributes: ["id", "name", "email"] },
        { model: User, as: "admin", attributes: ["id", "name", "email"] },
      ],
    });

    res.json(updatedAppointment);
  } catch (error) {
    console.error("Update appointment error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Randevu sil
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Randevu bulunamadı" });
    }

    // Sadece randevu sahibi veya admin silebilir
    if (appointment.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Bu işlem için yetkiniz yok" });
    }

    await appointment.destroy();
    res.json({ message: "Randevu silindi" });
  } catch (error) {
    console.error("Delete appointment error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

module.exports = router;

