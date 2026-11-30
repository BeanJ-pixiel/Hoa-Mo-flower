require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/user");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
    if (!password) throw new Error("Thiếu ADMIN_PASSWORD trong file .env");
  await User.findOneAndUpdate(
    { email },
    {
      fullname: "Quản trị viên",
      email,
      phone: "0900000000",
      password: await bcrypt.hash(password, 10),
      role: "admin",
    },
    { upsert: true, new: true },
  );
  console.log("Đã tạo/cập nhật admin:", email);
  await mongoose.disconnect();
})();