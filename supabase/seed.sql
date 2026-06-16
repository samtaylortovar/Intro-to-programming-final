-- ============================================================
-- Seed Data — ~15 fake leads with calls and policies
--
-- USAGE:
--   1. Log in to your CRM, then open Supabase Dashboard → SQL Editor
--   2. Replace 'YOUR_USER_UUID_HERE' below with your user ID
--      (find it in Supabase Dashboard → Authentication → Users)
--   3. Run this script
-- ============================================================

DO $$
DECLARE
  uid uuid := 'YOUR_USER_UUID_HERE';  -- <-- REPLACE THIS

  l1  uuid := gen_random_uuid();
  l2  uuid := gen_random_uuid();
  l3  uuid := gen_random_uuid();
  l4  uuid := gen_random_uuid();
  l5  uuid := gen_random_uuid();
  l6  uuid := gen_random_uuid();
  l7  uuid := gen_random_uuid();
  l8  uuid := gen_random_uuid();
  l9  uuid := gen_random_uuid();
  l10 uuid := gen_random_uuid();
  l11 uuid := gen_random_uuid();
  l12 uuid := gen_random_uuid();
  l13 uuid := gen_random_uuid();
  l14 uuid := gen_random_uuid();
  l15 uuid := gen_random_uuid();
BEGIN

-- ---- LEADS ----
INSERT INTO leads (id, user_id, first_name, last_name, phone_primary, state, timezone, dob, tobacco, status, lead_source, lead_cost, date_received, health_notes, notes)
VALUES
  (l1,  uid, 'Dorothy',  'Hawkins',  '5125550101', 'TX', 'America/Chicago',    '1948-03-12', false, 'Working',     'Facebook',    22.00, CURRENT_DATE - 3,  NULL,                        'Interested in FE, husband passed last year'),
  (l2,  uid, 'Earl',     'Perkins',  '9015550202', 'TN', 'America/Chicago',    '1952-07-04', true,  'Contacted',   'Direct Mail', 18.00, CURRENT_DATE - 5,  'COPD, controlled',          'Called twice, wants to talk to son first'),
  (l3,  uid, 'Gloria',   'Martinez', '5055550303', 'NM', 'America/Denver',     '1955-11-20', false, 'Appt Set',    'TV Ad',       25.00, CURRENT_DATE - 1,  NULL,                        'Appt tomorrow 10am MT'),
  (l4,  uid, 'Harold',   'Johnson',  '5025550404', 'KY', 'America/New_York',   '1944-01-30', false, 'Application', 'Referral',    0.00,  CURRENT_DATE - 7,  'Type 2 diabetes, A1C 6.8',  'App submitted, waiting on carrier'),
  (l5,  uid, 'Irene',    'Thompson', '5035550505', 'OR', 'America/Los_Angeles','1961-05-15', false, 'New',         'Internet',    30.00, CURRENT_DATE,       NULL,                        NULL),
  (l6,  uid, 'James',    'Walker',   '5145550606', 'IL', 'America/Chicago',    '1957-09-08', true,  'Working',     'Facebook',    22.00, CURRENT_DATE - 2,  'Smoker 30 yrs, quit 5 yrs ago', NULL),
  (l7,  uid, 'Karen',    'White',    '4045550707', 'GA', 'America/New_York',   '1963-02-28', false, 'Client',      'Referral',    0.00,  CURRENT_DATE - 30, NULL,                        'Placed FE policy, happy client'),
  (l8,  uid, 'Larry',    'Davis',    '6025550808', 'AZ', 'America/Phoenix',    '1970-12-03', false, 'New',         'Direct Mail', 18.00, CURRENT_DATE - 1,  NULL,                        NULL),
  (l9,  uid, 'Mary',     'Anderson', '5125550909', 'TX', 'America/Chicago',    '1959-06-17', false, 'Contacted',   'Facebook',    22.00, CURRENT_DATE - 4,  'High blood pressure, meds', 'Hard to reach, try evenings'),
  (l10, uid, 'Norman',   'Taylor',   '3035551010', 'CO', 'America/Denver',     '1953-04-22', true,  'Working',     'TV Ad',       25.00, CURRENT_DATE - 6,  NULL,                        NULL),
  (l11, uid, 'Olivia',   'Brown',    '5055551111', 'NM', 'America/Denver',     '1967-08-09', false, 'Appt Set',    'Internet',    30.00, CURRENT_DATE - 2,  NULL,                        'Term MP for mortgage, appt Friday'),
  (l12, uid, 'Paul',     'Wilson',   '7135551212', 'TX', 'America/Chicago',    '1945-10-14', false, 'Dead',        'Direct Mail', 18.00, CURRENT_DATE - 14, 'Heart attack 2020, stent',  'Not interested, said he has coverage'),
  (l13, uid, 'Rachel',   'Moore',    '6175551313', 'MA', 'America/New_York',   '1972-03-31', false, 'New',         'Internet',    30.00, CURRENT_DATE,       NULL,                        NULL),
  (l14, uid, 'Steve',    'Jackson',  '5025551414', 'KY', 'America/New_York',   '1949-07-19', true,  'Working',     'Facebook',    22.00, CURRENT_DATE - 3,  'COPD, uses O2 at night',    'Quotes FE only, price-sensitive'),
  (l15, uid, 'Teresa',   'Harris',   '5125551515', 'TX', 'America/Chicago',    '1958-11-05', false, 'Contacted',   'Referral',    0.00,  CURRENT_DATE - 8,  NULL,                        'Referred by Dorothy Hawkins');

