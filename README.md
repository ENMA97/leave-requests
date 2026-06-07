# نظام إدارة عمليات المختبر — مجمع الأمل الطبي

نظام متكامل لإدارة مخزون المختبر، الطلبات، الصيانة، والجولات اليومية.

## البنية

```
├── backend/          Node.js + Express + SQLite
│   ├── src/
│   │   ├── index.js          نقطة دخول الخادم
│   │   ├── db/               قاعدة البيانات والـ schema والـ seed
│   │   ├── routes/           endpoints لكل وحدة
│   │   └── middleware/       المصادقة والتحقق من الصلاحيات
│   └── lab.db                قاعدة البيانات SQLite (تنشأ تلقائياً)
│
└── frontend/         React + Vite
    ├── src/
    │   ├── App.jsx           إدارة الجلسة والمصادقة
    │   ├── LoginPage.jsx     شاشة تسجيل الدخول
    │   ├── LabApp.jsx        التطبيق الرئيسي
    │   └── api.js            HTTP client لجميع الـ endpoints
    └── vite.config.js        proxy إلى الـ backend
```

## التشغيل

### Backend
```bash
cd backend
npm install
npm start          # يعمل على http://localhost:4000
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # يعمل على http://localhost:5173
```

## المستخدمون الافتراضيون

| اسم المستخدم | الدور        | كلمة المرور |
|-------------|--------------|-------------|
| nasser      | مدير النظام  | pass1234    |
| manager     | مدير المختبر | pass1234    |
| tech1       | فني (صباحي)  | pass1234    |
| tech2       | فني (مسائي)  | pass1234    |

## API Endpoints

| Method | Path | الوصف |
|--------|------|-------|
| POST | /api/auth/login | تسجيل الدخول + JWT |
| GET | /api/auth/me | بيانات المستخدم الحالي |
| GET | /api/inventory | قائمة المواد (مع فلتر وبحث) |
| POST | /api/inventory | إضافة صنف جديد |
| PUT | /api/inventory/:id | تعديل صنف |
| POST | /api/inventory/:id/move | صرف أو إضافة كمية |
| GET | /api/inventory/moves/log | سجل حركات المخزون |
| GET | /api/orders | الطلبات والمشتريات |
| POST | /api/orders | إنشاء طلب جديد |
| PUT | /api/orders/:id/approve | اعتماد طلب |
| PUT | /api/orders/:id/reject | رفض طلب |
| GET | /api/maintenance | سجل الصيانة |
| GET | /api/inspection/rounds/today | جولة اليوم (تنشأ تلقائياً) |
| PUT | /api/inspection/checks/:id | تحديث بند تشيك |
| POST | /api/inspection/rounds/:id/approve | اعتماد الجولة |
| GET | /api/users | إدارة المستخدمين |
| GET | /api/reports/dashboard | ملخص لوحة التحكم |