# Blood Bank Cloud Platform — API Endpoints & Contract

هذا الملف هو المرجع الرسمي لـ **Frontend & Backend** (الـ API Contract) ويطابق 100% الاتفاق العام واتفاق الواجهات وقاعدة البيانات.

- **Base URL (Local):** `http://127.0.0.1:8000`
- **Interactive Swagger Docs:** `http://127.0.0.1:8000/docs`
- **Data Format:** `application/json` (`snake_case`)
- **Authentication Header:** `Authorization: Bearer <access_token>`

---

## 1. Agreed Programmatic Values (القيم البرمجية المعتمدة)

| Field | Allowed Values |
|---|---|
| `institution_type` | `"hospital"`, `"blood_bank"` |
| `users.role` | `"hospital"`, `"blood_bank"`, `"admin"` |
| `blood_group` | `"A+"`, `"A-"`, `"B+"`, `"B-"`, `"AB+"`, `"AB-"`, `"O+"`, `"O-"` |
| `blood_component` | `"Whole Blood"`, `"Red Cells"`, `"Platelets"`, `"Plasma"` |
| `priority` | `"Normal"`, `"Urgent"`, `"Critical"` |
| `status` | `"Pending"`, `"Accepted"`, `"Rejected"`, `"Completed"`, `"Cancelled"` |
| `alert_type` | `"low_stock"`, `"urgent_request"`, `"status_change"` |

---

## 2. Demo Test Accounts (حسابات تجريبية للاختبار)

كلمة المرور الموحدة لجميع الحسابات التجريبية: **`password`**

| Role | Email | Institution | Notes |
|---|---|---|---|
| `admin` | `admin@bloodbank.local` | `null` | إدارة المؤسسات والمستخدمين والإحصائيات |
| `blood_bank` | `bank1@bloodbank.local` | Central Gaza Blood Bank (ID 1) | إدارة مخزون بنك 1 ومراجعة طلباته |
| `blood_bank` | `bank2@bloodbank.local` | Middle Area Blood Bank (ID 2) | لديه الطلب `#7` لاختبار رفض الكمية الزائدة عن المتاح |
| `hospital` | `hosp1@bloodbank.local` | Al-Amal Field Hospital (ID 5) | البحث، إنشاء طلبات، ومتابعة طلبات مستشفى 5 |
| `hospital` | `disabled@bloodbank.local` | Al-Amal Field Hospital (ID 5) | حساب معطّل لاختبار رفض الدخول (`403`) |

---

## 3. Complete Endpoints Reference

### A. System
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | التحقق من عمل الـ API والاتصال بقاعدة PostgreSQL |

**Response (`200`):**
```json
{ "status": "ok", "database": "connected" }
```

---

### B. Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | تسجيل الدخول وإصدار JWT Access Token |
| `GET` | `/api/auth/me` | Any Role | جلب بيانات المستخدم الحالي ودوره ومؤسسته |

**`POST /api/auth/login` — Request Body:**
```json
{
  "email": "hosp1@bloodbank.local",
  "password": "password"
}
```

**Response (`200`):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user": {
    "user_id": 6,
    "full_name": "Dr. Salma Abed (Demo)",
    "email": "hosp1@bloodbank.local",
    "role": "hospital",
    "institution_id": 5,
    "institution_name": "Al-Amal Field Hospital (Demo)",
    "institution_type": "hospital",
    "institution_location": "Gaza City"
  }
}
```

---

### C. Blood Inventory
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/inventory` | `hospital`, `blood_bank`, `admin` | عرض المخزون مع فلترة: `blood_group`, `blood_component`, `location`, `institution_id` |
| `GET` | `/api/inventory/{id}` | `hospital`, `blood_bank`, `admin` | تفاصيل سجل مخزون محدد |
| `POST` | `/api/inventory` | `blood_bank` | إضافة سجل مخزون جديد لبنك الدم الحالي (`201`) |
| `PUT` | `/api/inventory/{id}` | `blood_bank` (own only) | تعديل `total_quantity` و/أو `minimum_stock` (`200`) |
| `DELETE` | `/api/inventory/{id}` | `blood_bank` (own only) | حذف سجل مخزون غير مرتبط بطلبات (`204`) |

**Example Filter URL:** `GET /api/inventory?blood_group=O%2D&blood_component=Whole%20Blood&location=Gaza`

**`GET /api/inventory` — Response Item (`200`):**
```json
{
  "inventory_id": 15,
  "institution_id": 1,
  "institution_name": "Central Gaza Blood Bank (Demo)",
  "location": "Gaza City",
  "blood_group": "O-",
  "blood_component": "Whole Blood",
  "total_quantity": 8,
  "reserved_quantity": 3,
  "available_quantity": 5,
  "minimum_stock": 6,
  "is_low_stock": true,
  "last_updated": "2026-12-25T17:16:00"
}
```

