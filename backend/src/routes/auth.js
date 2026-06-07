const express = require("express");
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const db      = require("../db");
const { authenticate, SECRET } = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "اسم المستخدم وكلمة المرور مطلوبان" });

    const user = await db.asyncGet("SELECT * FROM users WHERE username=? AND active=1", username);
    if (!user || !bcrypt.compareSync(password, user.password))
      return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });

    const token = jwt.sign(
      { id: user.id, name: user.name, username: user.username, role: user.role },
      SECRET, { expiresIn: "12h" }
    );
    res.json({ token, user: { id: user.id, name: user.name, username: user.username, role: user.role } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await db.asyncGet("SELECT id,name,username,role,active FROM users WHERE id=?", req.user.id);
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/password", authenticate, async (req, res) => {
  try {
    const { current, next: newPass } = req.body;
    const user = await db.asyncGet("SELECT * FROM users WHERE id=?", req.user.id);
    if (!bcrypt.compareSync(current, user.password))
      return res.status(400).json({ error: "كلمة المرور الحالية غير صحيحة" });
    await db.asyncRun("UPDATE users SET password=? WHERE id=?", bcrypt.hashSync(newPass, 10), req.user.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
