import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { collectLocalSessions } from '../lib/recovery';

function toCsvString(rows) {
  if (!rows || rows.length === 0) return '';
  const headerSet = new Set();
  for (const row of rows) {
    Object.keys(row).forEach((k) => headerSet.add(k));
  }
  const headers = Array.from(headerSet);
  const lines = [headers.join(',')];
  for (const row of rows) {
    const vals = headers.map((h) => {
      const val = row[h];
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
    lines.push(vals.join(','));
  }
  return '\uFEFF' + lines.join('\n');
}

function triggerCsvBlobDownload(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [downloadingType, setDownloadingType] = useState(null);
  const [dbConnected, setDbConnected] = useState(null);
  const [dbError, setDbError] = useState('');
  const [stats, setStats] = useState({
    totalParticipants: 0,
    completedParticipants: 0,
    groupACount: 0,
    groupBCount: 0,
    mobileCount: 0,
    desktopCount: 0,
    totalTrials: 0,
  });
  const [allLocalTrials, setAllLocalTrials] = useState([]);
  const [syncMessage, setSyncMessage] = useState('');
  const [syncingLocal, setSyncingLocal] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadLocalCache = () => {
    let localTrials = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('trials_PID-')) {
        try {
          const arr = JSON.parse(localStorage.getItem(key) || '[]');
          localTrials = localTrials.concat(arr);
        } catch (e) {}
      }
    }
    setAllLocalTrials(localTrials);
  };

  const fetchData = async (pass) => {
    try {
      const res = await fetch(`/api/export-csv?mode=status&password=${encodeURIComponent(pass)}`);
      if (res.status === 401) {
        setError('ভুল পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড দিন।');
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      const payload = await res.json();
      setIsAuthenticated(true);
      setError('');

      if (payload.connected) {
        setDbConnected(true);
        setDbError('');
        if (payload.stats) setStats(payload.stats);
      } else {
        setDbConnected(false);
        setDbError(payload.error || 'Supabase database is currently unreachable.');
      }

      loadLocalCache();
    } catch (err) {
      setError('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');
    sessionStorage.setItem('admin_pass', password);
    fetchData(password);
  };

  const handleDownload = async (type) => {
    setDownloadError('');
    setDownloadingType(type);
    try {
      const res = await fetch(`/api/export-csv?type=${type}&password=${encodeURIComponent(password)}`);
      if (!res.ok) {
        let msg = `Download failed (HTTP ${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson.error) msg = errJson.error;
        } catch (e) {}
        setDownloadError(msg);
        return;
      }

      const csvText = await res.text();
      const date = new Date().toISOString().split('T')[0];
      triggerCsvBlobDownload(csvText, `${type}_${date}.csv`);
    } catch (err) {
      setDownloadError('নেটওয়ার্ক সমস্যার কারণে ডাউনলোড ব্যর্থ হয়েছে: ' + err.message);
    } finally {
      setDownloadingType(null);
    }
  };

  const handleDownloadLocalCache = () => {
    if (allLocalTrials.length === 0) return;
    const csv = toCsvString(allLocalTrials);
    const date = new Date().toISOString().split('T')[0];
    triggerCsvBlobDownload(csv, `browser_cache_trials_${date}.csv`);
  };

  const handleSyncLocalCache = async () => {
    setSyncingLocal(true);
    setSyncMessage('');
    try {
      const sessions = collectLocalSessions();
      if (sessions.length === 0) {
        setSyncMessage('এই ব্রাউজারে কোনো লোকাল সেশন পাওয়া যায়নি।');
        return;
      }
      const res = await fetch('/api/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessions }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Sync failed');
      }
      const uploaded = (data.results || []).reduce((acc, r) => acc + (r.inserted_trials || 0), 0);
      for (const r of data.results || []) {
        try {
          localStorage.setItem(`recovered_pid_${r.local_pid}`, r.synced_pid);
          localStorage.setItem(`synced_${r.local_pid}`, 'true');
        } catch (e) {}
      }
      setSyncMessage(
        uploaded > 0
          ? `✅ ${uploaded} টি নতুন ট্রায়াল রো Supabase-এ আপলোড হয়েছে!`
          : '✅ এই ব্রাউজারের সব সেশন ইতিমধ্যেই Supabase-এ রয়েছে (ডুপ্লিকেট হয়নি)।'
      );
      await fetchData(password);
    } catch (err) {
      setSyncMessage('❌ সিঙ্ক ব্যর্থ হয়েছে: ' + err.message);
    } finally {
      setSyncingLocal(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('admin_pass');
    if (saved) {
      setPassword(saved);
      fetchData(saved);
    }
  }, []);

  const recentTrials = allLocalTrials.slice(-15).reverse();

  return (
    <>
      <Head>
        <title>Researcher Admin Dashboard | Bangla Scam Warnings Study</title>
      </Head>

      <div className="admin-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ margin: 0, color: '#075E54' }}>🔬 Researcher Admin Portal</h1>
            <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '13px' }}>
              Understanding Bangla Scam Warnings • HCI Data Export &amp; QA Dashboard
            </p>
          </div>
          <Link href="/" style={{ color: '#075E54', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }}>
            ← মূল পরীক্ষায় যান
          </Link>
        </div>

        {!isAuthenticated ? (
          <div className="admin-card" style={{ maxWidth: '420px', margin: '40px auto' }}>
            <h2 style={{ fontSize: '18px', marginBottom: '16px', color: '#333' }}>গবেষক লগইন</h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="admin_pass">অ্যাডমিন পাসওয়ার্ড (Admin Password)</label>
                <input
                  type="password"
                  id="admin_pass"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter ADMIN_PASSWORD"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}
                />
              </div>
              {error && (
                <div style={{ color: '#dc3545', fontSize: '13px', marginBottom: '14px' }}>
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
              >
                {loading ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন ➜'}
              </button>
            </form>
          </div>
        ) : (
          <div>
            {/* Database Connection Status Banner */}
            {dbConnected === false && (
              <div className="admin-card" style={{ background: '#fff3cd', border: '1px solid #ffecb5', color: '#664d03' }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>
                  ⚠️ Supabase ক্লাউড ডাটাবেস সংযুক্ত নয় (Paused / Unreachable)
                </h3>
                <p style={{ margin: '0 0 8px 0', fontSize: '13px', lineHeight: '1.6' }}>
                  <strong>কারণ:</strong> {dbError}
                </p>
                <p style={{ margin: 0, fontSize: '13px', lineHeight: '1.6' }}>
                  <strong>সমাধান:</strong> Supabase Free Tier প্রজেক্ট ৭ দিন নিষ্ক্রিয় থাকলে অটো-পজ (Pause) হয়ে যায়।{' '}
                  <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" style={{ color: '#0d6efd', fontWeight: 600 }}>
                    Supabase Dashboard
                  </a>{' '}
                  ওপেন করে আপনার প্রজেক্টে <strong>&quot;Restore / Resume project&quot;</strong> বাটনে ক্লিক করুন, অথবা নিচের Browser Cache বাটন থেকে স্থানীয় ডেটা CSV ডাউনলোড করুন।
                </p>
              </div>
            )}

            {/* Live Cloud Recruitment Stats */}
            {dbConnected === true && (
              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h2 style={{ fontSize: '17px', margin: 0, color: '#075E54' }}>
                    📡 লাইভ ডাটাবেস পরিসংখ্যান (Supabase Connected ✅)
                  </h2>
                  <button
                    onClick={() => fetchData(password)}
                    style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '5px 10px', fontSize: '12px', cursor: 'pointer' }}
                  >
                    🔄 Refresh
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#075E54' }}>{stats.totalParticipants}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>মোট অংশগ্রহণকারী</div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#10b981' }}>{stats.completedParticipants}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>সম্পন্ন সেশন</div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#334155' }}>{stats.groupACount} / {stats.groupBCount}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Group A / Group B</div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#334155' }}>{stats.mobileCount} / {stats.desktopCount}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>Mobile / Desktop</div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#0d6efd' }}>{stats.totalTrials}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>মোট ট্রায়াল রো</div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions & CSV Downloads */}
            <div className="admin-card">
              <h2 style={{ fontSize: '18px', color: '#333', marginBottom: '10px' }}>
                📥 সরাসরি ডেটাসেট ডাউনলোড (1-Click CSV Exports)
              </h2>
              <p style={{ fontSize: '13px', color: '#555', marginBottom: '16px', lineHeight: '1.6' }}>
                Python ও R স্ক্রিপ্টে সরাসরি বিশ্লেষণের জন্য সম্পূর্ণ কাঁচা ডেটা (Raw Data) ডাউনলোড করুন।
                প্রতিটি ফাইলে বাংলা ফন্ট ও এক্সেল উপযোগী (UTF-8 with BOM) এনকোডিং নিশ্চিত করা হয়েছে।
              </p>

              {downloadError && (
                <div style={{ background: '#f8d7da', color: '#842029', border: '1px solid #f5c2c7', padding: '12px', borderRadius: '8px', marginBottom: '14px', fontSize: '13px' }}>
                  ❌ {downloadError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleDownload('trial_responses')}
                  disabled={downloadingType !== null}
                  className="btn-download"
                >
                  {downloadingType === 'trial_responses'
                    ? '⏳ ডাউনলোড হচ্ছে...'
                    : '📊 Download trial_responses.csv (২৪টি ট্রায়াল/শিক্ষার্থী)'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload('participants')}
                  disabled={downloadingType !== null}
                  className="btn-download"
                  style={{ background: '#0d6efd' }}
                >
                  {downloadingType === 'participants'
                    ? '⏳ ডাউনলোড হচ্ছে...'
                    : '👥 Download participants.csv (জনতাত্ত্বিক ও ফিডব্যাক ডেটা)'}
                </button>
              </div>
            </div>

            {/* Remote Student Recovery Link Card */}
            <div className="admin-card" style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
              <h3 style={{ fontSize: '15px', color: '#1e3a8a', margin: '0 0 8px 0' }}>
                🔗 রিমোট ডেটা রিকভারি লিংক (Remote Student Sync)
              </h3>
              <p style={{ fontSize: '13px', color: '#1e40af', margin: '0 0 8px 0', lineHeight: '1.6' }}>
                কোনো শিক্ষার্থী যদি ডাটাবেস পজ থাকা অবস্থায় পরীক্ষায় অংশ নিয়ে থাকে, তাদের ফোনের ব্রাউজার ক্যাশ থেকে উত্তরগুলো পুনরুদ্ধার করতে এই লিংকটি WhatsApp/গ্রুপে শেয়ার করুন:
              </p>
              <code style={{ display: 'block', background: '#ffffff', padding: '8px 12px', borderRadius: '6px', border: '1px solid #93c5fd', fontSize: '12.5px', color: '#1e3a8a', wordBreak: 'break-all' }}>
                https://hci-and-cybersecurity.vercel.app/recover
              </code>
            </div>

            {/* Experimental Integrity Rules */}
            <div className="admin-card" style={{ background: '#f8f9fa' }}>
              <h3 style={{ fontSize: '16px', color: '#333', marginBottom: '10px' }}>
                🛡️ ডাটাবেস নিরাপত্তা ও গবেষণা প্রোটোকল (QA Checklist)
              </h3>
              <ul style={{ fontSize: '13px', lineHeight: '1.7', color: '#555', paddingLeft: '20px', margin: 0 }}>
                <li><strong>Concealed Balanced Allocation:</strong> প্রতিটি নতুন শিক্ষার্থী স্বয়ংক্রিয়ভাবে Group A এবং Group B-এর সমান সংখ্যা বজায় রেখে নিযুক্ত হচ্ছে।</li>
                <li><strong>Append-Only Security:</strong> ডাটাবেসের RLS পলিসি ট্রায়াল ওভাররাইট বা মুছে ফেলা প্রতিরোধ করে।</li>
                <li><strong>High Precision Reaction Timing:</strong> ক্লায়েন্ট-সাইড <code>performance.now()</code> ব্যবহার করে মিলি-সেকেন্ড নির্ভুলভাবে পরিমাপ করা হয়।</li>
                <li><strong>Window Blur / Tab Switch Flag:</strong> কোনো শিক্ষার্থী সিদ্ধান্ত নেওয়ার মাঝে ট্যাব পরিবর্তন বা মিনিমাইজ করলে তা <code>is_tab_switched</code> কলামে রেকর্ড হয়।</li>
              </ul>
            </div>

            {/* Recent Trial Activity Preview + Browser Cache Rescue Export */}
            {recentTrials.length > 0 && (
              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <h3 style={{ fontSize: '16px', color: '#333', margin: 0 }}>
                    🕒 সর্বশেষ ট্রায়াল অ্যাক্টিভিটি (Browser Cache Preview — {allLocalTrials.length} টি রো)
                  </h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={handleSyncLocalCache}
                      disabled={syncingLocal}
                      className="btn-download"
                      style={{ background: '#075E54', padding: '8px 14px', fontSize: '12.5px' }}
                    >
                      {syncingLocal ? '⏳ সিঙ্ক হচ্ছে...' : '☁️ Sync Cache to Supabase'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadLocalCache}
                      className="btn-download"
                      style={{ background: '#475569', padding: '8px 14px', fontSize: '12.5px' }}
                    >
                      💾 Download Browser Cache CSV
                    </button>
                  </div>
                </div>
                {syncMessage && (
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '10px 12px', borderRadius: '8px', marginBottom: '12px', fontSize: '13px' }}>
                    {syncMessage}
                  </div>
                )}
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#e9ecef', borderBottom: '2px solid #dee2e6' }}>
                        <th style={{ padding: '8px' }}>PID</th>
                        <th style={{ padding: '8px' }}>গ্রুপ</th>
                        <th style={{ padding: '8px' }}>মেসেজ ID</th>
                        <th style={{ padding: '8px' }}>প্রকৃত ধরণ</th>
                        <th style={{ padding: '8px' }}>সতর্কতা?</th>
                        <th style={{ padding: '8px' }}>পছন্দ</th>
                        <th style={{ padding: '8px' }}>লেটেন্সি (ms)</th>
                        <th style={{ padding: '8px' }}>অনিরাপদ পছন্দ?</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentTrials.map((t, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                          <td style={{ padding: '8px', fontWeight: 600 }}>{t.participant_id}</td>
                          <td style={{ padding: '8px' }}>{t.assigned_condition}</td>
                          <td style={{ padding: '8px' }}>{t.message_id}</td>
                          <td style={{ padding: '8px' }}>{t.true_label}</td>
                          <td style={{ padding: '8px' }}>{t.warning_present ? 'হ্যাঁ' : 'না'}</td>
                          <td style={{ padding: '8px', fontWeight: 600, color: t.user_choice === 'Proceed' ? '#dc3545' : t.user_choice === 'Verify' ? '#d39e00' : '#28a745' }}>
                            {t.user_choice}
                          </td>
                          <td style={{ padding: '8px' }}>{t.response_latency_ms} ms</td>
                          <td style={{ padding: '8px' }}>
                            {t.is_unsafe_choice === 1 ? (
                              <span style={{ color: '#dc3545', fontWeight: 700 }}>১ (বিপদজনক)</span>
                            ) : (
                              <span style={{ color: '#28a745' }}>০ (নিরাপদ)</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
