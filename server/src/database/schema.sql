-- ==========================================
-- ITR FILING PLATFORM - DATABASE SCHEMA
-- Supabase PostgreSQL
-- ==========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. PROFILES (extends Supabase auth.users)
-- ==========================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'ca_partner', 'tax_associate', 'client')),
  firm_name TEXT,
  firm_id UUID,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 2. CLIENTS
-- ==========================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  pan TEXT UNIQUE,
  aadhaar TEXT,
  email TEXT,
  phone TEXT,
  dob DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  type TEXT DEFAULT 'individual' CHECK (type IN ('individual', 'huf', 'company', 'firm', 'trust', 'aop')),
  father_name TEXT,
  address JSONB,
  bank_details JSONB,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 3. FILINGS
-- ==========================================
CREATE TABLE filings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  assessment_year TEXT NOT NULL DEFAULT '2026-27',
  financial_year TEXT,
  itr_form TEXT NOT NULL DEFAULT 'ITR-1' CHECK (itr_form IN ('ITR-1', 'ITR-2', 'ITR-3', 'ITR-4', 'ITR-5', 'ITR-6', 'ITR-7')),
  regime TEXT NOT NULL DEFAULT 'new_regime' CHECK (regime IN ('old_regime', 'new_regime')),
  filing_mode TEXT DEFAULT 'standard' CHECK (filing_mode IN ('standard', 'ai_assisted')),
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'under_review', 'approved', 'filed', 'rejected')),
  income_data JSONB,
  deduction_data JSONB,
  tax_computation JSONB,
  generated_json JSONB,
  json_generated_at TIMESTAMPTZ,
  json_generated_by UUID REFERENCES profiles(id),
  filed_at TIMESTAMPTZ,
  acknowledgment_number TEXT,
  assigned_to UUID REFERENCES profiles(id),
  created_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 4. DOCUMENTS
-- ==========================================
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filing_id UUID REFERENCES filings(id) ON DELETE SET NULL,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN (
    'form_16', 'ais', 'form_26as', 'salary_slip', 'bank_statement',
    'broker_statement', 'capital_gains', 'home_loan_certificate',
    'rent_receipt', 'donation_proof', 'business_financials', 'gst_report', 'other'
  )),
  file_name TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  storage_path TEXT NOT NULL,
  pan TEXT,
  assessment_year TEXT DEFAULT '2026-27',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'processed', 'failed')),
  extracted_data JSONB,
  extraction_confidence DECIMAL(5,2),
  version INTEGER DEFAULT 1,
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 5. COMPUTATIONS
-- ==========================================
CREATE TABLE computations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filing_id UUID NOT NULL REFERENCES filings(id) ON DELETE CASCADE,
  regime TEXT NOT NULL,
  income_data JSONB NOT NULL,
  deduction_data JSONB,
  computation_result JSONB NOT NULL,
  computed_at TIMESTAMPTZ DEFAULT NOW(),
  computed_by UUID REFERENCES profiles(id),
  version INTEGER DEFAULT 1,
  UNIQUE(filing_id, regime)
);

-- ==========================================
-- 6. VALIDATION ALERTS
-- ==========================================
CREATE TABLE validation_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filing_id UUID NOT NULL REFERENCES filings(id) ON DELETE CASCADE,
  severity TEXT NOT NULL CHECK (severity IN ('error', 'warning', 'info')),
  section TEXT NOT NULL,
  message TEXT NOT NULL,
  recommendation TEXT,
  is_resolved BOOLEAN DEFAULT false,
  resolved_by UUID REFERENCES profiles(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 7. AIS MISMATCHES
-- ==========================================
CREATE TABLE ais_mismatches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filing_id UUID NOT NULL REFERENCES filings(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  source TEXT NOT NULL,
  ais_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  declared_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  difference DECIMAL(15,2) NOT NULL DEFAULT 0,
  status TEXT CHECK (status IN ('matched', 'mismatch', 'missing', 'resolved')),
  deductor TEXT,
  resolution_notes TEXT,
  resolved_by UUID REFERENCES profiles(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 8. AI INTERACTIONS
-- ==========================================
CREATE TABLE ai_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  filing_id UUID REFERENCES filings(id),
  query TEXT NOT NULL,
  response TEXT,
  template_id TEXT,
  tokens_used INTEGER DEFAULT 0,
  feedback TEXT CHECK (feedback IN ('helpful', 'not_helpful', NULL)),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 9. REVIEW LOGS
-- ==========================================
CREATE TABLE review_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filing_id UUID NOT NULL REFERENCES filings(id) ON DELETE CASCADE,
  submitted_by UUID NOT NULL REFERENCES profiles(id),
  reviewer_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'changes_requested', 'approved', 'rejected')),
  notes TEXT,
  reviewer_comments TEXT,
  change_requests JSONB,
  comments JSONB DEFAULT '[]'::jsonb,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 10. ACTIVITY LOGS
-- ==========================================
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  filing_id UUID REFERENCES filings(id),
  client_id UUID REFERENCES clients(id),
  action TEXT NOT NULL,
  details JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- INDEXES
-- ==========================================
CREATE INDEX idx_filings_client ON filings(client_id);
CREATE INDEX idx_filings_status ON filings(status);
CREATE INDEX idx_filings_ay ON filings(assessment_year);
CREATE INDEX idx_documents_filing ON documents(filing_id);
CREATE INDEX idx_documents_client ON documents(client_id);
CREATE INDEX idx_documents_type ON documents(document_type);
CREATE INDEX idx_validation_filing ON validation_alerts(filing_id);
CREATE INDEX idx_ais_filing ON ais_mismatches(filing_id);
CREATE INDEX idx_activity_user ON activity_logs(user_id);
CREATE INDEX idx_activity_filing ON activity_logs(filing_id);
CREATE INDEX idx_review_filing ON review_logs(filing_id);
CREATE INDEX idx_clients_pan ON clients(pan);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE filings ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Admin can view all
CREATE POLICY "Admin full access to profiles"
  ON profiles FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ==========================================
-- FUNCTIONS & TRIGGERS
-- ==========================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'client')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_filings_updated_at
  BEFORE UPDATE ON filings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ==========================================
-- STORAGE BUCKET
-- ==========================================
-- Run in Supabase Dashboard:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);
