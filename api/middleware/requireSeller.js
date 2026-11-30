// Dùng SAU requireAuth. Cho phép seller và admin.
module.exports = function requireSeller(req, res, next) {
  const user = req.user;
  const isAdmin = !!user && (user.email === process.env.ADMIN_EMAIL || user.role === "admin");
  const isSeller = !!user && user.role === "seller";
  if (!isAdmin && !isSeller)
    return res.status(403).json({ message: "Chỉ người bán mới có quyền thực hiện thao tác này." });
  req.isAdmin = isAdmin;
  next();
};