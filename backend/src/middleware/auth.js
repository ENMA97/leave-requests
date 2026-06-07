const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "lab-secret-change-in-production";

function authenticate(req, res, next) {
  const header = req.headers["authorization"] || "";
  const token  = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "غير مصرح — يرجى تسجيل الدخول" });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "الجلسة منتهية — يرجى تسجيل الدخول مجدداً" });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role))
      return res.status(403).json({ error: "ليس لديك صلاحية لهذا الإجراء" });
    next();
  };
}

module.exports = { authenticate, authorize, SECRET };
