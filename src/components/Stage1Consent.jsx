import { useState } from 'react';

export default function Stage1Consent({ onComplete }) {
  const [form, setForm] = useState({
    academic_level: '',
    department_group: '',
    mfs_usage_frequency: '',
    prior_scam_exposure: '',
    consent_agreed: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const isValid = form.academic_level && form.department_group && 
    form.mfs_usage_frequency && form.prior_scam_exposure && form.consent_agreed;

  const handleSubmit = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    setError('');

    try {
      const deviceType = window.innerWidth <= 768 ? 'Mobile' : 'Desktop';
      const res = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          academic_level: form.academic_level,
          department_group: form.department_group,
          mfs_usage_frequency: form.mfs_usage_frequency,
          prior_scam_exposure: form.prior_scam_exposure,
          device_type: deviceType,
          viewport_width: window.innerWidth,
          user_agent: navigator.userAgent,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Enrollment failed');

      // Store session data
      const sessionData = {
        participant_id: data.participant_id,
        assigned_condition: data.assigned_condition,
        session_start: Date.now(),
      };
      sessionStorage.setItem('experiment_session', JSON.stringify(sessionData));
      localStorage.setItem('experiment_session_backup', JSON.stringify(sessionData));

      onComplete(data.participant_id, data.assigned_condition);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="consent-page">
      <h1>📋 গবেষণায় স্বাগতম</h1>
      <h2 style={{ fontSize: '16px', color: '#555', marginBottom: '16px', fontWeight: 500 }}>
        Understanding Bangla Scam Warnings
      </h2>

      <div style={{ background: '#f8f9fa', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
        <p style={{ fontSize: '14px', lineHeight: '1.7', color: '#444', margin: 0 }}>
          এই গবেষণায় আপনাকে কিছু বাংলা SMS মেসেজ দেখানো হবে। প্রতিটি মেসেজ পড়ে আপনাকে সিদ্ধান্ত নিতে হবে 
          আপনি কী পদক্ষেপ নিতেন। কোনো সঠিক বা ভুল উত্তর নেই — আমরা শুধু আপনার স্বাভাবিক প্রতিক্রিয়া জানতে চাই।
        </p>
      </div>

      <div style={{ background: '#fff3cd', borderRadius: '10px', padding: '14px', marginBottom: '20px', border: '1px solid #ffeeba' }}>
        <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#856404', margin: 0 }}>
          ⚠️ <strong>গুরুত্বপূর্ণ:</strong> এই গবেষণায় দেখানো সমস্ত মেসেজ, লিংক, ফোন নম্বর এবং ফর্ম সম্পূর্ণ কাল্পনিক 
          এবং গবেষণার উদ্দেশ্যে তৈরি। কোনো প্রকৃত লেনদেন বা তথ্য সংগ্রহ হবে না।
        </p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <p style={{ fontSize: '14px', color: '#555', lineHeight: '1.6' }}>
          📱 আপনি মোট <strong>২৪টি মেসেজ</strong> দেখবেন (প্রথমে ২টি অনুশীলনী মেসেজ)<br />
          ⏱️ সম্পূর্ণ প্রক্রিয়ায় প্রায় <strong>১০-১৫ মিনিট</strong> সময় লাগবে<br />
          🔒 আপনার সমস্ত তথ্য <strong>সম্পূর্ণ গোপনীয়</strong> এবং বেনামে সংরক্ষিত হবে
        </p>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '20px 0' }} />

      <h3 style={{ fontSize: '16px', color: '#333', marginBottom: '16px' }}>আপনার তথ্য</h3>

      <div className="form-group">
        <label htmlFor="academic_level">শিক্ষাবর্ষ (Academic Year)</label>
        <select id="academic_level" name="academic_level" value={form.academic_level} onChange={handleChange}>
          <option value="">-- নির্বাচন করুন --</option>
          <option value="Year 1">Year 1 (প্রথম বর্ষ)</option>
          <option value="Year 2">Year 2 (দ্বিতীয় বর্ষ)</option>
          <option value="Year 3">Year 3 (তৃতীয় বর্ষ)</option>
          <option value="Year 4">Year 4 (চতুর্থ বর্ষ)</option>
          <option value="Masters">Masters (স্নাতকোত্তর)</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="department_group">বিভাগ (Department)</label>
        <select id="department_group" name="department_group" value={form.department_group} onChange={handleChange}>
          <option value="">-- নির্বাচন করুন --</option>
          <option value="CSE">CSE</option>
          <option value="ICE">ICE</option>
          <option value="EEE">EEE</option>
          <option value="BBA">BBA</option>
          <option value="English">English</option>
          <option value="Law">Law</option>
          <option value="Pharmacy">Pharmacy</option>
          <option value="Other">Other (অন্যান্য)</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="mfs_usage_frequency">আপনি কত ঘন ঘন বিকাশ/নগদ/রকেট ব্যবহার করেন?</label>
        <select id="mfs_usage_frequency" name="mfs_usage_frequency" value={form.mfs_usage_frequency} onChange={handleChange}>
          <option value="">-- নির্বাচন করুন --</option>
          <option value="Daily">প্রতিদিন (Daily)</option>
          <option value="Weekly">সপ্তাহে কয়েকবার (Weekly)</option>
          <option value="Monthly">মাসে কয়েকবার (Monthly)</option>
          <option value="Rarely">কদাচিৎ (Rarely)</option>
          <option value="Never">কখনো না (Never)</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="prior_scam_exposure">আপনি কি আগে কখনো সন্দেহজনক বা প্রতারণামূলক SMS পেয়েছেন?</label>
        <select id="prior_scam_exposure" name="prior_scam_exposure" value={form.prior_scam_exposure} onChange={handleChange}>
          <option value="">-- নির্বাচন করুন --</option>
          <option value="Yes_fell_for_it">হ্যাঁ, এবং আমি প্রতারিত হয়েছিলাম</option>
          <option value="Yes_recognized_it">হ্যাঁ, কিন্তু আমি বুঝতে পেরেছিলাম</option>
          <option value="Not_sure">নিশ্চিত নই</option>
          <option value="No">না, কখনো পাইনি</option>
        </select>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '20px 0' }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '20px' }}>
        <input
          type="checkbox"
          id="consent_agreed"
          name="consent_agreed"
          checked={form.consent_agreed}
          onChange={handleChange}
          style={{ marginTop: '4px', width: '18px', height: '18px', flexShrink: 0 }}
        />
        <label htmlFor="consent_agreed" style={{ fontSize: '13px', lineHeight: '1.6', color: '#555', cursor: 'pointer' }}>
          আমি এই গবেষণায় স্বেচ্ছায় অংশ নিতে সম্মত। আমি বুঝতে পারছি যে আমার তথ্য বেনামে 
          সংরক্ষিত হবে এবং শুধুমাত্র গবেষণার উদ্দেশ্যে ব্যবহৃত হবে। আমি যেকোনো সময় গবেষণা 
          থেকে বিরত থাকতে পারি।
        </label>
      </div>

      {error && (
        <div style={{ background: '#f8d7da', color: '#721c24', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <button
        className="btn-primary"
        onClick={handleSubmit}
        disabled={!isValid || loading}
      >
        {loading ? 'অপেক্ষা করুন...' : 'সম্মতি দিন এবং শুরু করুন ➜'}
      </button>
    </div>
  );
}
