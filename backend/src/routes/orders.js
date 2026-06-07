const express = require("express");
const db = require("../db");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  try {
    const rows = await db.asyncAll(`
      SELECT o.*, u.name as by_name, a.name as approved_by_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.by_user
      LEFT JOIN users a ON a.id = o.approved_by
      ORDER BY o.id DESC
    `);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/", async (req, res) => {
  try {
    const { title, items_count = 0, total = 0 } = req.body;
    if (!title) return res.status(400).json({ error: "عنوان الطلب مطلوب" });
    const year = new Date().getFullYear();
    const last = await db.asyncGet("SELECT order_num FROM orders WHERE order_num LIKE ? ORDER BY id DESC LIMIT 1", `PO-${year}-%`);
    let seq = 1;
    if (last) seq = parseInt(last.order_num.split("-")[2], 10) + 1;
    const order_num = `PO-${year}-${String(seq).padStart(3, "0")}`;
    const r = await db.asyncRun(
      "INSERT INTO orders (order_num, title, items_count, total, by_user) VALUES (?,?,?,?,?)",
      order_num, title, items_count, total, req.user.id
    );
    res.status(201).json(await db.asyncGet("SELECT * FROM orders WHERE id=?", r.lastID));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/:id/approve", authorize("admin", "manager"), async (req, res) => {
  try {
    const order = await db.asyncGet("SELECT * FROM orders WHERE id=?", req.params.id);
    if (!order) return res.status(404).json({ error: "الطلب غير موجود" });
    if (order.status !== "بانتظار الاعتماد")
      return res.status(400).json({ error: "لا يمكن اعتماد هذا الطلب — حالته: " + order.status });
    await db.asyncRun(
      "UPDATE orders SET status='معتمد', approved_by=?, updated_at=datetime('now') WHERE id=?",
      req.user.id, req.params.id
    );
    res.json(await db.asyncGet("SELECT * FROM orders WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/:id/reject", authorize("admin", "manager"), async (req, res) => {
  try {
    const { reason } = req.body;
    await db.asyncRun(
      "UPDATE orders SET status='مرفوض', approved_by=?, reject_reason=?, updated_at=datetime('now') WHERE id=? AND status='بانتظار الاعتماد'",
      req.user.id, reason || null, req.params.id
    );
    res.json(await db.asyncGet("SELECT * FROM orders WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put("/:id/receive", authorize("admin", "manager"), async (req, res) => {
  try {
    await db.asyncRun(
      "UPDATE orders SET status='تم الاستلام', updated_at=datetime('now') WHERE id=? AND status='معتمد'",
      req.params.id
    );
    res.json(await db.asyncGet("SELECT * FROM orders WHERE id=?", req.params.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
