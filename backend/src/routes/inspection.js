const express = require("express");
const db = require("../db");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/items", async (req, res) => {
  try {
    res.json(await db.asyncAll(`
      SELECT i.*, d.name as device_name, d.loc as device_loc
      FROM inspection_items i LEFT JOIN devices d ON d.id = i.device_id
      WHERE i.active=1 ORDER BY i.section, i.id
    `));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/items", authorize("admin", "manager"), async (req, res) => {
  try {
    const { item, section, device_id, reads = 0 } = req.body;
    if (!item) return res.status(400).json({ error: "نص البند مطلوب" });
    const r = await db.asyncRun("INSERT INTO inspection_items (item,section,device_id,reads) VALUES (?,?,?,?)", item, section || "عام", device_id || null, reads ? 1 : 0);
    res.status(201).json(await db.asyncGet("SELECT * FROM inspection_items WHERE id=?", r.lastID));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/items/:id", authorize("admin", "manager"), async (req, res) => {
  try {
    const { item, section, device_id, reads } = req.body;
    await db.asyncRun("UPDATE inspection_items SET item=?,section=?,device_id=?,reads=? WHERE id=?", item, section, device_id || null, reads ? 1 : 0, req.params.id);
    res.json(await db.asyncGet("SELECT * FROM inspection_items WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete("/items/:id", authorize("admin", "manager"), async (req, res) => {
  try {
    await db.asyncRun("UPDATE inspection_items SET active=0 WHERE id=?", req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/rounds/today", async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    let round = await db.asyncGet("SELECT * FROM inspection_rounds WHERE round_date=? ORDER BY id DESC LIMIT 1", today);

    if (!round) {
      const items = await db.asyncAll("SELECT * FROM inspection_items WHERE active=1");
      const r = await db.asyncRun("INSERT INTO inspection_rounds (round_date, created_by) VALUES (?,?)", today, req.user.id);
      const roundId = r.lastID;
      for (const i of items) {
        await db.asyncRun("INSERT INTO inspection_checks (round_id, item_id, done, ok) VALUES (?,?,0,1)", roundId, i.id);
      }
      round = await db.asyncGet("SELECT * FROM inspection_rounds WHERE id=?", roundId);
    }

    const checks = await db.asyncAll(`
      SELECT c.*, i.item, i.section, i.reads, i.device_id, d.name as device_name, d.loc as device_loc
      FROM inspection_checks c
      JOIN inspection_items i ON i.id = c.item_id
      LEFT JOIN devices d ON d.id = i.device_id
      WHERE c.round_id=? ORDER BY i.section, i.id
    `, round.id);

    res.json({ round, checks });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/rounds", async (req, res) => {
  try {
    const { date } = req.query;
    const sql = `SELECT r.*, u.name as approved_by_name FROM inspection_rounds r LEFT JOIN users u ON u.id = r.approved_by ${date ? "WHERE r.round_date=?" : ""} ORDER BY r.id DESC LIMIT 30`;
    res.json(await db.asyncAll(sql, ...(date ? [date] : [])));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/checks/:id", async (req, res) => {
  try {
    const { val, ok, done } = req.body;
    await db.asyncRun("UPDATE inspection_checks SET val=?, ok=?, done=? WHERE id=?", val ?? null, ok ? 1 : 0, done ? 1 : 0, req.params.id);
    res.json(await db.asyncGet("SELECT * FROM inspection_checks WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/rounds/:id/approve", authorize("admin", "manager"), async (req, res) => {
  try {
    await db.asyncRun("UPDATE inspection_rounds SET approved_by=?, approved_at=datetime('now') WHERE id=?", req.user.id, req.params.id);
    res.json(await db.asyncGet("SELECT * FROM inspection_rounds WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/devices", async (req, res) => {
  try { res.json(await db.asyncAll("SELECT * FROM devices ORDER BY id")); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/devices", authorize("admin", "manager"), async (req, res) => {
  try {
    const { name, loc, type = "محلل" } = req.body;
    if (!name) return res.status(400).json({ error: "اسم الجهاز مطلوب" });
    const r = await db.asyncRun("INSERT INTO devices (name,loc,type) VALUES (?,?,?)", name, loc, type);
    res.status(201).json(await db.asyncGet("SELECT * FROM devices WHERE id=?", r.lastID));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/devices/:id", authorize("admin", "manager"), async (req, res) => {
  try {
    const { name, loc, type } = req.body;
    await db.asyncRun("UPDATE devices SET name=?,loc=?,type=? WHERE id=?", name, loc, type, req.params.id);
    res.json(await db.asyncGet("SELECT * FROM devices WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete("/devices/:id", authorize("admin", "manager"), async (req, res) => {
  try {
    await db.asyncRun("UPDATE inspection_items SET device_id=NULL WHERE device_id=?", req.params.id);
    await db.asyncRun("DELETE FROM devices WHERE id=?", req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
