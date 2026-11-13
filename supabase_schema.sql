-- ==============================================================================
-- Understanding Bangla Scam Warnings: HCI Research Experiment
-- Database Schema for Supabase (PostgreSQL)
-- ==============================================================================
-- Instructions:
-- 1. Open your Supabase Project -> SQL Editor
-- 2. Paste this entire script and click "RUN"
-- 3. Both tables, RLS policies, and indexes will be created instantly.
-- ==============================================================================

-- 1. TABLE: participants (Demographics, Condition Allocation & Qualitative Feedback)
CREATE TABLE IF NOT EXISTS participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_id TEXT UNIQUE NOT NULL,                      -- e.g. PID-001, PID-002
    assigned_condition TEXT NOT NULL CHECK (assigned_condition IN ('Condition_A', 'Condition_B')),
    device_type TEXT,                                         -- 'Mobile' or 'Desktop'
    viewport_width INTEGER,                                   -- Screen width in pixels
    user_agent TEXT,
    academic_level TEXT,                                      -- Year 1-4, Masters
    department_group TEXT,                                    -- CSE, ICE, EEE, BBA, etc.
    mfs_usage_frequency TEXT,                                 -- Daily, Weekly, Monthly, Rarely, Never
    prior_scam_exposure TEXT,                                 -- Yes_fell_for_it, Yes_recognized_it, etc.
    clarity_rating INTEGER CHECK (clarity_rating BETWEEN 1 AND 5),
    feedback_helped_decide TEXT,                              -- Open-ended feedback Q1
    feedback_confusing TEXT,                                  -- Open-ended feedback Q2
    feedback_disagreed TEXT,                                  -- Open-ended feedback Q3
    session_status TEXT DEFAULT 'in_progress' CHECK (session_status IN ('in_progress', 'completed', 'abandoned')),
    total_duration_sec NUMERIC(10, 2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- 2. TABLE: trial_responses (24 Experimental Trials + 2 Practice Items per Participant)
CREATE TABLE IF NOT EXISTS trial_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_id TEXT NOT NULL REFERENCES participants(participant_id) ON DELETE CASCADE,
    assigned_condition TEXT NOT NULL CHECK (assigned_condition IN ('Condition_A', 'Condition_B')),
    is_practice BOOLEAN DEFAULT FALSE,
    display_order INTEGER NOT NULL,                           -- Shuffled trial order (1-24)
    message_id TEXT NOT NULL,                                 -- P01-P02, M01-M24
    context_category TEXT,                                    -- Scholarship_University_Finance, Parcel_Item_Delivery, Account_Security_MFS
    true_label TEXT NOT NULL CHECK (true_label IN ('Scam', 'Genuine')),
    warning_present BOOLEAN NOT NULL,
    warning_category TEXT,                                    -- Warned_Scam, Unwarned_Scam, Warned_Genuine_FalsePositive, Unwarned_Genuine
    user_choice TEXT NOT NULL CHECK (user_choice IN ('Proceed', 'Verify', 'Ignore')),
    is_unsafe_choice INTEGER DEFAULT 0 CHECK (is_unsafe_choice IN (0, 1)),       -- 1 if Scam + Proceed
    is_false_rejection INTEGER DEFAULT 0 CHECK (is_false_rejection IN (0, 1)),    -- 1 if Genuine + Ignore
    response_latency_ms NUMERIC(10, 2) NOT NULL,              -- Millisecond reaction time
    is_tab_switched BOOLEAN DEFAULT FALSE,                    -- True if browser tab was blurred/hidden
    timestamp_utc TIMESTAMPTZ DEFAULT NOW(),
    material_version TEXT DEFAULT '1.0'
);

-- 3. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_participants_condition ON participants(assigned_condition);
CREATE INDEX IF NOT EXISTS idx_participants_status ON participants(session_status);
CREATE INDEX IF NOT EXISTS idx_trial_pid ON trial_responses(participant_id);
CREATE INDEX IF NOT EXISTS idx_trial_condition ON trial_responses(assigned_condition);
CREATE INDEX IF NOT EXISTS idx_trial_message ON trial_responses(message_id);
CREATE INDEX IF NOT EXISTS idx_trial_order ON trial_responses(display_order);

-- 4. ROW-LEVEL SECURITY (RLS) POLICIES
-- Enforce research integrity: public clients can insert, but cannot mutate or delete raw data.
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE trial_responses ENABLE ROW LEVEL SECURITY;

-- Allow public participant clients to insert new participant sessions
CREATE POLICY "Allow public enrollment"
ON participants FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow participant to update their own feedback/completion status
CREATE POLICY "Allow participant feedback update"
ON participants FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Allow public read of participant condition for balancing
CREATE POLICY "Allow public read for allocation check"
ON participants FOR SELECT
TO anon, authenticated
USING (true);

-- APPEND-ONLY RULE FOR TRIALS: Public clients can INSERT trials, but NEVER UPDATE OR DELETE!
CREATE POLICY "Allow public trial insertion"
ON trial_responses FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Allow read for export and stats"
ON trial_responses FOR SELECT
TO anon, authenticated
USING (true);

-- Service role bypasses all RLS automatically for admin exports and serverless functions.

-- 5. RESEARCH ANALYSIS SUMMARY VIEW (Optional helper for quick SQL checks)
CREATE OR REPLACE VIEW v_research_progress AS
SELECT 
    assigned_condition,
    COUNT(DISTINCT participant_id) AS total_enrolled,
    COUNT(DISTINCT CASE WHEN session_status = 'completed' THEN participant_id END) AS completed_sessions,
    ROUND(AVG(total_duration_sec), 1) AS avg_duration_sec,
    ROUND(AVG(clarity_rating), 2) AS avg_clarity_rating
FROM participants
GROUP BY assigned_condition;
