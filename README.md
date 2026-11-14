# Understanding Bangla Scam Warnings
### Human-Computer Interaction (HCI) Experimental Web Interface
**Supervised by:** Dr. Shamim H. Ripon, Professor of CSE, East West University  
**Tech Stack:** Next.js (React) • Supabase (PostgreSQL) • Vercel Serverless • Pure CSS Responsive Mobile Viewport  

---

## 🎯 Research Overview

This web experiment investigates whether **explanatory and actionable Bangla scam warnings** (Condition B) help university students make significantly safer decisions than **general warnings** (Condition A) when evaluating suspicious mobile SMS messages.

### Experimental Design (Middle-Ground Research Paradigm):
- **Design:** Randomized Between-Subjects Experiment (2 Arms) isolating warning wording while holding situational context constant across both groups:
  - **Shared Scenario Context Card (Identical for Both Groups):** Displayed on ALL 24 experimental messages in both conditions (`"📌 আপনার বর্তমান পরিস্থিতি:"`), ensuring participants evaluate every message in a realistic life context.
  - **Condition A (General Warning):** Displays a standard caution (`বার্তাটি সন্দেহজনক হতে পারে। কোনো পদক্ষেপ নেওয়ার আগে ভালোভাবে যাচাই করুন।`) on the 12 warned messages.
  - **Condition B (Explanatory + Actionable Warning):** Explains the specific red-flag reason and suggests a concrete verification action tailored to each of the 12 warned messages.
  - **Unwarned Baseline (12 Messages):** Both groups evaluate 12 unwarned messages with Scenario Context Card + SMS bubble only.
- **Stimulus Pool:** 24 balanced Bangla messages (12 simulated scams + 12 genuine messages) across 3 domains:
  1. *Scholarships & University Finance* (M01–M08)
  2. *Parcel & Item Delivery* (M09–M16)
  3. *Account Security & MFS* (M17–M24)
- **Imperfect Warning Allocation:** 9 warned scams, 3 unwarned scams, 3 warned genuine (false positives), and 9 unwarned genuine. Plus 2 practice trials (P01, P02).
- **Core Outcome Metric:** Proportion of unsafe choices (`is_unsafe_choice`: proceeding on a scam) and response latency in milliseconds (`response_latency_ms`).
- **Tactile Neutral Action Cards:** 3 high-contrast interactive cards with uniform neutral styling to eliminate color/demand bias:
  1. `Proceed`: "লিংকে প্রবেশ করব"
  2. `Verify`: "অফিসিয়াল হটলাইন বা পরিচিত মাধ্যমে যাচাই করব"
  3. `Ignore / Report`: "বার্তাটি ভুয়া মনে করে এড়িয়ে যাব বা মুছে ফেলব"

---

## 📱 Responsive PC & Mobile Architecture

1. **Smartphone Viewport Lock:**
   - On **Mobile Phones**, the interface takes 100% of the mobile screen width for a native SMS feel.
   - On **PC / Laptops**, the interface automatically centers inside a realistic smartphone frame (400px wide, rounded corners, subtle drop shadow) so desktop participants see the identical aspect ratio.
2. **Strict Visual Equivalence:**
   - Both Condition A and Condition B warning banners share **100% identical styling**: `#FFF3CD` soft yellow background, `#FFEEBA` amber border, `#856404` text, and identical padding/typography. Only the Bangla copy changes.
3. **Safety Guarantee:**
   - All URLs, forms, and phone numbers are non-clickable inert placeholders (`[লিংক]`, `[ফর্ম]`, `[নম্বর]`).
4. **Client-Side High-Precision Timer:**
   - Reaction time starts at the millisecond the message renders (`performance.now()`) and stops upon tapping one of the 3 buttons. Network latency does not affect the metric.
5. **Accidental Refresh & Back-Button Protection:**
   - Participant ID, assigned condition, and trial sequence are stored in `sessionStorage` and `localStorage`. If a student reloads on Message 14, they resume directly on Message 14.

---

## 🚀 Quick Start: 3 Ways to Run & Test

### Option 1: Instant Browser Preview (Zero Setup Needed)
Double-click `index.html` (or `public/preview.html`) in your folder.  
It will open instantly in Chrome/Edge/Firefox. You can:
- Switch between Condition A and Condition B.
- Test all 5 stages (Consent → Practice → 24 Messages → Feedback → Debrief).
- Click **"Export CSV"** to see the resulting CSV data file immediately!

