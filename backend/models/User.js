const { DataTypes } = require("sequelize");
const sequelize = require("../database");
const bcrypt = require("bcryptjs");

const User = sequelize.define("User", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM("admin", "employee", "guest"),
    allowNull: false,
    defaultValue: "employee",
  },
});

// Şifreyi kaydetmeden önce hash'le
User.beforeCreate(async (user) => {
  user.password = await bcrypt.hash(user.password, 10);
});

// Şifreyi güncellemeden önce hash'le
User.beforeUpdate(async (user) => {
  if (user.changed("password")) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

// Şifre karşılaştırma metodu
User.prototype.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = User;