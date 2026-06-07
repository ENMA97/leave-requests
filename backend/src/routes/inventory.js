const express = require("express");
const db = require("../db");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/moves/log", async (req, res) => {
  try {
    const rows = await db.asyncAll(`
      SELECT m.*, i.ar, i.name as item_name, i.unit, u.name as by_name
      FROM inventory_moves m
      JOIN inventory i ON i.id = m.item_id
      LEFT JOIN users u ON u.id = m.by_user
      ORDER BY m.id DESC LIMIT 500
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/", async (req, res) => {
  try {
    const { cat, q } = req.query;
    let sql = "SELECT * FROM inventory WHERE 1=1";
    const params = [];
    if (cat && cat !== "all") { sql += " AND cat=?"; params.push(cat); }
    if (q) { sql += " AND (ar LIKE ? OR name LIKE ?)"; params.push(`%${q}%`, `%${q}%`); }
    sql += " ORDER BY ar";
    const rows = await db.asyncAll(sql, ...params);
    res.json({ rows, total: rows.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/", authorize("admin", "manager"), async (req, res) => {
  try {
    const { name, ar, cat, brand = "-", qty, min, unit, exp, loc, lot } = req.body;
    if (!name || !ar || !cat || !exp) return res.status(400).json({ error: "حقول ناقصة" });
    const r = await db.asyncRun(
      "INSERT INTO inventory (name,ar,cat,brand,qty,min,unit,exp,loc,lot) VALUES (?,?,?,?,?,?,?,?,?,?)",
      name, ar, cat, brand, qty, min, unit, exp, loc, lot || null
    );
    res.status(201).json(await db.asyncGet("SELECT * FROM inventory WHERE id=?", r.lastID));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/:id", authorize("admin", "manager"), async (req, res) => {
  try {
    const { name, ar, cat, brand, qty, min, unit, exp, loc, lot } = req.body;
    await db.asyncRun(
      "UPDATE inventory SET name=?,ar=?,cat=?,brand=?,qty=?,min=?,unit=?,exp=?,loc=?,lot=?,updated_at=datetime('now') WHERE id=?",
      name, ar, cat, brand, qty, min, unit, exp, loc, lot || null, req.params.id
    );
    res.json(await db.asyncGet("SELECT * FROM inventory WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete("/:id", authorize("admin"), async (req, res) => {
  try {
    await db.asyncRun("DELETE FROM inventory WHERE id=?", req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/:id/move", async (req, res) => {
  try {
    const { type, amount, note } = req.body;
    if (!["issue", "add"].includes(type) || !amount || Number(amount) <= 0)
      return res.status(400).json({ error: "بيانات الحركة غير صحيحة" });

    const item = await db.asyncGet("SELECT * FROM inventory WHERE id=?", req.params.id);
    if (!item) return res.status(404).json({ error: "الصنف غير موجود" });

    const amt = Number(amount);
    if (type === "issue" && amt > item.qty)
      return res.status(400).json({ error: "الكمية المطلوبة أكبر من المتوفر" });

    const before = item.qty;
    const after  = type === "issue" ? Math.max(0, before - amt) : before + amt;

    await db.asyncRun("UPDATE inventory SET qty=?, updated_at=datetime('now') WHERE id=?", after, item.id);
    await db.asyncRun(
      "INSERT INTO inventory_moves (item_id, type, amount, before, after, note, by_user) VALUES (?,?,?,?,?,?,?)",
      item.id, type, amt, before, after, note || null, req.user.id
    );

    res.json({ item: await db.asyncGet("SELECT * FROM inventory WHERE id=?", item.id) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