**`POST /api/inventory` — Request Body:**
```json
{
  "blood_group": "A+",
  "blood_component": "Platelets",
  "total_quantity": 12,
  "minimum_stock": 4
}
```

**`PUT /api/inventory/{id}` — Request Body:**
```json
{
  "total_quantity": 25,
  "minimum_stock": 6
}
```

---

### D. Blood Requests
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/requests` | Any Role (scoped) | عرض طلبات المؤسسة الحالية (أو الكل للأدمن). يدعم `?status=` و `?priority=` |
| `GET` | `/api/requests/{id}` | Own Institution / Admin | تفاصيل طلب محدد |
| `POST` | `/api/requests` | `hospital` | إنشاء طلب جديد بحالة ابتدائية `Pending` (`201`) |
| `PATCH` | `/api/requests/{id}/status` | `hospital` / `blood_bank` | تغيير حالة الطلب وفق قواعد الدورة والمعاملات المغلقة (`200`) |
| `GET` | `/api/requests/{id}/history` | Own Institution / Admin | سجل تغييرات حالة الطلب مرتباً زمنياً |

**`POST /api/requests` — Request Body:**
```json
{
  "inventory_id": 1,
  "requested_quantity": 3,
  "priority": "Urgent"
}
```
> *ملاحظة:* الـ Backend يستخرج `hospital_id` و`requested_by` من التوكن تلقائياً، ويستخرج `blood_bank_id` من `inventory_id`.

**`PATCH /api/requests/{id}/status` — Request Body:**
```json
{
  "status": "Accepted"
}
```

**Allowed Transitions & Stock Effects:**
- `Pending → Accepted` (`blood_bank` only): يحجز الكمية (`reserved_quantity += qty`) داخل Transaction؛ يرجع `409` إذا المتاح غير كافٍ.
- `Pending → Rejected` (`blood_bank` only): يرفض بدون تعديل المخزون.
- `Pending → Cancelled` (`hospital` only): يلغي الطلب بدون تعديل المخزون.
- `Accepted → Completed` (`blood_bank` only): يخصم الكمية من `total_quantity` و`reserved_quantity`.
- `Accepted → Cancelled` (`blood_bank` only): يفك الحجز (`reserved_quantity -= qty`).

---

### E. Alerts
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/alerts` | Any Role (scoped) | عرض تنبيهات المؤسسة الحالية (`?unread_only=true` اختياري) |
| `PATCH` | `/api/alerts/{id}/read` | Own Institution / Admin | تعليم تنبيه كمقروء (`is_read = true`) |

---

### F. Dashboard
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/dashboard` | Any Role | إحصائيات ملخصة مخصصة حسب دور المستخدم (`hospital`, `blood_bank`, `admin`) |

---

### G. Institutions & Users (Admin Management)
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/institutions` | Any Role | قائمة المستشفيات وبنوك الدم (`?institution_type=blood_bank`) |
| `POST` | `/api/institutions` | `admin` | إضافة مؤسسة جديدة (`201`) |
| `PUT` | `/api/institutions/{id}` | `admin` | تعديل مؤسسة أو تفعيلها/تعطيلها (`200`) |
| `GET` | `/api/users` | `admin` | قائمة جميع المستخدمين (بدون `password_hash`) |
| `POST` | `/api/users` | `admin` | إنشاء حساب مستخدم جديد بكلمة مرور مشفرة (`201`) |
| `PUT` | `/api/users/{id}` | `admin` | تعديل بيانات/صلاحية/حالة مستخدم (`200`) |

---

## 4. Standard Error Format & HTTP Status Codes

جميع الأخطاء ترجع بصيغة FastAPI القياسية:
```json
{
  "detail": "Insufficient available stock: requested 5, available 3."
}
```

| Code | Meaning | Example |
|---|---|---|
| `200` | OK | نجاح القراءة أو التحديث |
| `201` | Created | نجاح إنشاء سجل مخزون أو طلب أو مستخدم |
| `204` | No Content | نجاح حذف سجل مخزون غير مستخدم |
| `400` | Bad Request | عدم إرسال حقول للتعديل أو عدم توافق الدور مع نوع المؤسسة |
| `401` | Unauthorized | توكن غير موجود أو منتهي أو كلمة مرور خطأ |
| `403` | Forbidden | محاولة تنفيذ عملية خارج الصلاحية أو على مؤسسة أخرى أو حساب معطّل |
| `404` | Not Found | المعرّف غير موجود |
| `409` | Conflict | كمية أكبر من المتاح، انتقال حالة غير مسموح، تكرار سجل مخزون أو إيميل، أو حذف مخزون مرتبط بطلبات |
| `422` | Validation Error | قيمة حقل غير صالحة (مثل فصيلة دم غير معروفة أو كمية سالبة) |
| `500` | Server Error | خطأ اتصال بقاعدة البيانات أو السيرفر |
