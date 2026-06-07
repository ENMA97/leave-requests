const express = require("express");
const db = require("../db");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  try { res.json(await db.asyncAll("SELECT * FROM maintenance ORDER BY id DESC")); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/", authorize("admin", "manager"), async (req, res) => {
  try {
    const { eq, type, status = "مجدول", date, next, tech, cost = 0, notes } = req.body;
    if (!eq || !type || !date) return res.status(400).json({ error: "حقول ناقصة" });
    const r = await db.asyncRun(
      "INSERT INTO maintenance (eq,type,status,date,next,tech,cost,notes) VALUES (?,?,?,?,?,?,?,?)",
      eq, type, status, date, next || null, tech || null, cost, notes || null
    );
    res.status(201).json(await db.asyncGet("SELECT * FROM maintenance WHERE id=?", r.lastID));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/:id", authorize("admin", "manager"), async (req, res) => {
  try {
    const { eq, type, status, date, next, tech, cost, notes } = req.body;
    await db.asyncRun(
      "UPDATE maintenance SET eq=?,type=?,status=?,date=?,next=?,tech=?,cost=?,notes=? WHERE id=?",
      eq, type, status, date, next || null, tech || null, cost, notes || null, req.params.id
    );
    res.json(await db.asyncGet("SELECT * FROM maintenance WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
