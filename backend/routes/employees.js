const express = require("express");
const router = express.Router();
const Employee = require("../models/Employee");
const { authenticate } = require("../middleware/auth");
const { Op } = require("sequelize");
const sequelize = require("../database");

// Tüm çalışanları listele (herkes görebilir)
router.get("/", authenticate, async (req, res) => {
  try {
    const { search, department } = req.query;
    
    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { surname: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }
    if (department) {
      where.department = department;
    }

    const employees = await Employee.findAll({
      where,
      order: [["employeeId", "ASC"]],
    });

    res.json(employees);
  } catch (error) {
    console.error("Get employees error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Çalışan detayı
router.get("/:id", authenticate, async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Çalışan bulunamadı" });
    }
    res.json(employee);
  } catch (error) {
    console.error("Get employee error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Yeni çalışan ekle (sadece admin)
router.post("/", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Bu işlem için yetkiniz yok" });
    }

    const {
      employeeId,
      name,
      surname,
      photo,
      department,
      position,
      phone,
      email,
    } = req.body;

    if (!employeeId || !name || !surname || !department || !position || !email) {
      return res.status(400).json({ message: "Zorunlu alanlar eksik" });
    }

    // Email ve telefon normalize et (trim ve lowercase)
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone ? phone.trim() : null;

    // Çalışan ID kontrolü
    const existingEmployeeById = await Employee.findOne({
      where: { employeeId },
    });
    if (existingEmployeeById) {
      return res.status(400).json({ message: "Bu çalışan ID'si zaten kullanılıyor" });
    }

    // E-posta kontrolü (case-insensitive - büyük/küçük harf duyarsız)
    // Veritabanındaki tüm e-postaları normalize ederek kontrol et
    const allEmployees = await Employee.findAll({
      attributes: ['email'],
    });
    const existingEmail = allEmployees.find(
      emp => emp.email && emp.email.trim().toLowerCase() === normalizedEmail
    );
    if (existingEmail) {
      return res.status(400).json({ message: "Bu e-posta adresi zaten kullanılıyor" });
    }

    // Telefon kontrolü (eğer telefon varsa)
    // Telefon numaralarını normalize ederek kontrol et
    if (normalizedPhone) {
      const allEmployeesForPhone = await Employee.findAll({
        attributes: ['phone'],
        where: {
          phone: { [Op.ne]: null }
        }
      });
      const existingPhone = allEmployeesForPhone.find(
        emp => emp.phone && emp.phone.trim() === normalizedPhone
      );
      if (existingPhone) {
        return res.status(400).json({ message: "Bu telefon numarası zaten kullanılıyor" });
      }
    }

    const employee = await Employee.create({
      employeeId,
      name,
      surname,
      photo,
      department,
      position,
      phone: normalizedPhone,
      email: normalizedEmail,
    });

    res.status(201).json(employee);
  } catch (error) {
    console.error("Create employee error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Çalışan güncelle (sadece admin)
router.put("/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Bu işlem için yetkiniz yok" });
    }

    const employee = await Employee.findByPk(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Çalışan bulunamadı" });
    }

    const { employeeId, email, phone } = req.body;

    // Email ve telefon normalize et (trim ve lowercase)
    const normalizedEmail = email ? email.trim().toLowerCase() : employee.email;
    const normalizedPhone = phone ? phone.trim() : (phone === "" ? null : employee.phone);

    // Çalışan ID kontrolü (eğer değiştiriliyorsa)
    if (employeeId && employeeId !== employee.employeeId) {
      const existingEmployeeById = await Employee.findOne({
        where: { employeeId },
      });
      if (existingEmployeeById) {
        return res.status(400).json({ message: "Bu çalışan ID'si zaten kullanılıyor" });
      }
    }

    // E-posta kontrolü (eğer değiştiriliyorsa)
    if (email && normalizedEmail !== employee.email.trim().toLowerCase()) {
      const allEmployees = await Employee.findAll({
        attributes: ['email', 'id'],
        where: {
          id: { [Op.ne]: employee.id } // Mevcut çalışan hariç
        }
      });
      const existingEmail = allEmployees.find(
        emp => emp.email && emp.email.trim().toLowerCase() === normalizedEmail
      );
      if (existingEmail) {
        return res.status(400).json({ message: "Bu e-posta adresi zaten kullanılıyor" });
      }
    }

    // Telefon kontrolü (eğer değiştiriliyorsa ve telefon varsa)
    if (normalizedPhone && normalizedPhone !== (employee.phone ? employee.phone.trim() : null)) {
      const allEmployeesForPhone = await Employee.findAll({
        attributes: ['phone', 'id'],
        where: {
          phone: { [Op.ne]: null },
          id: { [Op.ne]: employee.id } // Mevcut çalışan hariç
        }
      });
      const existingPhone = allEmployeesForPhone.find(
        emp => emp.phone && emp.phone.trim() === normalizedPhone
      );
      if (existingPhone) {
        return res.status(400).json({ message: "Bu telefon numarası zaten kullanılıyor" });
      }
    }

    // Update işleminde normalize edilmiş email ve phone'u kullan
    const updateData = { ...req.body };
    if (email) {
      updateData.email = normalizedEmail;
    }
    if (phone !== undefined) {
      updateData.phone = normalizedPhone;
    }
    
    await employee.update(updateData);
    res.json(employee);
  } catch (error) {
    console.error("Update employee error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

// Çalışan sil (sadece admin)
router.delete("/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Bu işlem için yetkiniz yok" });
    }

    const employee = await Employee.findByPk(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Çalışan bulunamadı" });
    }

    await employee.destroy();
    res.json({ message: "Çalışan silindi" });
  } catch (error) {
    console.error("Delete employee error:", error);
    res.status(500).json({ message: "Sunucu hatası" });
  }
});

module.exports = router;

