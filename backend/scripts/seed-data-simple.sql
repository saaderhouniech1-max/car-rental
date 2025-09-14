-- Nas Laan AI Platform - Simple Seed Data
-- This file contains sample data that matches the current database schema

-- Insert sample users (password: password123)
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, role, is_active, is_verified, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin@naslaan.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2', 'Admin', 'User', '+966501234567', 'admin', true, true, NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'moderator@naslaan.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2', 'Moderator', 'User', '+966501234568', 'moderator', true, true, NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'user1@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2', 'Ahmed', 'Al-Rashid', '+966501234569', 'user', true, true, NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'user2@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2', 'Fatima', 'Al-Zahra', '+966501234570', 'user', true, true, NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'user3@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2', 'Omar', 'Al-Hassan', '+966501234571', 'user', true, true, NOW());

-- Insert sample cars (simplified structure)
INSERT INTO cars (id, owner_id, brand, model, year, license_plate, color, fuel_type, transmission, seats, daily_rate, status, description, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440101', '550e8400-e29b-41d4-a716-446655440001', 'Toyota', 'Camry', 2022, 'ABC-1234', 'White', 'gasoline', 'automatic', 5, 150.00, 'available', 'Luxury sedan with premium features', NOW()),
('550e8400-e29b-41d4-a716-446655440102', '550e8400-e29b-41d4-a716-446655440001', 'Honda', 'CR-V', 2021, 'DEF-5678', 'Black', 'gasoline', 'automatic', 5, 180.00, 'available', 'Spacious SUV perfect for family trips', NOW()),
('550e8400-e29b-41d4-a716-446655440103', '550e8400-e29b-41d4-a716-446655440002', 'BMW', 'X5', 2023, 'GHI-9012', 'Blue', 'gasoline', 'automatic', 7, 300.00, 'available', 'Luxury SUV with advanced technology', NOW()),
('550e8400-e29b-41d4-a716-446655440104', '550e8400-e29b-41d4-a716-446655440002', 'Mercedes', 'C-Class', 2022, 'JKL-3456', 'Silver', 'gasoline', 'automatic', 5, 250.00, 'available', 'Elegant sedan with premium comfort', NOW()),
('550e8400-e29b-41d4-a716-446655440105', '550e8400-e29b-41d4-a716-446655440003', 'Nissan', 'Altima', 2021, 'MNO-7890', 'Red', 'gasoline', 'automatic', 5, 120.00, 'available', 'Reliable sedan for daily use', NOW());

-- Insert sample bookings (simplified structure)
INSERT INTO bookings (id, user_id, car_id, start_date, end_date, pickup_location, dropoff_location, total_amount, status, notes, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440101', '2024-02-01 10:00:00', '2024-02-03 18:00:00', 'Riyadh Airport', 'Riyadh Airport', 450.00, 'confirmed', 'Airport pickup needed', NOW()),
('550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440102', '2024-02-05 09:00:00', '2024-02-07 17:00:00', 'Jeddah Port', 'Jeddah Port', 540.00, 'confirmed', 'Business trip', NOW()),
('550e8400-e29b-41d4-a716-446655440203', '550e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440103', '2024-02-10 08:00:00', '2024-02-12 16:00:00', 'Dammam Airport', 'Dammam Airport', 900.00, 'pending', 'Luxury trip', NOW());

-- Insert sample payments (simplified structure)
INSERT INTO payments (id, booking_id, user_id, amount, currency, payment_method, transaction_id, status, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440003', 450.00, 'SAR', 'credit_card', 'txn_20240201_001', 'completed', NOW()),
('550e8400-e29b-41d4-a716-446655440302', '550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440004', 540.00, 'SAR', 'credit_card', 'txn_20240205_002', 'completed', NOW()),
('550e8400-e29b-41d4-a716-446655440303', '550e8400-e29b-41d4-a716-446655440203', '550e8400-e29b-41d4-a716-446655440005', 900.00, 'SAR', 'credit_card', 'txn_20240210_003', 'pending', NOW());

-- Insert sample reviews (simplified structure)
INSERT INTO reviews (id, booking_id, car_id, reviewer_id, rating, comment, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440101', '550e8400-e29b-41d4-a716-446655440003', 5, 'Excellent car and service! Very clean and comfortable.', NOW()),
('550e8400-e29b-41d4-a716-446655440402', '550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440102', '550e8400-e29b-41d4-a716-446655440004', 4, 'Great SUV, perfect for family trips. Highly recommended.', NOW());

-- Insert sample notifications (simplified structure)
INSERT INTO notifications (id, user_id, type, title, message, data, is_read, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440501', '550e8400-e29b-41d4-a716-446655440003', 'booking', 'Booking Confirmed', 'Your booking for Toyota Camry has been confirmed', '{"booking_id": "550e8400-e29b-41d4-a716-446655440201"}', false, NOW()),
('550e8400-e29b-41d4-a716-446655440502', '550e8400-e29b-41d4-a716-446655440004', 'payment', 'Payment Successful', 'Your payment of 540 SAR has been processed successfully', '{"payment_id": "550e8400-e29b-41d4-a716-446655440302"}', false, NOW()),
('550e8400-e29b-41d4-a716-446655440503', '550e8400-e29b-41d4-a716-446655440005', 'system', 'Welcome to Nas Laan', 'Welcome to our car rental platform! Enjoy your first booking.', '{}', false, NOW());

-- Insert sample maintenance records (simplified structure)
INSERT INTO maintenance (id, car_id, type, description, cost, status, created_at) VALUES
('550e8400-e29b-41d4-a716-446655440601', '550e8400-e29b-41d4-a716-446655440101', 'routine', 'Oil change and filter replacement', 200.00, 'completed', NOW()),
('550e8400-e29b-41d4-a716-446655440602', '550e8400-e29b-41d4-a716-446655440102', 'repair', 'Brake pad replacement', 500.00, 'scheduled', NOW()),
('550e8400-e29b-41d4-a716-446655440603', '550e8400-e29b-41d4-a716-446655440103', 'inspection', 'Annual safety inspection', 150.00, 'in_progress', NOW());
