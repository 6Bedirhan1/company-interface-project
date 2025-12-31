const { DataTypes } = require("sequelize");
const sequelize = require("../database");
const User = require("./User");

const Appointment = sequelize.define("Appointment", {
  date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  time: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("pending", "approved", "rejected", "completed"),
    allowNull: false,
    defaultValue: "pending",
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

// İlişkiler
Appointment.belongsTo(User, { foreignKey: "userId", as: "requester" });
Appointment.belongsTo(User, { foreignKey: "adminId", as: "admin" });

module.exports = Appointment;

