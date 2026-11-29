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
      if (!res.ok || !data.participant_id) {
        throw new Error(data.error || 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }

      // Store session & demographics locally for crash/offline resilience
      const sessionData = {
        participant_id: data.participant_id,
        assigned_condition: data.assigned_condition,
        session_start: Date.now(),
      };
      sessionStorage.setItem('experiment_session', JSON.stringify(sessionData));
      localStorage.setItem('experiment_session_backup', JSON.stringify(sessionData));
      try {
        localStorage.setItem(
          `demo_${data.participant_id}`,
          JSON.stringify({
            academic_level: form.academic_level,
            department_group: form.department_group,
            mfs_usage_frequency: form.mfs_usage_frequency,
            prior_scam_exposure: form.prior_scam_exposure,
          })
        );
      } catch (e) {}

      onComplete(data.participant_id, data.assigned_condition);
    } catch (err) {
      setError(err.message || 'কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
      setLoading(false);
    }
  };

  return (
    <div className="stage-content">
      <h1 className="stage-title">📋 গবেষণায় স্বাগতম</h1>
      <h2 className="stage-subtitle">
        Understanding Bangla Scam Warnings • HCI Research
      </h2>

      <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '14px 16px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
        <p style={{ fontSize: '13.5px', lineHeight: '1.65', color: '#334155', margin: 0 }}>
          এই গবেষণায় আপনাকে কিছু বাস্তবধর্মী বাংলা SMS মেসেজ এবং প্রাসঙ্গিক প্রেক্ষাপট দেখানো হবে। 
          প্রতিটি মেসেজ পড়ে স্বাভাবিকভাবে সিদ্ধান্ত নিন আপনি বাস্তবে কী করতেন। কোনো সঠিক বা ভুল উত্তর নেই।
        </p>
      </div>

      <div style={{ background: '#fff3cd', borderRadius: '12px', padding: '12px 14px', marginBottom: '18px', border: '1px solid #ffeeba' }}>
        <p style={{ fontSize: '12.5px', lineHeight: '1.6', color: '#856404', margin: 0 }}>
          ⚠️ <strong>গবেষণামূলক নিরাপত্তা নিশ্চয়তা:</strong> প্রদর্শিত সমস্ত বার্তা, লিংক ও নম্বর কাল্পনিক। কোনো অর্থ লেনদেন বা ব্যক্তিগত তথ্য সংগ্রহ হবে না।
        </p>
      </div>

      <div style={{ marginBottom: '18px', fontSize: '13px', color: '#475569', lineHeight: '1.6' }}>
        📱 মোট <strong>২৪টি বার্তা</strong> (প্রথমে ২টি ডেমো অনুশীলনী)<br />
        ⏱️ সময় লাগবে প্রায় <strong>৮–১২ মিনিট</strong><br />
        🔒 সমস্ত প্রতিক্রিয়া <strong>সম্পূর্ণ বেনামে</strong> সংরক্ষিত হবে
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '16px 0' }} />

      <h3 style={{ fontSize: '15px', color: '#0f172a', marginBottom: '14px', fontWeight: 700 }}>
        আপনার প্রাথমিক তথ্য (Demographics)
      </h3>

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
        <label htmlFor="mfs_usage_frequency">বিকাশ/নগদ/রকেট ব্যবহারের হার</label>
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
        <label htmlFor="prior_scam_exposure">পূর্বে কখনো সন্দেহজনক বা প্রতারণামূলক SMS পেয়েছেন?</label>
        <select id="prior_scam_exposure" name="prior_scam_exposure" value={form.prior_scam_exposure} onChange={handleChange}>
          <option value="">-- নির্বাচন করুন --</option>
          <option value="Yes_recognized_it">হ্যাঁ, কিন্তু আমি বুঝতে পেরেছিলাম</option>
          <option value="Yes_fell_for_it">হ্যাঁ, এবং প্রতারিত হয়েছিলাম</option>
          <option value="Not_sure">নিশ্চিত নই</option>
          <option value="No">না, কখনো পাইনি</option>
        </select>
      </div>

      <div style={{ margin: '18px 0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        <input
          type="checkbox"
          id="consent_agreed"
          name="consent_agreed"
          checked={form.consent_agreed}
          onChange={handleChange}
          style={{ marginTop: '3px', width: '18px', height: '18px', flexShrink: 0, accentColor: '#075E54' }}
        />
        <label htmlFor="consent_agreed" style={{ fontSize: '12.5px', lineHeight: '1.5', color: '#475569', cursor: 'pointer' }}>
          আমি এই গবেষণায় স্বেচ্ছায় অংশ নিতে সম্মত। আমার তথ্য বেনামে সংরক্ষিত হবে এবং শুধুমাত্র গবেষণায় ব্যবহৃত হবে।
        </label>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      <button
        className="btn-primary"
        onClick={handleSubmit}
        disabled={!isValid || loading}
      >
        {loading ? 'প্রস্তুত হচ্ছে...' : 'সম্মতি দিন এবং শুরু করুন ➜'}
      </button>
    </div>
  );
}
