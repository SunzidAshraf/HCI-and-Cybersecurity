import { useState } from 'react';

export default function Stage4Feedback({ participantId, condition, sessionStartTime, onComplete }) {
  const [clarityRating, setClarityRating] = useState(null);
  const [helpedDecide, setHelpedDecide] = useState('');
  const [confusing, setConfusing] = useState('');
  const [disagreed, setDisagreed] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!clarityRating) {
      setError('অনুগ্রহ করে সতর্কতা ও নির্দেশনার স্পষ্টতা সম্পর্কে ১ থেকে ৫ এর মধ্যে একটি রেটিং দিন।');
      return;
    }
    setLoading(true);
    setError('');

    const durationSec = Math.round((Date.now() - (sessionStartTime || Date.now())) / 1000);

    const feedbackPayload = {
      participant_id: participantId,
      clarity_rating: clarityRating,
      feedback_helped_decide: helpedDecide.trim(),
      feedback_confusing: confusing.trim(),
      feedback_disagreed: disagreed.trim(),
      total_duration_sec: durationSec,
    };

    // Save locally
    try {
      localStorage.setItem(`feedback_${participantId}`, JSON.stringify(feedbackPayload));
    } catch (e) {}

    // Flush any pending offline trials before marking session complete
    const pendingKey = `pending_trials_${participantId}`;
    try {
      const pending = JSON.parse(localStorage.getItem(pendingKey) || '[]');
      if (pending.length > 0) {
        const syncRes = await fetch('/api/recover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessions: [{ local_pid: participantId, assigned_condition: condition, trials: pending }],
          }),
        });
        if (syncRes.ok) {
          localStorage.removeItem(pendingKey);
        }
      }
    } catch (e) {}

    // Send feedback to Supabase via API (with 1 automatic retry)
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch('/api/submit-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(feedbackPayload),
        });
        if (res.ok) {
          try {
            localStorage.setItem(`synced_${participantId}`, 'true');
          } catch (e) {}
          break;
        }
      } catch (err) {
        console.warn('Feedback API call failed, preserved locally', err);
      }
    }

    onComplete();
  };

  return (
    <div className="experiment-container">
      <div className="stage-content">
        <h2 className="stage-title">📝 মতামত ও মূল্যায়ন</h2>
        <p className="stage-subtitle">
          অভিনন্দন! আপনি ২৪টি বার্তার সবগুলো সম্পন্ন করেছেন। গবেষণার মানোন্নয়নে আপনার সতস্ফূর্ত মূল্যায়ন অত্যন্ত মূল্যবান।
        </p>

        {/* 1-5 Clarity Rating */}
        <div className="form-group" style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <label style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a', marginBottom: '8px', display: 'block' }}>
            ১. প্রদর্শিত সতর্কবার্তা ও তথ্যসমূহ আপনার সিদ্ধান্ত নিতে কতটা স্পষ্ট ও সহায়ক ছিল?
          </label>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', marginBottom: '8px' }}>
            <span>১ = একদমই সহায়ক নয়</span>
            <span>৫ = অত্যন্ত সহায়ক</span>
          </div>
          <div className="rating-group">
            {[1, 2, 3, 4, 5].map((val) => (
              <button
                key={val}
                type="button"
                className={`rating-btn ${clarityRating === val ? 'selected' : ''}`}
                onClick={() => setClarityRating(val)}
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {/* Open Question 1 */}
        <div className="form-group">
          <label htmlFor="helped_decide">
            ২. সিদ্ধান্ত নেওয়ার ক্ষেত্রে কোন বিষয়টি আপনাকে সবচেয়ে বেশি সাহায্য করেছিল? (যেমন: প্রেরকের নাম, প্রেক্ষাপটের পরিস্থিতি, বার্তার ভাষা, ইত্যাদি)
          </label>
          <textarea
            id="helped_decide"
            rows={3}
            value={helpedDecide}
            onChange={(e) => setHelpedDecide(e.target.value)}
            placeholder="আপনার অভিজ্ঞতা সংক্ষেপে লিখুন..."
          />
        </div>

        {/* Open Question 2 */}
        <div className="form-group">
          <label htmlFor="confusing">
            ৩. কোনো বার্তা বা প্রেক্ষাপট কি আপনার কাছে অস্পষ্ট বা বিভ্রান্তিকর মনে হয়েছিল?
          </label>
          <textarea
            id="confusing"
            rows={2}
            value={confusing}
            onChange={(e) => setConfusing(e.target.value)}
            placeholder="(ঐচ্ছিক) যদি কোনো বার্তা বিভ্রান্তিকর মনে হয়..."
          />
        </div>

        {/* Open Question 3 */}
        <div className="form-group">
          <label htmlFor="disagreed">
            ৪. এমন কোনো বার্তা কি ছিল যেখানে আপনি প্রদত্ত সতর্কবার্তার সাথে একমত ছিলেন না?
          </label>
          <textarea
            id="disagreed"
            rows={2}
            value={disagreed}
            onChange={(e) => setDisagreed(e.target.value)}
            placeholder="(ঐচ্ছিক) কোনো দ্বিমত থাকলে লিখুন..."
          />
        </div>

        {error && (
          <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{ marginTop: '10px' }}
        >
          {loading ? 'জমা দেওয়া হচ্ছে...' : 'সমাপ্তি কোড ও ফলাফল দেখুন ➜'}
        </button>
      </div>
    </div>
  );
}
