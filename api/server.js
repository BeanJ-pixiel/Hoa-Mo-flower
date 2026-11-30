require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.send("API Hoa Mơ đang chạy!");
});

app.use("/api/auth", require("./routers/auth"));
app.use("/api/products", require("./routers/products"));
app.use("/api/upload", require("./routers/upload"));

// Bắt lỗi chưa xử lý (Express 5 tự chuyển lỗi của hàm async vào đây) và trả JSON thay vì trang HTML.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Lỗi máy chủ. Vui lòng thử lại sau." });
});

const PORT = process.env.PORT || 3000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Đã kết nối MongoDB");
    app.listen(PORT, () => console.log("Chạy tại http://localhost:" + PORT));
  })
  .catch((err) => console.error("Lỗi kết nối MongoDB:", err));
