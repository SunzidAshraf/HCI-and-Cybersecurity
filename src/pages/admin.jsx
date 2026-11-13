import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalParticipants: 0,
    completedParticipants: 0,
    groupACount: 0,
    groupBCount: 0,
    mobileCount: 0,
    desktopCount: 0,
    totalTrials: 0,
  });
  const [recentTrials, setRecentTrials] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!password) return;

    // Verify by attempting to fetch participants
    setLoading(true);
    setError('');

    // Save in session
    sessionStorage.setItem('admin_pass', password);
    fetchData(password);
  };

  const fetchData = async (pass) => {
    try {
      // Test credentials with export endpoint
      const res = await fetch(`/api/export-csv?type=participants&password=${encodeURIComponent(pass)}`);
      if (res.status === 401) {
        setError('ভুল পাসওয়ার্ড! সঠিক অ্যাডমিন পাসওয়ার্ড দিন।');
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      setIsAuthenticated(true);
      setError('');

      // Also read local storage mock sessions if available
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

      if (localTrials.length > 0) {
        setRecentTrials(localTrials.slice(-10).reverse());
      }
    } catch (err) {
      console.warn('API error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('admin_pass');
    if (saved) {
      setPassword(saved);
      fetchData(saved);
    }
  }, []);

  return (
    <>
      <Head>
        <title>Researcher Admin Dashboard | Bangla Scam Warnings Study</title>
      </Head>

      <div className="admin-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h1 style={{ margin: 0, color: '#075E54' }}>🔬 Researcher Admin Portal</h1>
            <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '13px' }}>
              Understanding Bangla Scam Warnings • HCI Data Export & QA Dashboard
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
            {/* Quick Actions & CSV Downloads */}
            <div className="admin-card">
              <h2 style={{ fontSize: '18px', color: '#333', marginBottom: '14px' }}>
                📥 সরাসরি ডেটাসেট ডাউনলোড (1-Click CSV Exports)
              </h2>
              <p style={{ fontSize: '13px', color: '#555', marginBottom: '16px', lineHeight: '1.6' }}>
                Python ও R স্ক্রিপ্টে সরাসরি বিশ্লেষণের জন্য সম্পূর্ণ কাঁচা ডেটা (Raw Data) ডাউনলোড করুন।
                প্রতিটি ফাইলে বাংলা ফন্ট ও এক্সেল兼容 (UTF-8 with BOM) এনকোডিং নিশ্চিত করা হয়েছে।
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <a
                  href={`/api/export-csv?type=trial_responses&password=${encodeURIComponent(password)}`}
                  className="btn-download"
                  style={{ textDecoration: 'none', display: 'inline-block', fontWeight: 600 }}
                  download
                >
                  📊 Download trial_responses.csv (২৪টি ট্রায়াল/শিক্ষার্থী)
                </a>

                <a
                  href={`/api/export-csv?type=participants&password=${encodeURIComponent(password)}`}
                  className="btn-download"
                  style={{ textDecoration: 'none', display: 'inline-block', fontWeight: 600, background: '#0d6efd' }}
                  download
                >
                  👥 Download participants.csv (জনতাত্ত্বিক ও ফিডব্যাক ডেটা)
                </a>
              </div>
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

            {/* Recent Trial Activity Preview */}
            {recentTrials.length > 0 && (
              <div className="admin-card">
                <h3 style={{ fontSize: '16px', color: '#333', marginBottom: '12px' }}>
                  🕒 সর্বশেষ ট্রায়াল অ্যাক্টিভিটি (Browser Cache Preview)
                </h3>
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