-- ---- CALLS ----
INSERT INTO calls (user_id, lead_id, called_at, duration_seconds, disposition, notes, next_action, next_action_date)
VALUES
  -- Dorothy: 2 calls, callback due today
  (uid, l1, now() - interval '3 days', 245, 'Callback',      'She was cooking, said to call back Thursday', 'Call back', CURRENT_DATE),
  (uid, l1, now() - interval '1 day',  180, 'Voicemail',     'Left VM with callback number',                'Call back', CURRENT_DATE),

  -- Earl: 2 calls, follow-up today
  (uid, l2, now() - interval '5 days', 420, 'Callback',      'Wants son present, calling Sunday', 'Conf call with son', CURRENT_DATE),
  (uid, l2, now() - interval '2 days', 90,  'No Answer',     NULL, 'Try again', CURRENT_DATE),

  -- Gloria: 1 call, appt set
  (uid, l3, now() - interval '1 day',  600, 'Appt Set',      'Appt set for tomorrow 10am her time', 'Run appointment', CURRENT_DATE + 1),

  -- Harold: 2 calls
  (uid, l4, now() - interval '7 days', 900, 'Sold',          'App completed, Mutual of Omaha FE $15k', 'Follow up on app status', CURRENT_DATE + 2),
  (uid, l4, now() - interval '5 days', 180, 'Callback',      'Checking app status with carrier', 'Check UW status', CURRENT_DATE + 2),

  -- James: 1 call, follow-up today
  (uid, l6, now() - interval '2 days', 310, 'Callback',      'Interested but wanted to think about it', 'Call back to close', CURRENT_DATE),

  -- Mary: 2 calls, overdue follow-up
  (uid, l9, now() - interval '4 days', 195, 'Voicemail',     'Left VM', 'Try again', CURRENT_DATE - 1),
  (uid, l9, now() - interval '3 days', 0,   'No Answer',     NULL,      'Try again', CURRENT_DATE - 1),

  -- Norman: 1 call, follow-up today
  (uid, l10, now() - interval '6 days', 520, 'Callback',     'Needs to check bank info, calling Monday', 'Get bank draft info', CURRENT_DATE),

  -- Teresa: 1 call, follow-up tomorrow
  (uid, l15, now() - interval '2 days', 380, 'Callback',     'Dorothy gave great ref, very warm lead', 'Call back to quote', CURRENT_DATE + 1),

  -- Steve: 1 call, follow-up today
  (uid, l14, now() - interval '3 days', 290, 'Callback',     'Quoted $45/mo FE, needs to review budget', 'Follow up on quote', CURRENT_DATE);

-- ---- POLICIES ----
INSERT INTO policies (user_id, lead_id, carrier, product_type, face_amount, premium, mode, payment_method, draft_day, app_date, status, effective_date, commission_pct, advance_pct, advance_months, expected_commission, commission_paid)
VALUES
  -- Harold: FE app in underwriting
  (uid, l4, 'Mutual of Omaha', 'Final Expense', 15000, 67.50, 'Monthly', 'Bank Draft', 5, CURRENT_DATE - 7, 'Applied', NULL, 120.00, 75.00, 9, 972.00, 0),

  -- Karen: Placed FE policy (active)
  (uid, l7, 'Americo', 'Final Expense', 10000, 52.00, 'Monthly', 'Bank Draft', 15, CURRENT_DATE - 30, 'Placed', CURRENT_DATE - 20, 120.00, 75.00, 9, 561.60, 421.20);

END $$;
