const express = require("express");
const bcrypt  = require("bcryptjs");
const db      = require("../db");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", authorize("admin"), async (req, res) => {
  try { res.json(await db.asyncAll("SELECT id,name,username,role,active,created_at FROM users ORDER BY id")); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/", authorize("admin"), async (req, res) => {
  try {
    const { name, username, password, role, active = 1 } = req.body;
    if (!name || !username || !password || !role)
      return res.status(400).json({ error: "جميع الحقول مطلوبة" });
    const exists = await db.asyncGet("SELECT id FROM users WHERE username=?", username);
    if (exists) return res.status(409).json({ error: "اسم المستخدم مستخدم بالفعل" });
    const r = await db.asyncRun(
      "INSERT INTO users (name,username,password,role,active) VALUES (?,?,?,?,?)",
      name, username, bcrypt.hashSync(password, 10), role, active ? 1 : 0
    );
    res.status(201).json({ id: r.lastID, name, username, role, active });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/:id/role", authorize("admin"), async (req, res) => {
  try {
    const { role } = req.body;
    if (!["admin", "manager", "tech"].includes(role))
      return res.status(400).json({ error: "دور غير صالح" });
    await db.asyncRun("UPDATE users SET role=? WHERE id=?", role, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/:id/active", authorize("admin"), async (req, res) => {
  try {
    const { active } = req.body;
    await db.asyncRun("UPDATE users SET active=? WHERE id=?", active ? 1 : 0, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete("/:id", authorize("admin"), async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id)
      return res.status(400).json({ error: "لا يمكنك حذف حسابك الخاص" });
    await db.asyncRun("DELETE FROM users WHERE id=?", req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
