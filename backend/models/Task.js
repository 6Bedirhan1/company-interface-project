const { DataTypes } = require("sequelize");
const sequelize = require("../database");
const User = require("./User");

const Task = sequelize.define("Task", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  priority: {
    type: DataTypes.ENUM("low", "medium", "high"),
    allowNull: false,
    defaultValue: "medium",
  },
  status: {
    type: DataTypes.ENUM("pending", "in_progress", "completed"),
    allowNull: false,
    defaultValue: "pending",
  },
  dueDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

// İlişkiler
Task.belongsTo(User, { foreignKey: "assignedToId", as: "assignedTo" });
Task.belongsTo(User, { foreignKey: "createdById", as: "createdBy" });

module.exports = Task;

