export type LeadStatus = 'New' | 'Working' | 'Contacted' | 'Appt Set' | 'Application' | 'Client' | 'Dead'
export type CallDisposition = 'No Answer' | 'Voicemail' | 'Callback' | 'Not Interested' | 'Appt Set' | 'Sold' | 'Wrong Number' | 'DNC Request'
export type ProductType = 'Final Expense' | 'Term' | 'Mortgage Protection' | 'Whole Life' | 'IUL'
export type PolicyMode = 'Monthly' | 'Quarterly' | 'Annual'
export type PolicyStatus =
  | 'Applied' | 'Exam Scheduled' | 'Exam Done' | 'APS Ordered'
  | 'Approved as Applied' | 'Approved Rated' | 'Declined'
  | 'Issued' | 'Placed' | 'Active' | 'Lapsed' | 'Cancelled'

export interface Lead {
  id: string
  created_at: string
  user_id: string
  first_name: string
  last_name: string
  phone_primary: string
  phone_secondary: string | null
  email: string | null
  address: string | null
  city: string | null
  state: string | null
  timezone: string
  dob: string | null
  tobacco: boolean
  health_notes: string | null
  lead_source: string | null
  lead_cost: number | null
  date_received: string | null
  status: LeadStatus
  dnc: boolean
  notes: string | null
}

export interface Call {
  id: string
  created_at: string
  user_id: string
  lead_id: string
  called_at: string
  duration_seconds: number | null
  disposition: CallDisposition
  attempt_number: number
  notes: string | null
  next_action: string | null
  next_action_date: string | null
}

export interface Policy {
  id: string
  created_at: string
  user_id: string
  lead_id: string
  carrier: string
  product_type: ProductType
  face_amount: number | null
  premium: number | null
  mode: PolicyMode | null
  payment_method: string | null
  draft_day: number | null
  app_date: string | null
  status: PolicyStatus
  effective_date: string | null
  commission_pct: number | null
  advance_pct: number | null
  advance_months: number | null
  expected_commission: number | null
  commission_paid: number | null
}

export type CallWithLead = Call & { leads: Pick<Lead, 'first_name' | 'last_name' | 'phone_primary' | 'timezone' | 'status'> }

export const LEAD_STATUSES: LeadStatus[] = ['New', 'Working', 'Contacted', 'Appt Set', 'Application', 'Client', 'Dead']
export const CALL_DISPOSITIONS: CallDisposition[] = ['No Answer', 'Voicemail', 'Callback', 'Not Interested', 'Appt Set', 'Sold', 'Wrong Number', 'DNC Request']
export const PRODUCT_TYPES: ProductType[] = ['Final Expense', 'Term', 'Mortgage Protection', 'Whole Life', 'IUL']
export const POLICY_MODES: PolicyMode[] = ['Monthly', 'Quarterly', 'Annual']
export const POLICY_STATUSES: PolicyStatus[] = [
  'Applied', 'Exam Scheduled', 'Exam Done', 'APS Ordered',
  'Approved as Applied', 'Approved Rated', 'Declined',
  'Issued', 'Placed', 'Active', 'Lapsed', 'Cancelled'
]

export const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA',
  'HI','ID','IL','IN','IA','KS','KY','LA','ME','MD',
  'MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC',
  'SD','TN','TX','UT','VT','VA','WA','WV','WI','WY',
]

export const US_TIMEZONES = [
  { label: 'Eastern (ET)', value: 'America/New_York' },
  { label: 'Central (CT)', value: 'America/Chicago' },
  { label: 'Mountain (MT)', value: 'America/Denver' },
  { label: 'Mountain - AZ (no DST)', value: 'America/Phoenix' },
  { label: 'Pacific (PT)', value: 'America/Los_Angeles' },
  { label: 'Alaska (AKT)', value: 'America/Anchorage' },
  { label: 'Hawaii (HT)', value: 'Pacific/Honolulu' },
]
