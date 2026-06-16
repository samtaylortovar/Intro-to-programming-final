-- ============================================================
-- Life Insurance CRM — Initial Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================

-- Enums
CREATE TYPE lead_status AS ENUM (
  'New', 'Working', 'Contacted', 'Appt Set', 'Application', 'Client', 'Dead'
);

CREATE TYPE call_disposition AS ENUM (
  'No Answer', 'Voicemail', 'Callback', 'Not Interested',
  'Appt Set', 'Sold', 'Wrong Number', 'DNC Request'
);

CREATE TYPE product_type AS ENUM (
  'Final Expense', 'Term', 'Mortgage Protection', 'Whole Life', 'IUL'
);

CREATE TYPE policy_mode AS ENUM ('Monthly', 'Quarterly', 'Annual');

CREATE TYPE policy_status AS ENUM (
  'Applied', 'Exam Scheduled', 'Exam Done', 'APS Ordered',
  'Approved as Applied', 'Approved Rated', 'Declined',
  'Issued', 'Placed', 'Active', 'Lapsed', 'Cancelled'
);

-- ============================================================
-- LEADS
-- ============================================================
CREATE TABLE leads (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      timestamptz NOT NULL DEFAULT now(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  first_name      text NOT NULL,
  last_name       text NOT NULL,
  phone_primary   text NOT NULL,
  phone_secondary text,
  email           text,

  address         text,
  city            text,
  state           text,
  timezone        text NOT NULL DEFAULT 'America/Chicago',

  dob             date,
  tobacco         boolean NOT NULL DEFAULT false,
  health_notes    text,

  lead_source     text,
  lead_cost       numeric(10,2),
  date_received   date,

  status          lead_status NOT NULL DEFAULT 'New',
  dnc             boolean NOT NULL DEFAULT false,
  notes           text
);

CREATE INDEX leads_user_id_idx ON leads(user_id);
CREATE INDEX leads_status_idx ON leads(status);
CREATE INDEX leads_dnc_idx ON leads(dnc);

-- ============================================================
-- CALLS
-- ============================================================
CREATE TABLE calls (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      timestamptz NOT NULL DEFAULT now(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id         uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,

  called_at       timestamptz NOT NULL DEFAULT now(),
  duration_seconds int,
  disposition     call_disposition NOT NULL,
  attempt_number  int NOT NULL DEFAULT 1,
  notes           text,
  next_action     text,
  next_action_date date
);

CREATE INDEX calls_user_id_idx ON calls(user_id);
CREATE INDEX calls_lead_id_idx ON calls(lead_id);
CREATE INDEX calls_next_action_date_idx ON calls(next_action_date);

-- Auto-increment attempt_number per lead
CREATE OR REPLACE FUNCTION set_call_attempt_number()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  SELECT COALESCE(MAX(attempt_number), 0) + 1
  INTO NEW.attempt_number
  FROM calls
  WHERE lead_id = NEW.lead_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER calls_set_attempt_number
BEFORE INSERT ON calls
FOR EACH ROW EXECUTE FUNCTION set_call_attempt_number();

-- ============================================================
-- POLICIES
-- ============================================================
CREATE TABLE policies (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          timestamptz NOT NULL DEFAULT now(),
  user_id             uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id             uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,

  carrier             text NOT NULL,
  product_type        product_type NOT NULL,
  face_amount         numeric(12,2),
  premium             numeric(10,2),
  mode                policy_mode,
  payment_method      text,
  draft_day           int,

  app_date            date,
  status              policy_status NOT NULL DEFAULT 'Applied',
  effective_date      date,

  commission_pct      numeric(5,2),
  advance_pct         numeric(5,2),
  advance_months      int,
  expected_commission numeric(10,2),
  commission_paid     numeric(10,2)
);

CREATE INDEX policies_user_id_idx ON policies(user_id);
CREATE INDEX policies_lead_id_idx ON policies(lead_id);
CREATE INDEX policies_status_idx ON policies(status);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE leads    ENABLE ROW LEVEL SECURITY;
ALTER TABLE calls    ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "leads: owner full access"
  ON leads FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "calls: owner full access"
  ON calls FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "policies: owner full access"
  ON policies FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
