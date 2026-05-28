-- ============================================================
-- LUXE CAR RENTAL SYSTEM — Complete Supabase Database Schema
-- ============================================================
-- Run this in the Supabase SQL Editor (supabase.com → SQL Editor)
-- This will create all tables, RLS policies, and storage buckets.
-- ============================================================


-- ============================================================
-- 1. USERS TABLE
-- ============================================================
-- Custom users table (NOT Supabase Auth — plain email/password login)
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',  -- 'user' or 'admin'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default admin account
INSERT INTO users (email, password, name, phone, role)
VALUES ('admin@luxe.com', 'admin123', 'Admin', '0000000000', 'admin')
ON CONFLICT (email) DO NOTHING;


-- ============================================================
-- 2. CARS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS cars (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,           -- e.g. 'SUV', 'Sedan', 'Hatchback', 'Luxury'
    base_price NUMERIC NOT NULL,      -- Daily rental price in ₹
    image_url TEXT,                    -- Public URL from Supabase Storage
    fuel_type TEXT NOT NULL,           -- e.g. 'Petrol', 'Diesel', 'Electric', 'Hybrid'
    transmission TEXT NOT NULL,        -- e.g. 'Manual', 'Automatic'
    seats INTEGER NOT NULL,            -- Number of seats
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ============================================================
-- 3. BOOKINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    car_id UUID REFERENCES cars(id) ON DELETE SET NULL,
    total_price NUMERIC NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',  -- 'confirmed' or 'cancelled'
    signature_url TEXT,                         -- Base64 signature data URL
    payment_method TEXT,                        -- e.g. 'razorpay', 'cash'
    billing_details JSONB,                      -- Full billing/document info (see note below)
    booking_reference TEXT,                     -- Custom ID like 'LUXE15032690AB'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- NOTE: billing_details JSONB contains:
-- {
--   "fullName": "...",
--   "altPhone": "...",
--   "state": "...",
--   "pincode": "...",
--   "country": "...",
--   "citizenship": "...",
--   "id_card_path": "id_cards/user_id/timestamp.jpg",
--   "license_path": "licenses/user_id/timestamp.jpg",
--   "payment_info": { razorpay_payment_id, razorpay_order_id, ... }
-- }


-- ============================================================
-- 4. SYSTEM SETTINGS TABLE (Single Row)
-- ============================================================
CREATE TABLE IF NOT EXISTS system_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tax_rate NUMERIC NOT NULL DEFAULT 18,
    insurance_basic NUMERIC NOT NULL DEFAULT 150,
    insurance_standard NUMERIC NOT NULL DEFAULT 300,
    insurance_premium NUMERIC NOT NULL DEFAULT 500,
    doorstep_fee NUMERIC NOT NULL DEFAULT 500,
    per_km_rate NUMERIC NOT NULL DEFAULT 15,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings row
INSERT INTO system_settings (tax_rate, insurance_basic, insurance_standard, insurance_premium, doorstep_fee, per_km_rate)
SELECT 18, 150, 300, 500, 500, 15
WHERE NOT EXISTS (SELECT 1 FROM system_settings);


-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- USERS: Allow all operations (app uses anon key with custom auth)
CREATE POLICY "Allow all access to users" ON users
    FOR ALL USING (true) WITH CHECK (true);

-- CARS: Anyone can read, insert, update, delete (admin checks are in frontend)
CREATE POLICY "Allow all access to cars" ON cars
    FOR ALL USING (true) WITH CHECK (true);

-- BOOKINGS: Anyone can read, insert, update (auth checks are in frontend)
CREATE POLICY "Allow all access to bookings" ON bookings
    FOR ALL USING (true) WITH CHECK (true);

-- SYSTEM SETTINGS: Anyone can read & update
CREATE POLICY "Allow all access to system_settings" ON system_settings
    FOR ALL USING (true) WITH CHECK (true);


-- ============================================================
-- 6. STORAGE BUCKETS
-- ============================================================
-- Create storage buckets (run these one at a time if needed)

-- Bucket for car images (uploaded by admin)
INSERT INTO storage.buckets (id, name, public)
VALUES ('car-images', 'car-images', true)
ON CONFLICT (id) DO NOTHING;

-- Bucket for booking documents (ID cards, driving licenses)
INSERT INTO storage.buckets (id, name, public)
VALUES ('booking-documents', 'booking-documents', true)
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- 7. STORAGE POLICIES (Allow public read + anon upload)
-- ============================================================

-- car-images: Allow anyone to upload and read
CREATE POLICY "Allow public uploads to car-images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'car-images');

CREATE POLICY "Allow public reads from car-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'car-images');

-- booking-documents: Allow anyone to upload and read
CREATE POLICY "Allow public uploads to booking-documents"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'booking-documents');

CREATE POLICY "Allow public reads from booking-documents"
ON storage.objects FOR SELECT
USING (bucket_id = 'booking-documents');


-- ============================================================
-- DONE! Your database is ready.
-- ============================================================
-- Next steps:
-- 1. Go to Supabase Dashboard → Settings → API
-- 2. Copy your Project URL and anon/public key
-- 3. Paste them into frontend/.env.local:
--    VITE_SUPABASE_URL=https://your-project.supabase.co
--    VITE_SUPABASE_ANON_KEY=your-anon-key
-- ============================================================
