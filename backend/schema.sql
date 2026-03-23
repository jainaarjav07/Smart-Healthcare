-- MediCore PostgreSQL Schema
-- Run: psql -U postgres -d medicore -f schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Users table (base for all roles)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('patient', 'doctor', 'admin')),
    phone VARCHAR(20),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Doctors profile
CREATE TABLE IF NOT EXISTS doctors (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    specialty VARCHAR(100) NOT NULL,
    qualification VARCHAR(255),
    experience_years INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.0,
    review_count INTEGER DEFAULT 0,
    consultation_fee DECIMAL(10,2),
    is_available BOOLEAN DEFAULT true,
    bio TEXT,
    languages TEXT[],
    hospital VARCHAR(255),
    department VARCHAR(100),
    license_number VARCHAR(100)
);

-- Patients profile
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    date_of_birth DATE,
    blood_group VARCHAR(5),
    allergies TEXT[],
    chronic_conditions TEXT[],
    insurance_provider VARCHAR(255),
    insurance_id VARCHAR(100),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    emergency_contact_relation VARCHAR(50)
);

-- Appointments
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES users(id),
    doctor_id UUID NOT NULL REFERENCES users(id),
    date DATE NOT NULL,
    time TIME NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled','confirmed','in-progress','completed','cancelled','no-show')),
    type VARCHAR(20) DEFAULT 'in-person' CHECK (type IN ('in-person','video','phone')),
    reason TEXT NOT NULL,
    notes TEXT,
    diagnosis TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    cancelled_at TIMESTAMPTZ,
    UNIQUE(doctor_id, date, time)
);

-- EHR Records
CREATE TABLE IF NOT EXISTS ehr_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES users(id),
    appointment_id UUID REFERENCES appointments(id),
    doctor_id UUID NOT NULL REFERENCES users(id),
    date TIMESTAMPTZ DEFAULT NOW(),
    chief_complaint TEXT,
    diagnosis TEXT NOT NULL,
    icd_code VARCHAR(20),
    notes TEXT,
    bp VARCHAR(20),
    pulse INTEGER,
    temperature DECIMAL(4,1),
    weight DECIMAL(5,2),
    height DECIMAL(5,2),
    spo2 INTEGER,
    follow_up_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prescriptions
CREATE TABLE IF NOT EXISTS prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ehr_record_id UUID NOT NULL REFERENCES ehr_records(id) ON DELETE CASCADE,
    medication VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration VARCHAR(100),
    instructions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- EHR Audit Log
CREATE TABLE IF NOT EXISTS ehr_audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ehr_record_id UUID NOT NULL REFERENCES ehr_records(id),
    user_id UUID NOT NULL REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    ip_address INET,
    changes JSONB
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    type VARCHAR(20) DEFAULT 'info' CHECK (type IN ('info','success','warning','error','urgent')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Doctor availability / leave
CREATE TABLE IF NOT EXISTS doctor_availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    doctor_id UUID NOT NULL REFERENCES users(id),
    date DATE NOT NULL,
    is_available BOOLEAN DEFAULT true,
    start_time TIME DEFAULT '09:00',
    end_time TIME DEFAULT '17:00',
    reason VARCHAR(255),
    UNIQUE(doctor_id, date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_ehr_patient ON ehr_records(patient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Seed data
INSERT INTO users (id, name, email, password_hash, role, phone) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Alex Thompson', 'alex.thompson@email.com', '$2a$10$placeholder', 'patient', '+1-555-1001'),
    ('00000000-0000-0000-0000-000000000002', 'Jennifer Walsh', 'jennifer.walsh@email.com', '$2a$10$placeholder', 'patient', '+1-555-1003'),
    ('00000000-0000-0000-0000-000000000003', 'Dr. Sarah Mitchell', 'sarah.mitchell@medicore.com', '$2a$10$placeholder', 'doctor', '+1-555-0101'),
    ('00000000-0000-0000-0000-000000000004', 'Dr. James Chen', 'james.chen@medicore.com', '$2a$10$placeholder', 'doctor', '+1-555-0102'),
    ('00000000-0000-0000-0000-000000000005', 'Admin User', 'admin@medicore.com', '$2a$10$placeholder', 'admin', '+1-555-0000')
ON CONFLICT (email) DO NOTHING;

INSERT INTO patients (id, date_of_birth, blood_group, allergies, chronic_conditions, insurance_provider, insurance_id) VALUES
    ('00000000-0000-0000-0000-000000000001', '1990-05-15', 'O+', ARRAY['Penicillin', 'Sulfa drugs'], ARRAY['Hypertension', 'Type 2 Diabetes'], 'BlueCross BlueShield', 'BCB-2024-001'),
    ('00000000-0000-0000-0000-000000000002', '1985-11-22', 'A+', ARRAY['Latex'], ARRAY['Asthma'], 'Aetna', 'AET-2024-002')
ON CONFLICT (id) DO NOTHING;

INSERT INTO doctors (id, specialty, qualification, experience_years, rating, review_count, consultation_fee, is_available, bio, languages, hospital, department) VALUES
    ('00000000-0000-0000-0000-000000000003', 'Cardiology', 'MD, FACC', 12, 4.9, 284, 150.00, true, 'Board-certified cardiologist specializing in preventive cardiology.', ARRAY['English', 'Spanish'], 'MediCore General Hospital', 'Cardiology'),
    ('00000000-0000-0000-0000-000000000004', 'Neurology', 'MD, PhD', 15, 4.8, 312, 180.00, true, 'Neurologist with expertise in epilepsy and stroke.', ARRAY['English', 'Mandarin'], 'MediCore General Hospital', 'Neurology')
ON CONFLICT (id) DO NOTHING;
