-- ایجاد پایگاه داده (اگر وجود ندارد)
-- این خط را جداگانه اجرا کن: psql -U postgres -c "CREATE DATABASE travela_db;"

-- اتصال به پایگاه داده
\c travela_db;

-- جدول کاربران
CREATE TABLE IF NOT EXISTS "Users" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "fullName" VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    phone VARCHAR(20),
    avatar VARCHAR(255) DEFAULT 'default-avatar.png',
    "isActive" BOOLEAN DEFAULT TRUE,
    status VARCHAR(20) DEFAULT 'pending',
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- جدول تورها
CREATE TABLE IF NOT EXISTS "Tours" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    "discountPrice" DECIMAL(10,2),
    duration INTEGER,
    "maxPeople" INTEGER DEFAULT 10,
    "availableSeats" INTEGER DEFAULT 10,
    image VARCHAR(255) DEFAULT 'default-tour.jpg',
    gallery TEXT[] DEFAULT '{}',
    location VARCHAR(255),
    category VARCHAR(100) DEFAULT 'international',
    "tourType" VARCHAR(50) DEFAULT 'closed-package',
    rating FLOAT DEFAULT 0,
    "reviewsCount" INTEGER DEFAULT 0,
    "isActive" BOOLEAN DEFAULT TRUE,
    "startDate" DATE,
    "endDate" DATE,
    origin VARCHAR(255),
    destination VARCHAR(255),
    "childDiscount" BOOLEAN DEFAULT TRUE,
    "minCapacity" INTEGER DEFAULT 1,
    "maxCapacity" INTEGER DEFAULT 10,
    "cancellationEnabled" BOOLEAN DEFAULT FALSE,
    "cancellationDeadline" INTEGER,
    "cancellationFeePercent" FLOAT DEFAULT 0,
    status VARCHAR(20) DEFAULT 'draft',
    "transportType" VARCHAR(20),
    "transportId" UUID,
    "hotelId" UUID,
    "hotelName" VARCHAR(255),
    "hotelType" VARCHAR(50),
    "insuranceId" UUID,
    leaders UUID[] DEFAULT '{}',
    "customizableItems" TEXT[] DEFAULT '{}',
    amenities TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- جدول رزروها
CREATE TABLE IF NOT EXISTS "Bookings" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "bookingNumber" VARCHAR(50) NOT NULL UNIQUE,
    "userId" UUID REFERENCES "Users"(id) ON DELETE SET NULL,
    "tourId" UUID REFERENCES "Tours"(id) ON DELETE CASCADE,
    "guestEmail" VARCHAR(255),
    "guestName" VARCHAR(255),
    "guestPhone" VARCHAR(20),
    "numberOfPeople" INTEGER NOT NULL,
    "totalPrice" DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    "paymentStatus" VARCHAR(20) DEFAULT 'pending',
    "bookingDate" DATE DEFAULT CURRENT_DATE,
    "specialRequests" TEXT,
    "isGuest" BOOLEAN DEFAULT FALSE,
    "paymentMethod" VARCHAR(50),
    "transactionId" VARCHAR(255),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- جدول وسایل نقلیه
CREATE TABLE IF NOT EXISTS "Transports" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) NOT NULL,
    name VARCHAR(255) NOT NULL,
    origin VARCHAR(255),
    destination VARCHAR(255),
    "departureDate" TIMESTAMP,
    "arrivalDate" TIMESTAMP,
    "economyPrice" DECIMAL(10,2),
    "businessPrice" DECIMAL(10,2),
    capacity INTEGER,
    "availableSeats" INTEGER,
    "trainType" VARCHAR(20),
    "compartmentCount" INTEGER,
    "compartmentCapacity" INTEGER,
    "bedPrice" DECIMAL(10,2),
    "busType" VARCHAR(50),
    "planeType" VARCHAR(50),
    "carModel" VARCHAR(100),
    "driverName" VARCHAR(255),
    "serviceType" VARCHAR(20),
    "rentType" VARCHAR(20),
    "driverStatus" VARCHAR(20) DEFAULT 'waiting',
    "modelYear" VARCHAR(10),
    "appointmentDate" TIMESTAMP,
    amenities TEXT,
    description TEXT,
    insurance VARCHAR(50),
    status VARCHAR(20) DEFAULT 'draft',
    "isPublished" BOOLEAN DEFAULT FALSE,
    source VARCHAR(20) DEFAULT 'manual',
    "apiId" VARCHAR(255),
    "singleCapacity" INTEGER,
    "seatPrice" DECIMAL(10,2),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- جدول بیمه
CREATE TABLE IF NOT EXISTS "Insurances" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    "coverageType" VARCHAR(50),
    "coverageLevel" VARCHAR(50),
    price DECIMAL(10,2),
    franchise FLOAT DEFAULT 0,
    duration INTEGER,
    region VARCHAR(50),
    description TEXT,
    status VARCHAR(20) DEFAULT 'draft',
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- جدول تیکت‌ها
CREATE TABLE IF NOT EXISTS "Tickets" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium',
    status VARCHAR(20) DEFAULT 'open',
    "userId" UUID REFERENCES "Users"(id),
    "adminReply" TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ایجاد کاربر ادمین پیش‌فرض
-- رمز: @Dmin110
INSERT INTO "Users" ("fullName", email, password, role, status, "isActive")
VALUES (
    'مدیر سیستم',
    'admin@travela.com',
    '$2b$10$nUjM.gs9oSatc0R3BJYO8eV/SXzu/BUEDSEMj9IdDb/nLjETq/ZmS',
    'admin',
    'approved',
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- ایجاد ایندکس‌ها
CREATE INDEX IF NOT EXISTS idx_users_email ON "Users"(email);
CREATE INDEX IF NOT EXISTS idx_users_status ON "Users"(status);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON "Bookings"("userId");
CREATE INDEX IF NOT EXISTS idx_bookings_tour_id ON "Bookings"("tourId");
CREATE INDEX IF NOT EXISTS idx_bookings_status ON "Bookings"(status);
CREATE INDEX IF NOT EXISTS idx_tours_status ON "Tours"(status);
CREATE INDEX IF NOT EXISTS idx_transports_type ON "Transports"(type);
CREATE INDEX IF NOT EXISTS idx_transports_status ON "Transports"(status);