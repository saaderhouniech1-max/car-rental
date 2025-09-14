# Nas Laan AI Platform - Backend API

## 🚀 نظرة عامة

هذا هو الجزء الخلفي (Backend) لمنصة "Nas Laan AI Platform" - نظام تأجير السيارات الذكي. تم تطويره باستخدام NestJS و TypeScript مع قاعدة بيانات PostgreSQL.

## ✨ الميزات الرئيسية

### 🔐 نظام المصادقة والتفويض
- تسجيل الدخول والخروج
- JWT tokens
- Role-based access control (Admin, Moderator, User)
- حماية كلمات المرور باستخدام bcryptjs

### 🚗 إدارة السيارات
- إضافة وتعديل وحذف السيارات
- البحث والتصفية المتقدمة
- إدارة حالة السيارة (متاحة، في الصيانة، محجوزة)
- صور ومعلومات تفصيلية

### 📅 نظام الحجوزات
- إنشاء وإدارة الحجوزات
- التحقق من التوفر
- إدارة حالة الحجز
- إلغاء الحجوزات

### 💳 نظام المدفوعات
- معالجة المدفوعات
- دعم Stripe
- إدارة المبالغ المستردة
- تتبع حالة الدفع

### ⭐ نظام التقييمات
- تقييم السيارات
- تقييم الخدمة
- إحصائيات التقييمات
- متوسط التقييمات

### 🔔 نظام الإشعارات
- إشعارات push
- إشعارات في التطبيق
- دعم Firebase Cloud Messaging
- إشعارات مخصصة

## 🛠️ التقنيات المستخدمة

- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT + Passport
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Caching**: Redis
- **Containerization**: Docker

## 📋 المتطلبات

- Docker & Docker Compose
- Node.js 18+
- npm أو yarn

## 🚀 التشغيل السريع

### باستخدام Docker (موصى به)

1. **استنساخ المشروع**:
```bash
git clone <repository-url>
cd nas-laan-platform/backend
```

2. **تشغيل المشروع**:
```bash
docker-compose -f docker-compose.dev.yml up --build -d
```

3. **الوصول إلى الخدمات**:
- **API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/docs
- **pgAdmin**: http://localhost:5050
- **Redis Commander**: http://localhost:8081

4. **إعداد البيانات التجريبية**:
```bash
docker-compose -f docker-compose.dev.yml exec api npm run setup:dev
```

5. **اختبار ميزات الذكاء الاصطناعي**:
```bash
docker-compose -f docker-compose.dev.yml exec api npm run test:ai
```

### التشغيل المحلي

1. **تثبيت التبعيات**:
```bash
npm install
```

2. **إعداد قاعدة البيانات**:
```bash
# تأكد من تشغيل PostgreSQL
# أنشئ قاعدة بيانات باسم 'naslaan'
```

3. **إعداد ملف البيئة**:
```bash
cp .env.example .env
# عدّل المتغيرات حسب إعداداتك
```

4. **تشغيل التطبيق**:
```bash
npm run start:dev
```

## 📚 API Endpoints

### المصادقة
- `POST /api/v1/auth/register` - تسجيل مستخدم جديد
- `POST /api/v1/auth/login` - تسجيل الدخول
- `POST /api/v1/auth/refresh` - تجديد token

### المستخدمين
- `GET /api/v1/users/profile` - الحصول على الملف الشخصي
- `PUT /api/v1/users/profile` - تحديث الملف الشخصي
- `GET /api/v1/users/admin/all` - جميع المستخدمين (Admin)

### السيارات
- `GET /api/v1/cars` - قائمة السيارات
- `GET /api/v1/cars/:id` - تفاصيل السيارة
- `POST /api/v1/cars` - إضافة سيارة جديدة (Admin)
- `PUT /api/v1/cars/:id` - تحديث السيارة (Admin)
- `DELETE /api/v1/cars/:id` - حذف السيارة (Admin)

### الحجوزات
- `GET /api/v1/bookings` - قائمة الحجوزات
- `POST /api/v1/bookings` - إنشاء حجز جديد
- `GET /api/v1/bookings/:id` - تفاصيل الحجز
- `PUT /api/v1/bookings/:id` - تحديث الحجز
- `DELETE /api/v1/bookings/:id` - إلغاء الحجز

### المدفوعات
- `POST /api/v1/payments` - إنشاء دفعة
- `GET /api/v1/payments/:id` - تفاصيل الدفعة
- `POST /api/v1/payments/:id/refund` - استرداد الدفعة

### التقييمات
- `GET /api/v1/reviews` - قائمة التقييمات
- `POST /api/v1/reviews` - إضافة تقييم جديد
- `GET /api/v1/reviews/car/:carId` - تقييمات سيارة معينة

### الإشعارات
- `GET /api/v1/notifications` - قائمة الإشعارات

### 🤖 الذكاء الاصطناعي
- `POST /api/v1/ai/recommendations` - الحصول على توصيات السيارات الذكية
- `POST /api/v1/ai/assistant/query` - التواصل مع المساعد الذكي
- `POST /api/v1/ai/assistant/trip-planning` - تخطيط رحلة ذكي
- `GET /api/v1/ai/predictions/demand/:carId` - التنبؤ بالطلب على السيارة
- `GET /api/v1/ai/optimization/pricing/:carId` - تحسين أسعار السيارات
- `GET /api/v1/ai/predictions/maintenance/:carId` - التنبؤ بمواعيد الصيانة
- `GET /api/v1/ai/analytics/user-preferences` - تحليل تفضيلات المستخدم
- `GET /api/v1/ai/analytics/market-insights` - رؤى السوق والتحليلات
- `POST /api/v1/notifications/mark-read` - تحديد الإشعار كمقروء
- `POST /api/v1/notifications/register-device` - تسجيل جهاز للإشعارات

## 🔧 التكوين

### متغيرات البيئة

أنشئ ملف `.env` مع المتغيرات التالية:

```env
# Database
DB_HOST=db
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=naslaan

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# Application
NODE_ENV=development
PORT=3001
```

## 🧪 الاختبارات

```bash
# تشغيل الاختبارات
npm run test

# تشغيل الاختبارات مع التغطية
npm run test:cov

# تشغيل اختبارات e2e
npm run test:e2e
```

## 📦 النشر

### باستخدام Docker

```bash
# بناء صورة الإنتاج
docker build -t nas-laan-backend .

# تشغيل الحاوية
docker run -p 3001:3001 nas-laan-backend
```

### النشر على AWS

1. **إعداد ECS Cluster**
2. **إنشاء Task Definition**
3. **تشغيل Service**

## 🤝 المساهمة

1. Fork المشروع
2. أنشئ branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push إلى Branch (`git push origin feature/amazing-feature`)
5. أنشئ Pull Request

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT.

## 📞 الدعم

للدعم والاستفسارات، يرجى التواصل مع فريق التطوير.

---

**تم تطوير هذا المشروع بواسطة فريق Nas Laan AI Platform** 🚗✨
