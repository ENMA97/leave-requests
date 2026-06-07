require("./db/seed"); // تشغيل الـ seed تلقائياً عند أول تشغيل

const express = require("express");
const cors    = require("cors");

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

// routes
app.use("/api/auth",        require("./routes/auth"));
app.use("/api/inventory",   require("./routes/inventory"));
app.use("/api/orders",      require("./routes/orders"));
app.use("/api/maintenance", require("./routes/maintenance"));
app.use("/api/inspection",  require("./routes/inspection"));
app.use("/api/users",       require("./routes/users"));
app.use("/api/reports",     require("./routes/reports"));

// health check
app.get("/api/health", (_, res) => res.json({ ok: true, time: new Date().toISOString() }));

// معالجة أخطاء غير متوقعة
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "خطأ داخلي في الخادم" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Lab API running on http://localhost:${PORT}`));
