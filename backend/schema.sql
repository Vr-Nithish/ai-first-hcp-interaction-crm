-- Raw SQL schema migration for AI-First CRM HCP Interaction Module

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'Medical Representative',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create HCPs Table
CREATE TABLE IF NOT EXISTS hcps (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    title VARCHAR(100),
    specialty VARCHAR(100) NOT NULL,
    hospital VARCHAR(150) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(50),
    segment VARCHAR(10) DEFAULT 'B',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Products Table
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    therapeutic_area VARCHAR(100),
    description TEXT
);

-- 4. Create Interactions Table
CREATE TABLE IF NOT EXISTS interactions (
    id VARCHAR(50) PRIMARY KEY,
    hcp_id VARCHAR(50) REFERENCES hcps(id) ON DELETE CASCADE,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    duration INTEGER DEFAULT 20,
    summary TEXT NOT NULL,
    sentiment VARCHAR(20) DEFAULT 'neutral',
    outcomes TEXT,
    followup_actions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Create Materials Shared Table
CREATE TABLE IF NOT EXISTS materials_shared (
    id SERIAL PRIMARY KEY,
    interaction_id VARCHAR(50) REFERENCES interactions(id) ON DELETE CASCADE,
    material_name VARCHAR(200) NOT NULL
);

-- 6. Create Samples Distributed Table
CREATE TABLE IF NOT EXISTS samples_distributed (
    id SERIAL PRIMARY KEY,
    interaction_id VARCHAR(50) REFERENCES interactions(id) ON DELETE CASCADE,
    product_id VARCHAR(50) REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(150) NOT NULL,
    quantity INTEGER DEFAULT 1
);

-- 7. Create Followups Table
CREATE TABLE IF NOT EXISTS followups (
    id VARCHAR(50) PRIMARY KEY,
    interaction_id VARCHAR(50) REFERENCES interactions(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    due_date DATE,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Create Interaction History Log Table
CREATE TABLE IF NOT EXISTS interaction_history (
    id SERIAL PRIMARY KEY,
    hcp_id VARCHAR(50) REFERENCES hcps(id) ON DELETE CASCADE,
    action_type VARCHAR(100),
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details TEXT
);

-- --- SEED DATA ---

-- Seed initial Users
INSERT INTO users (id, name, email, role) VALUES
('rep-1', 'Nithish', 'nithishsingh2004@gmail.com', 'Medical Representative')
ON CONFLICT (id) DO NOTHING;

-- Seed initial HCPs
INSERT INTO hcps (id, name, title, specialty, hospital, email, phone, segment) VALUES
('hcp-1', 'Dr. Evelyn Martinez', 'Chief of Cardiology', 'Cardiovascular Disease', 'St. Jude Heart Institute', 'evelyn.martinez@stjude.org', '(555) 019-2831', 'A'),
('hcp-2', 'Dr. Aris Vance', 'Senior Oncologist', 'Oncology & Hematology', 'MD Anderson Oncology Center', 'a.vance@mdanderson.org', '(555) 014-9988', 'A'),
('hcp-3', 'Dr. Sarah Jenkins', 'Associate Professor', 'Pediatrics', 'Apollo Children Hospital', 'sarah.jenkins@apollo.edu', '(555) 012-7474', 'B')
ON CONFLICT (id) DO NOTHING;

-- Seed clinical Products
INSERT INTO products (id, name, therapeutic_area, description) VALUES
('prod-1', 'Repatha 140mg/mL Syringe', 'Cardiovascular', 'Evolocumab monoclonal antibody to lower high cholesterol levels.'),
('prod-2', 'Keytruda 100mg Vial', 'Oncology', 'Pembrolizumab immunotherapy for cancer treatment.'),
('prod-3', 'Pediatric Vaccine Infanrix', 'Pediatrics', 'Combined DTaP, Hepatitis B and IPV infant vaccine.')
ON CONFLICT (id) DO NOTHING;
