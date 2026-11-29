import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { collectLocalSessions } from '../lib/recovery';

export default function RecoverPage() {
  const [status, setStatus] = useState('checking'); // checking | synced | empty | error
  const [results, setResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [demoTargetPid, setDemoTargetPid] = useState(null);
  const [demoSaved, setDemoSaved] = useState(false);
  const [demoSaving, setDemoSaving] = useState(false);
  const [form, setForm] = useState({
    academic_level: '',
    department_group: '',
    mfs_usage_frequency: '',
    prior_scam_exposure: '',
  });

  const runSync = async () => {
    setStatus('checking');
    setErrorMsg('');

    try {
      const sessions = collectLocalSessions();
      if (sessions.length === 0) {
        setStatus('empty');
        return;
      }

      const res = await fetch('/api/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessions }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।');
      }

      // Persist mapped PIDs locally so future syncs stay idempotent
      for (const r of data.results || []) {
        try {
          localStorage.setItem(`recovered_pid_${r.local_pid}`, r.synced_pid);
          localStorage.setItem(`synced_${r.local_pid}`, 'true');
        } catch (e) {}
      }

      setResults(data.results || []);
      const needDemo = (data.results || []).find((r) => r.needs_demographics);
      if (needDemo) {
        setDemoTargetPid(needDemo.synced_pid);
      }
      setStatus('synced');
    } catch (err) {
      setErrorMsg(err.message || 'ডেটা সংরক্ষণ করা যায়নি।');
      setStatus('error');
    }
  };

  useEffect(() => {
    runSync();
  }, []);

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    if (!demoTargetPid || demoSaving) return;
    setDemoSaving(true);
    try {
      const res = await fetch('/api/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_demographics',
          participant_id: demoTargetPid,
          demographics: form,
        }),
      });
      if (res.ok) {
        setDemoSaved(true);
      }
    } catch (e) {
      console.warn(e);
    } finally {
      setDemoSaving(false);
    }
  };

  const totalUploadedTrials = results.reduce((acc, r) => acc + (r.inserted_trials || 0), 0);
  const totalCachedTrials = results.reduce((acc, r) => acc + (r.total_local_trials || 0), 0);

  return (
    <>
      <Head>
        <title>Data Recovery &amp; Verification | Understanding Bangla Scam Warnings</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="google" content="notranslate" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div className="experiment-container notranslate" translate="no">
        <div className="stage-content">
          <h1 className="stage-title">🔄 অংশগ্রহণ নিশ্চিতকরণ (Data Sync)</h1>
          <p className="stage-subtitle">
            Understanding Bangla Scam Warnings • East West University HCI Study
          </p>

          {status === 'checking' && (
            <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '14px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>⏳</div>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#0f172a' }}>
                আপনার ফোনের সংরক্ষিত উত্তরগুলো যাচাই ও আপলোড করা হচ্ছে...
              </p>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '6px' }}>
                অনুগ্রহ করে ২–৩ সেকেন্ড অপেক্ষা করুন।
              </p>
            </div>
          )}

          {status === 'synced' && (
            <div style={{ background: '#ecfdf5', padding: '22px', borderRadius: '14px', border: '1px solid #a7f3d0', marginBottom: '18px' }}>
              <div style={{ fontSize: '40px', textAlign: 'center', marginBottom: '8px' }}>✅</div>
              <h2 style={{ fontSize: '18px', color: '#065f46', textAlign: 'center', marginBottom: '8px' }}>
                {totalUploadedTrials > 0
                  ? 'আপনার উত্তরগুলো সফলভাবে ডাটাবেসে যুক্ত হয়েছে!'
                  : 'আপনার উত্তরগুলো ইতিমধ্যেই ডাটাবেসে সুরক্ষিত আছে!'}
              </h2>
              <p style={{ fontSize: '13.5px', color: '#047857', textAlign: 'center', lineHeight: '1.6' }}>
                মোট পরীক্ষিত সেশন: <strong>{results.length}</strong> | নতুন আপলোডকৃত ট্রায়াল:{' '}
                <strong>{totalUploadedTrials}</strong> (মোট ক্যাশড: {totalCachedTrials})
              </p>
            </div>
          )}

          {status === 'empty' && (
            <div style={{ background: '#f8fafc', padding: '22px', borderRadius: '14px', border: '1px solid #e2e8f0', textAlign: 'center', marginBottom: '18px' }}>
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>ℹ️</div>
              <h2 style={{ fontSize: '17px', color: '#1e293b', marginBottom: '8px' }}>
                এই ব্রাউজারে কোনো অসংরক্ষিত সেশন পাওয়া যায়নি
              </h2>
              <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.6' }}>
                আপনি যদি অন্য কোনো ব্রাউজার (যেমন: Chrome বা Safari) থেকে পরীক্ষায় অংশ নিয়ে থাকেন, অনুগ্রহ করে সেই একই ব্রাউজারে এই লিংকটি ওপেন করুন।
              </p>
            </div>
          )}

          {status === 'error' && (
            <div style={{ background: '#fef2f2', padding: '20px', borderRadius: '14px', border: '1px solid #fecaca', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '16px', color: '#991b1b', marginBottom: '8px' }}>
                ❌ সংযোগ ব্যর্থ হয়েছে
              </h2>
              <p style={{ fontSize: '13px', color: '#b91c1c', marginBottom: '14px' }}>{errorMsg}</p>
              <button className="btn-primary" onClick={runSync}>
                🔄 পুনরায় চেষ্টা করুন
              </button>
            </div>
          )}

          {/* Optional quick demographics recovery if recovered from offline cache */}
          {status === 'synced' && demoTargetPid && !demoSaved && (
            <form
              onSubmit={handleDemoSubmit}
              style={{ background: '#f8fafc', padding: '18px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '18px' }}
            >
              <h3 style={{ fontSize: '15px', color: '#0f172a', marginBottom: '6px' }}>
                📝 ঐচ্ছিক (১০ সেকেন্ড): আপনার প্রাথমিক তথ্য পুনরায় যুক্ত করুন
              </h3>
              <p style={{ fontSize: '12.5px', color: '#475569', marginBottom: '14px', lineHeight: '1.5' }}>
                আপনার ২৪টি মেসেজের উত্তর ইতিমধ্যেই সংরক্ষিত হয়েছে। গবেষণার বিশ্লেষণের জন্য নিচের ৪টি তথ্য দিলে আমরা কৃতজ্ঞ থাকব:
              </p>

              <div className="form-group">
                <label>শিক্ষাবর্ষ (Academic Year)</label>
                <select
                  value={form.academic_level}
                  onChange={(e) => setForm({ ...form, academic_level: e.target.value })}
                  required
                >
                  <option value="">-- নির্বাচন করুন --</option>
                  <option value="Year 1">Year 1 (প্রথম বর্ষ)</option>
                  <option value="Year 2">Year 2 (দ্বিতীয় বর্ষ)</option>
                  <option value="Year 3">Year 3 (তৃতীয় বর্ষ)</option>
                  <option value="Year 4">Year 4 (চতুর্থ বর্ষ)</option>
                  <option value="Masters">Masters (স্নাতকোত্তর)</option>
                </select>
              </div>

              <div className="form-group">
                <label>বিভাগ (Department)</label>
                <select
                  value={form.department_group}
                  onChange={(e) => setForm({ ...form, department_group: e.target.value })}
                  required
                >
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
                <label>বিকাশ/নগদ/রকেট ব্যবহারের হার</label>
                <select
                  value={form.mfs_usage_frequency}
                  onChange={(e) => setForm({ ...form, mfs_usage_frequency: e.target.value })}
                  required
                >
                  <option value="">-- নির্বাচন করুন --</option>
                  <option value="Daily">প্রতিদিন (Daily)</option>
                  <option value="Weekly">সপ্তাহে কয়েকবার (Weekly)</option>
                  <option value="Monthly">মাসে কয়েকবার (Monthly)</option>
                  <option value="Rarely">কদাচিৎ (Rarely)</option>
                  <option value="Never">কখনো না (Never)</option>
                </select>
              </div>

              <div className="form-group">
                <label>পূর্বে কখনো প্রতারণামূলক SMS পেয়েছেন?</label>
                <select
                  value={form.prior_scam_exposure}
                  onChange={(e) => setForm({ ...form, prior_scam_exposure: e.target.value })}
                  required
                >
                  <option value="">-- নির্বাচন করুন --</option>
                  <option value="Yes_recognized_it">হ্যাঁ, কিন্তু আমি বুঝতে পেরেছিলাম</option>
                  <option value="Yes_fell_for_it">হ্যাঁ, এবং প্রতারিত হয়েছিলাম</option>
                  <option value="Not_sure">নিশ্চিত নই</option>
                  <option value="No">না, কখনো পাইনি</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" disabled={demoSaving}>
                {demoSaving ? 'সংরক্ষণ হচ্ছে...' : 'তথ্য আপডেট করুন ✓'}
              </button>
            </form>
          )}

          {demoSaved && (
            <div style={{ background: '#ecfdf5', color: '#065f46', padding: '14px', borderRadius: '10px', textAlign: 'center', fontSize: '13.5px', fontWeight: 600, marginBottom: '16px' }}>
              🎉 ধন্যবাদ! আপনার সম্পূর্ণ তথ্য ও উত্তর সফলভাবে সংরক্ষিত হয়েছে।
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 'auto', paddingTop: '12px' }}>
            <Link href="/" style={{ color: '#075E54', fontSize: '13.5px', fontWeight: 600, textDecoration: 'none' }}>
              ← মূল পরীক্ষায় ফিরে যান
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
