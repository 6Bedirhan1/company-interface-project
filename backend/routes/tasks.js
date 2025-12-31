const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const User = require("../models/User");
const { authenticate } = require("../middleware/auth");
const { Op } = require("sequelize");
const sequelize = require("../database");

// Tüm görevleri listele
router.get("/", authenticate, async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    let where = {};

    // Rol bazlı filtreleme
    if (req.user.role === "admin") {
      // Admin tüm görevleri görebilir
    } else {
      // Çalışan ve misafir sadece kendilerine atanan görevleri görebilir
      where.assignedToId = req.user.id;
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const tasks = await Task.findAll({
      where,
      include: [
        { model: User, as: "assignedTo", attributes: ["id", "name", "email"] },
        { model: User, as: "createdBy", attributes: ["id", "name", "email"] },
      ],
      order: [
        [sequelize.literal("CASE WHEN dueDate IS NULL THEN 1 ELSE 0 END"), "ASC"],
        ["dueDate", "ASC"],
        ["priority", "DESC"],
        ["createdAt", "DESC"],
      ],
    });

    res.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Görev detayı
router.get("/:id", authenticate, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        { model: User, as: "assignedTo", attributes: ["id", "name", "email"] },
        { model: User, as: "createdBy", attributes: ["id", "name", "email"] },
      ],
    });

    if (!task) {
      return res.status(404).json({ message: "Görev bulunamadı" });
    }

    // Erişim kontrolü
    if (
      req.user.role !== "admin" &&
      task.assignedToId !== req.user.id &&
      task.createdById !== req.user.id
    ) {
      return res.status(403).json({ message: "Bu görevi görüntüleme yetkiniz yok" });
    }

    res.json(task);
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Yeni görev oluştur (sadece admin)
router.post("/", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Sadece yöneticiler görev oluşturabilir" });
    }

    const { title, description, priority, status, dueDate, assignedToId } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Görev başlığı zorunludur" });
    }

    // Atanan kullanıcıyı kontrol et
    if (assignedToId) {
      const assignedUser = await User.findByPk(assignedToId);
      if (!assignedUser) {
        return res.status(400).json({ message: "Atanan kullanıcı bulunamadı" });
      }
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || "medium",
      status: status || "pending",
      dueDate,
      assignedToId,
      createdById: req.user.id,
    });

    const newTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: "assignedTo", attributes: ["id", "name", "email"] },
        { model: User, as: "createdBy", attributes: ["id", "name", "email"] },
      ],
    });

    res.status(201).json(newTask);
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Görev güncelle
router.put("/:id", authenticate, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Görev bulunamadı" });
    }

    // Erişim kontrolü
    if (req.user.role !== "admin" && task.assignedToId !== req.user.id) {
      return res.status(403).json({ message: "Bu görevi güncelleme yetkiniz yok" });
    }

    // Admin tüm alanları güncelleyebilir, diğerleri sadece durumu
    const updateData = req.user.role === "admin" ? req.body : { status: req.body.status };

    if (updateData.status && !["pending", "in_progress", "completed"].includes(updateData.status)) {
      return res.status(400).json({ message: "Geçersiz durum" });
    }

    await task.update(updateData);

    const updatedTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: "assignedTo", attributes: ["id", "name", "email"] },
        { model: User, as: "createdBy", attributes: ["id", "name", "email"] },
      ],
    });

    res.json(updatedTask);
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Görev sil (sadece admin)
router.delete("/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Bu işlem için yetkiniz yok" });
    }

    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Görev bulunamadı" });
    }

    await task.destroy();
    res.json({ message: "Görev silindi" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

module.exports = router;

