-- Odox Smart Health CRM Database Schema Setup
-- Run this in your Supabase SQL Editor to prepare your database tables.

-- 1. Create Patients Table
CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    symptom TEXT NOT NULL,
    joined_date DATE NOT NULL DEFAULT CURRENT_DATE,
    last_visit DATE,
    medical_history TEXT[] DEFAULT '{}'::TEXT[]
);

-- 2. Create Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    patient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    time TEXT NOT NULL,
    source TEXT NOT NULL, -- 'google', 'practo', 'website', 'walk-in'
    status TEXT NOT NULL, -- 'confirmed', 'arrived', 'checked-out', 'cancelled'
    purpose TEXT NOT NULL,
    clinic_type TEXT NOT NULL -- 'dental', 'pediatric', 'general'
);

-- 3. Create Reminders Table
CREATE TABLE IF NOT EXISTS reminders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    trigger_type TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    condition TEXT NOT NULL,
    suggested_text TEXT NOT NULL,
    clinic_type TEXT NOT NULL -- 'dental', 'pediatric', 'general'
);

-- 4. Enable Public Read/Write Access (Disable RLS for easy connection)
-- Note: For security in production environments, you should enable RLS 
-- and define policies matching your auth structure.
ALTER TABLE patients DISABLE ROW LEVEL SECURITY;
ALTER TABLE appointments DISABLE ROW LEVEL SECURITY;
ALTER TABLE reminders DISABLE ROW LEVEL SECURITY;

-- 5. Add helpful indexes for query optimization
CREATE INDEX IF NOT EXISTS idx_appointments_clinic_type ON appointments(clinic_type);
CREATE INDEX IF NOT EXISTS idx_reminders_clinic_type ON reminders(clinic_type);
