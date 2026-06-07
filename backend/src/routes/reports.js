const express = require("express");
const db = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/dashboard", async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const inv = await db.asyncAll("SELECT * FROM inventory");
    const dl = (exp) => Math.ceil((new Date(exp) - new Date(today)) / 86400000);

    const expiring90 = inv.filter((x) => { const d = dl(x.exp); return d >= 0 && d <= 90; }).length;
    const expiring30 = inv.filter((x) => { const d = dl(x.exp); return d >= 0 && d <= 30; }).length;
    const lowStock   = inv.filter((x) => x.qty <= x.min).length;

    const { n: openMaint }     = await db.asyncGet("SELECT COUNT(*) as n FROM maintenance WHERE status != 'مكتمل'");
    const { n: pendingOrders } = await db.asyncGet("SELECT COUNT(*) as n FROM orders WHERE status = 'بانتظار الاعتماد'");

    const todayRound = await db.asyncGet("SELECT * FROM inspection_rounds WHERE round_date=? ORDER BY id DESC LIMIT 1", today);
    let openFindings = 0, totalChecks = 0;
    if (todayRound) {
      const checks = await db.asyncAll("SELECT * FROM inspection_checks WHERE round_id=?", todayRound.id);
      totalChecks  = checks.length;
      openFindings = checks.filter((c) => c.done && !c.ok).length;
    }

    const catStats = await db.asyncAll("SELECT cat, COUNT(*) as count FROM inventory GROUP BY cat");
    const consumptionByMonth = await db.asyncAll(`
      SELECT strftime('%Y-%m', date) as month, i.cat,
             SUM(CASE WHEN type='issue' THEN amount ELSE 0 END) as consumed
      FROM inventory_moves m JOIN inventory i ON i.id = m.item_id
      WHERE date >= date('now', '-6 months')
      GROUP BY month, i.cat ORDER BY month
    `);

    res.json({ total: inv.length, expiring90, expiring30, lowStock, openMaint, pendingOrders, openFindings, totalChecks, catStats, consumptionByMonth });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/expiry", async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    res.json(await db.asyncAll(`
      SELECT *, CAST(julianday(exp) - julianday(?) AS INTEGER) as days_left
      FROM inventory WHERE exp <= date(?, '+90 days') ORDER BY exp
    `, today, today));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/low-stock", async (req, res) => {
  try { res.json(await db.asyncAll("SELECT * FROM inventory WHERE qty <= min ORDER BY (qty*1.0/min)")); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/moves-summary", async (req, res) => {
  try {
    res.json(await db.asyncAll(`
      SELECT strftime('%Y-%m', date) as month, i.cat,
             SUM(CASE WHEN type='issue' THEN amount ELSE 0 END) as issued,
             SUM(CASE WHEN type='add'   THEN amount ELSE 0 END) as added
      FROM inventory_moves m JOIN inventory i ON i.id = m.item_id
      GROUP BY month, i.cat ORDER BY month DESC LIMIT 100
    `));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