### Option 2: Run Local Next.js App
```bash
cd bangla-scam-study
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) for the participant interface and [http://localhost:3000/admin](http://localhost:3000/admin) for the researcher dashboard.

---

## 🗄️ Step-by-Step Supabase Setup (3 Minutes)

1. Go to [supabase.com](https://supabase.com) and create a **Free** project (e.g. `bangla-scam-study`).
2. In the Supabase left sidebar, click **SQL Editor** -> **New Query**.
3. Open `supabase_schema.sql` from this repository, copy all contents, paste into the editor, and click **RUN**.
   - This creates both `participants` and `trial_responses` tables with foreign key integrity, performance indexes, and Append-Only Row Level Security (RLS).
4. In Supabase, go to **Project Settings** -> **API**:
   - Copy **Project URL**
   - Copy **`anon` `public` key**
   - Copy **`service_role` `secret` key** (keep confidential)

---

## ☁️ Step-by-Step Vercel Deployment (2 Minutes)

1. Push this project to GitHub:
   ```bash
   git add .
   git commit -m "Bangla scam study complete app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/bangla-scam-study.git
   git push -u origin main
   ```
2. Log in to [vercel.com](https://vercel.com) and click **"Add New Project"** -> **Import** your repository.
3. Under **Environment Variables**, add the following 4 keys:
   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | *Your Supabase Project URL* |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | *Your Supabase anon public key* |
   | `SUPABASE_SERVICE_ROLE_KEY` | *Your Supabase service_role secret key* |
   | `ADMIN_PASSWORD` | `bangla-scam-research-2026` *(or custom password)* |
4. Click **Deploy**. In under 60 seconds, your experiment is live worldwide with global CDN and SSL!

---

## 📊 Researcher Admin Portal (`/admin`)

Visit `https://your-app.vercel.app/admin` and log in with your `ADMIN_PASSWORD`.  
The dashboard provides:
- **Live Recruitment Metrics:** Total enrolled, completed sessions, Group A vs Group B balance, Mobile vs Desktop split.
- **One-Click CSV Exports:**
  - `trial_responses.csv`: Contains 24 rows per participant with exact reaction times, choices, and binary `is_unsafe_choice` / `is_false_rejection` indicators.
  - `participants.csv`: Demographics, academic year, department, MFS frequency, 1-5 clarity rating, and 3 open-ended qualitative feedback answers.
- Both CSV files are formatted with **UTF-8 BOM** so Bangla characters render correctly in Microsoft Excel, Python (pandas), and R.

---

## 📁 Repository Structure

```
bangla-scam-study/
├── index.html                   # Standalone instant interactive prototype
├── supabase_schema.sql          # Complete PostgreSQL schema + RLS policies
├── package.json                 # Next.js 14 + React 18 + Supabase
├── next.config.js
├── vercel.json
├── .env.local                   # Local environment variable template
├── public/
│   └── preview.html             # Standalone test interface
├── src/
│   ├── data/
│   │   └── stimuli.json         # Master frozen 24 experimental stimuli + 2 practice
│   ├── lib/
│   │   └── supabase.js          # Supabase client & fallback helper
│   ├── styles/
│   │   └── globals.css          # WhatsApp-inspired responsive smartphone CSS
│   ├── components/
│   │   ├── Stage1Consent.jsx    # Consent & Demographics
│   │   ├── Stage2Practice.jsx   # 2 Practice Trials (P01, P02)
│   │   ├── Stage3Testing.jsx    # 24 Shuffled Trials with millisecond timer
│   │   ├── Stage4Feedback.jsx   # 1-5 Clarity rating + 3 open questions
│   │   └── Stage5Debrief.jsx    # Debrief note & completion code
│   └── pages/
│       ├── _app.jsx
│       ├── _document.jsx
│       ├── index.jsx            # One-way experimental controller
│       ├── admin.jsx            # Researcher QA dashboard & CSV downloader
│       └── api/
│           ├── enroll.js        # Balanced Condition A/B allocator
│           ├── log-response.js  # Trial response logger with scoring flags
│           ├── submit-feedback.js # Feedback & session completion updater
│           └── export-csv.js    # Password-protected one-click CSV exporter
└── README.md
```
