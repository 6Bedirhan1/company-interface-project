const express = require("express");
const cors = require("cors");

const sequelize = require("./database");
const User = require("./models/User");
const Employee = require("./models/Employee");
const Appointment = require("./models/Appointment");
const Task = require("./models/Task");
const CompanyLocation = require("./models/CompanyLocation");

const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employees");
const appointmentRoutes = require("./routes/appointments");
const taskRoutes = require("./routes/tasks");
const locationRoutes = require("./routes/location");

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/location", locationRoutes);

app.get("/", (req, res) => {
  res.send("Backend çalışıyor 🚀");
});

// Veritabanı senkronizasyonu
sequelize.sync({ force: false }).then(() => {
  console.log("Veritabanı senkronize edildi");
  
  // Varsayılan şirket konumu oluştur (eğer yoksa)
  CompanyLocation.findOrCreate({
    where: { isActive: true },
    defaults: {
      name: "Ana Şirket Merkezi",
      address: "İstanbul, Türkiye",
      latitude: 41.0082,
      longitude: 28.9784,
      isActive: true,
    },
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server çalışıyor: http://localhost:${PORT}`);
});