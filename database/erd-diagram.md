# 🗄️ Nas Laan AI Platform - Database ERD Diagram

## 📊 Entity Relationship Diagram

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        string phone
        string avatar_url
        enum role
        boolean is_verified
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    CARS {
        uuid id PK
        uuid owner_id FK
        string brand
        string model
        int year
        string license_plate UK
        string vin UK
        string color
        enum fuel_type
        enum transmission
        int seats
        decimal daily_rate
        decimal hourly_rate
        text description
        jsonb features
        jsonb images
        decimal location_lat
        decimal location_lng
        text address
        enum status
        timestamp created_at
        timestamp updated_at
    }

    BOOKINGS {
        uuid id PK
        uuid user_id FK
        uuid car_id FK
        timestamp start_date
        timestamp end_date
        string pickup_location
        string dropoff_location
        decimal total_amount
        enum status
        enum payment_status
        text notes
        timestamp created_at
        timestamp updated_at
    }

    PAYMENTS {
        uuid id PK
        uuid booking_id FK
        uuid user_id FK
        decimal amount
        string currency
        enum payment_method
        string transaction_id
        enum status
        jsonb gateway_response
        timestamp created_at
    }

    REVIEWS {
        uuid id PK
        uuid booking_id FK
        uuid reviewer_id FK
        uuid car_id FK
        int rating
        text comment
        timestamp created_at
    }

    MAINTENANCE {
        uuid id PK
        uuid car_id FK
        enum type
        text description
        decimal cost
        timestamp start_date
        timestamp end_date
        enum status
        timestamp created_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        enum type
        string title
        text message
        boolean is_read
        jsonb data
        timestamp created_at
    }

    USERS ||--o{ CARS : "owns"
    USERS ||--o{ BOOKINGS : "makes"
    CARS ||--o{ BOOKINGS : "rented_in"
    BOOKINGS ||--o| PAYMENTS : "has"
    BOOKINGS ||--o| REVIEWS : "receives"
    USERS ||--o{ REVIEWS : "writes"
    CARS ||--o{ REVIEWS : "reviewed"
    CARS ||--o{ MAINTENANCE : "undergoes"
    USERS ||--o{ NOTIFICATIONS : "receives"
```

## 🔗 العلاقات الرئيسية

### 1. **USERS ↔ CARS** (One-to-Many)
- المستخدم يمكن أن يملك عدة سيارات
- السيارة تنتمي لمستخدم واحد فقط

### 2. **USERS ↔ BOOKINGS** (One-to-Many)
- المستخدم يمكن أن يقوم بعدة حجوزات
- الحجز ينتمي لمستخدم واحد فقط

### 3. **CARS ↔ BOOKINGS** (One-to-Many)
- السيارة يمكن أن تكون محجوزة عدة مرات
- الحجز ينتمي لسيارة واحدة فقط

### 4. **BOOKINGS ↔ PAYMENTS** (One-to-One)
- كل حجز له دفعة واحدة
- كل دفعة تنتمي لحجز واحد

### 5. **BOOKINGS ↔ REVIEWS** (One-to-One)
- كل حجز يمكن أن يحصل على تقييم واحد
- كل تقييم ينتمي لحجز واحد

## 📋 القيود والتحققات

### **USERS Table Constraints:**
```sql
-- Email must be unique and valid format
ALTER TABLE users ADD CONSTRAINT chk_email_format 
CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Phone must be valid format
ALTER TABLE users ADD CONSTRAINT chk_phone_format 
CHECK (phone ~* '^\+?[1-9]\d{1,14}$');

-- Role must be valid enum
ALTER TABLE users ADD CONSTRAINT chk_role 
CHECK (role IN ('user', 'admin', 'moderator'));
```

### **CARS Table Constraints:**
```sql
-- Year must be reasonable
ALTER TABLE cars ADD CONSTRAINT chk_year 
CHECK (year >= 1900 AND year <= EXTRACT(YEAR FROM CURRENT_DATE) + 1);

-- Daily rate must be positive
ALTER TABLE cars ADD CONSTRAINT chk_daily_rate 
CHECK (daily_rate > 0);

-- License plate must be unique
ALTER TABLE cars ADD CONSTRAINT uk_license_plate UNIQUE (license_plate);

-- VIN must be 17 characters if provided
ALTER TABLE cars ADD CONSTRAINT chk_vin_length 
CHECK (LENGTH(vin) = 17 OR vin IS NULL);
```

### **BOOKINGS Table Constraints:**
```sql
-- End date must be after start date
ALTER TABLE bookings ADD CONSTRAINT chk_booking_dates 
CHECK (end_date > start_date);

-- Total amount must be positive
ALTER TABLE bookings ADD CONSTRAINT chk_total_amount 
CHECK (total_amount > 0);

-- Prevent overlapping bookings for same car
CREATE UNIQUE INDEX idx_car_booking_overlap 
ON bookings (car_id) 
WHERE status IN ('pending', 'confirmed', 'active');
```

## 🎯 الفهارس المهمة للأداء

```sql
-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- Cars indexes
CREATE INDEX idx_cars_status ON cars(status);
CREATE INDEX idx_cars_location ON cars(location_lat, location_lng);
CREATE INDEX idx_cars_brand_model ON cars(brand, model);
CREATE INDEX idx_cars_owner ON cars(owner_id);

-- Bookings indexes
CREATE INDEX idx_bookings_dates ON bookings(start_date, end_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_car ON bookings(car_id);

-- Payments indexes
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_user ON payments(user_id);

-- Reviews indexes
CREATE INDEX idx_reviews_car ON reviews(car_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);

-- Notifications indexes
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_type ON notifications(type);
```

## 🔄 Triggers للبيانات التلقائية

```sql
-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON cars
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## 📊 إحصائيات قاعدة البيانات

| الجدول | السجلات المتوقعة | الحجم التقريبي |
|--------|------------------|----------------|
| USERS | 10,000 - 100,000 | 50 MB |
| CARS | 1,000 - 10,000 | 100 MB |
| BOOKINGS | 50,000 - 500,000 | 200 MB |
| PAYMENTS | 50,000 - 500,000 | 150 MB |
| REVIEWS | 25,000 - 250,000 | 75 MB |
| MAINTENANCE | 5,000 - 50,000 | 25 MB |
| NOTIFICATIONS | 100,000 - 1,000,000 | 300 MB |

**إجمالي الحجم المتوقع:** ~900 MB (قابل للتوسع)
