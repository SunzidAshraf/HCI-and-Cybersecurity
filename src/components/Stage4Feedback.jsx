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
      setError('অনুগ্রহ করে সতর্কতাগুলোর স্পষ্টতা সম্পর্কে ১ থেকে ৫ এর মধ্যে একটি রেটিং দিন।');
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

    // Send to Supabase via API
    try {
      await fetch('/api/submit-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackPayload),
      });
    } catch (err) {
      console.warn('Feedback API call failed, saved locally', err);
    }

    onComplete();
  };

  return (
    <div className="experiment-container">
      <div className="feedback-page">
        <h2 style={{ fontSize: '20px', color: '#075E54', marginBottom: '8px' }}>
          📝 মতামত ও মূল্যায়ন
        </h2>
        <p style={{ fontSize: '13px', color: '#666', marginBottom: '20px', lineHeight: '1.6' }}>
          অভিনন্দন! আপনি ২৪টি মেসেজের সবগুলো সম্পন্ন করেছেন। গবেষণার মানোন্নয়নে আপনার সতস্ফূর্ত মতামত অত্যন্ত মূল্যবান।
        </p>

        {/* 1-5 Clarity Rating */}
        <div className="form-group" style={{ background: '#f8f9fa', padding: '16px', borderRadius: '10px' }}>
          <label style={{ fontSize: '14px', fontWeight: 600, color: '#333', marginBottom: '8px', display: 'block' }}>
            ১. মেসেজের উপরে দেখানো সতর্কবার্তাগুলো (Warning Banners) আপনার সিদ্ধান্ত নিতে কতটা পরিষ্কার ও সহায়ক ছিল?
          </label>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#777', marginBottom: '8px' }}>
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
            ২. সিদ্ধান্ত নেওয়ার ক্ষেত্রে মেসেজের কোন বিষয়টি আপনাকে সবচেয়ে বেশি সাহায্য করেছিল? (যেমন: প্রেরকের নাম, ভাষার ধরণ, সতর্কবার্তা, ইত্যাদি)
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
            ৩. কোনো সতর্কতা বা মেসেজ কি আপনার কাছে অস্পষ্ট বা বিভ্রান্তিকর মনে হয়েছিল? থাকলে কারণ উল্লেখ করুন।
          </label>
          <textarea
            id="confusing"
            rows={3}
            value={confusing}
            onChange={(e) => setConfusing(e.target.value)}
            placeholder="(ঐচ্ছিক) যদি কোনো বার্তা বিভ্রান্তিকর মনে হয়..."
          />
        </div>

        {/* Open Question 3 */}
        <div className="form-group">
          <label htmlFor="disagreed">
            ৪. এমন কোনো মেসেজ কি ছিল যেখানে আপনি প্রদত্ত সতর্কবার্তার সাথে একমত ছিলেন না? সংক্ষেপে ব্যাখ্যা করুন।
          </label>
          <textarea
            id="disagreed"
            rows={3}
            value={disagreed}
            onChange={(e) => setDisagreed(e.target.value)}
            placeholder="(ঐচ্ছিক) কোনো বিষয়ে দ্বিমত থাকলে লিখুন..."
          />
        </div>

        {error && (
          <div style={{ background: '#f8d7da', color: '#721c24', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{ marginTop: '10px' }}
        >
          {loading ? 'জমা দেওয়া হচ্ছে...' : 'চূড়ান্ত ফলাফল ও সমাপ্তি কোড দেখুন ➜'}
        </button>
      </div>
    </div>
  );
}
