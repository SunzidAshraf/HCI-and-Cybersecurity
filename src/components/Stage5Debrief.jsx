import { useState } from 'react';

export default function Stage5Debrief({ participantId, condition, onReset }) {
  const [copied, setCopied] = useState(false);
  const completionCode = `EWU-HCI-${(participantId || 'PID-001').replace('PID-', '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const copyToClipboard = () => {
    navigator.clipboard?.writeText(completionCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="experiment-container">
      <div className="stage-content">
        <div style={{ textAlign: 'center', fontSize: '48px', marginBottom: '8px' }}>
          🎉
        </div>

        <h1 className="stage-title" style={{ textAlign: 'center', fontSize: '20px' }}>
          অংশগ্রহণের জন্য আন্তরিক ধন্যবাদ!
        </h1>

        <p className="stage-subtitle" style={{ textAlign: 'center', marginBottom: '18px' }}>
          আপনার মূল্যবান প্রতিক্রিয়া বাংলা ভাষায় সাইবার নিরাপত্তা ও সচেতনতামূলক সতর্কবার্তা উন্নয়নে ভূমিকা রাখবে।
        </p>

        {/* Completion Code Box */}
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '14px', padding: '16px', textAlign: 'center', marginBottom: '20px' }}>
          <span style={{ fontSize: '11.5px', color: '#065f46', fontWeight: 700, display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            আপনার অনন্য সমাপ্তি কোড (Completion Code)
          </span>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#047857', letterSpacing: '2px', margin: '6px 0' }}>
            {completionCode}
          </div>
          <button
            onClick={copyToClipboard}
            style={{
              background: '#047857',
              color: 'white',
              border: 'none',
              padding: '6px 14px',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: 600,
              fontFamily: 'Hind Siliguri, sans-serif'
            }}
          >
            {copied ? '✓ কপি করা হয়েছে!' : '📋 কোড কপি করুন'}
          </button>
        </div>

        {/* Research Debriefing Information */}
        <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '16px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontSize: '14px', color: '#075E54', margin: '0 0 8px 0', fontWeight: 700 }}>
            🔍 গবেষণার উদ্দেশ্য (Study Debrief)
          </h3>
          <p style={{ fontSize: '13px', lineHeight: '1.65', color: '#334155', margin: '0 0 8px 0' }}>
            এই গবেষণার মূল উদ্দেশ্য হলো বাস্তব প্রেক্ষাপটে বিভিন্ন ধরণের সতর্কবার্তা (সাধারণ বনাম কারণসহ করণীয় নির্দেশনা) 
            শিক্ষার্থীদের নিরাপদ সিদ্ধান্ত নিতে কতটা সহায়তা করে তা বৈজ্ঞানিকভাবে যাচাই করা।
          </p>
          <p style={{ fontSize: '13px', lineHeight: '1.65', color: '#334155', margin: 0 }}>
            গবেষণায় সতর্কবার্তাগুলো বাস্তব সাইবার প্রতিরক্ষা ব্যবস্থার মতো <strong>ইচ্ছাকৃতভাবে ত্রুটিযুক্ত (Imperfect)</strong> রাখা হয়েছিল—কিছু প্রতারণামূলক 
            বার্তায় কোনো সতর্কতা ছিল না এবং কিছু সাধারণ বার্তায় সতর্কতা দেখানো হয়েছিল, যাতে অতিরিক্ত নির্ভশীলতা (Automation Bias) পরিমাপ করা যায়।
          </p>
        </div>

        {/* Real-World Safety Tips for Students */}
        <div style={{ background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '14px', color: '#92400e', margin: '0 0 10px 0', fontWeight: 700 }}>
            🛡️ বাস্তব জীবনে নিরাপদ থাকার ৪টি মূল নিয়ম
          </h3>
          <ul style={{ fontSize: '12.5px', lineHeight: '1.65', color: '#78350f', margin: 0, paddingLeft: '18px' }}>
            <li><strong>প্রসেসিং ফি এড়িয়ে চলুন:</strong> কোনো অনুমোদিত স্কলারশিপে অগ্রিম ফি চাওয়া হয় না।</li>
            <li><strong>বাহ্যিক ফর্মে তথ্য নয়:</strong> এসএমএসের গুগল ফর্মে কখনো NID বা ওটিপি শেয়ার করবেন না।</li>
            <li><strong>পার্সেল চার্জ স্ক্যাম:</strong> ডেলিভারি আটকে থাকার নামে ছোট অংকের রি-শিপিং ফি চাওয়া প্রতারণার ফাঁদ।</li>
            <li><strong>হটলাইনে সরাসরি যাচাই:</strong> সন্দেহ হলে লিংকে না গিয়ে প্রতিষ্ঠানের মূল হটলাইনে কল দিন।</li>
          </ul>
        </div>

        <button
          className="btn-primary"
          onClick={onReset}
          style={{ background: '#475569' }}
        >
          🔄 নতুন সেশন শুরু করুন / প্রস্থান করুন
        </button>
      </div>
    </div>
  );
}
