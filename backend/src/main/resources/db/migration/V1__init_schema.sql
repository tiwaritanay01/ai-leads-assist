-- V1__init_schema.sql: Relational Schema for Supabase / PostgreSQL

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    expiry_date TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS business_profiles (
    id BIGSERIAL PRIMARY KEY,
    developer_name VARCHAR(255) NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    core_positioning VARCHAR(1000) NOT NULL,
    supporting_positioning VARCHAR(2000) NOT NULL,
    public_email VARCHAR(255) NOT NULL,
    public_phone VARCHAR(50),
    website_url VARCHAR(255),
    github_url VARCHAR(255),
    linkedin_url VARCHAR(255),
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(1000) NOT NULL,
    technologies VARCHAR(1000) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS service_pricing (
    id BIGSERIAL PRIMARY KEY,
    service_id BIGINT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    min_price NUMERIC(12, 2) NOT NULL,
    max_price NUMERIC(12, 2) NOT NULL,
    pricing_model VARCHAR(50) NOT NULL DEFAULT 'MILESTONE',
    estimated_duration VARCHAR(100) NOT NULL,
    complexity_multiplier DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    included_deliverables VARCHAR(2000),
    exclusions VARCHAR(1000),
    payment_milestones VARCHAR(1000),
    hourly_revision_rate NUMERIC(10, 2) NOT NULL DEFAULT 75.0,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL UNIQUE,
    description VARCHAR(1500) NOT NULL,
    tech_stack VARCHAR(255) NOT NULL,
    capabilities_emphasized VARCHAR(1000) NOT NULL,
    repository_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS discovery_campaigns (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    target_industry VARCHAR(255) NOT NULL,
    geographic_target VARCHAR(255) NOT NULL,
    business_type VARCHAR(255),
    target_company_size VARCHAR(100),
    service_offered VARCHAR(255) NOT NULL,
    search_keywords VARCHAR(1000),
    max_results INT NOT NULL DEFAULT 10,
    status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
    leads_found INT NOT NULL DEFAULT 0,
    execution_log VARCHAR(1000),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
    id BIGSERIAL PRIMARY KEY,
    business_name VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    industry VARCHAR(255),
    country VARCHAR(100) DEFAULT 'India',
    city VARCHAR(100),
    business_description VARCHAR(2000),
    primary_email VARCHAR(255),
    primary_phone VARCHAR(50),
    contact_page_url VARCHAR(255),
    source VARCHAR(100) NOT NULL DEFAULT 'MANUAL',
    lead_status VARCHAR(50) NOT NULL DEFAULT 'NEW',
    qualification_score INT DEFAULT 0,
    qualification_priority VARCHAR(50) DEFAULT 'LOW',
    score_overridden BOOLEAN DEFAULT FALSE,
    original_ai_score INT,
    suggested_service VARCHAR(255),
    outreach_angle VARCHAR(1000),
    tags VARCHAR(255),
    notes VARCHAR(2000),
    estimated_pipeline_value NUMERIC(12, 2) DEFAULT 0.0,
    discovery_timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    last_enrichment_timestamp TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_contacts (
    id BIGSERIAL PRIMARY KEY,
    lead_id BIGINT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    contact_name VARCHAR(255),
    contact_title VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    provenance VARCHAR(255),
    primary_contact BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_evidence (
    id BIGSERIAL PRIMARY KEY,
    lead_id BIGINT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    observation VARCHAR(1500) NOT NULL,
    evidence_url VARCHAR(500),
    confidence VARCHAR(50) NOT NULL,
    suggested_service VARCHAR(255),
    observed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_score_breakdown (
    id BIGSERIAL PRIMARY KEY,
    lead_id BIGINT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    criterion VARCHAR(255) NOT NULL,
    weight INT NOT NULL,
    score INT NOT NULL,
    weighted_score DOUBLE PRECISION NOT NULL,
    rationale VARCHAR(1000) NOT NULL
);

CREATE TABLE IF NOT EXISTS activities (
    id BIGSERIAL PRIMARY KEY,
    lead_id BIGINT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    description VARCHAR(1500) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS outreach_campaigns (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    target_service VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    daily_limit INT NOT NULL DEFAULT 5,
    leads_count INT NOT NULL DEFAULT 0,
    emails_sent INT NOT NULL DEFAULT 0,
    replies_received INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_messages (
    id BIGSERIAL PRIMARY KEY,
    lead_id BIGINT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body_text VARCHAR(4000) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    gmail_draft_id VARCHAR(255),
    gmail_message_id VARCHAR(255),
    gmail_thread_id VARCHAR(255),
    follow_up_number INT NOT NULL DEFAULT 0,
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS suppression_list (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    reason VARCHAR(100) NOT NULL,
    suppressed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_threads (
    id BIGSERIAL PRIMARY KEY,
    lead_id BIGINT REFERENCES leads(id) ON DELETE SET NULL,
    thread_id VARCHAR(255) NOT NULL UNIQUE,
    subject VARCHAR(255) NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    snippet VARCHAR(2000),
    ai_category VARCHAR(100) NOT NULL DEFAULT 'UNCLEAR',
    confidence DOUBLE PRECISION NOT NULL DEFAULT 0.85,
    ai_reasoning VARCHAR(1000),
    suggested_reply_draft VARCHAR(3000),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    last_message_timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS follow_up_jobs (
    id BIGSERIAL PRIMARY KEY,
    lead_id BIGINT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    original_message_id BIGINT REFERENCES email_messages(id) ON DELETE SET NULL,
    follow_up_number INT NOT NULL DEFAULT 1,
    scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SCHEDULED',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quotations (
    id BIGSERIAL PRIMARY KEY,
    quotation_number VARCHAR(100) NOT NULL UNIQUE,
    lead_id BIGINT REFERENCES leads(id) ON DELETE SET NULL,
    client_name VARCHAR(255) NOT NULL,
    client_email VARCHAR(255),
    client_company VARCHAR(255),
    project_title VARCHAR(255) NOT NULL,
    executive_summary VARCHAR(3000) NOT NULL,
    functional_requirements VARCHAR(3000),
    non_functional_requirements VARCHAR(2000),
    status VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.0,
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    estimated_weeks INT NOT NULL DEFAULT 4,
    total_estimated_hours INT NOT NULL DEFAULT 100,
    pricing_model VARCHAR(50) NOT NULL DEFAULT 'MILESTONE',
    payment_terms VARCHAR(1500),
    exclusions VARCHAR(1500),
    assumptions VARCHAR(1500),
    terms_and_conditions VARCHAR(3000),
    issue_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quotation_items (
    id BIGSERIAL PRIMARY KEY,
    quotation_id BIGINT NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    module_name VARCHAR(255) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    estimated_hours INT NOT NULL,
    hourly_rate NUMERIC(10, 2) NOT NULL,
    line_total NUMERIC(12, 2) NOT NULL,
    complexity VARCHAR(50) NOT NULL DEFAULT 'MEDIUM'
);

CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(lead_status);
CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(qualification_priority);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(primary_email);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON email_messages(recipient_email);
CREATE INDEX IF NOT EXISTS idx_quotations_number ON quotations(quotation_number);

