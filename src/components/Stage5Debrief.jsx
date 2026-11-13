import { useState } from 'react';

export default function Stage5Debrief({ participantId, condition, onReset }) {
  const [copied, setCopied] = useState(false);
  const completionCode = `EWU-HCI-${participantId.replace('PID-', '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const copyToClipboard = () => {
    navigator.clipboard?.writeText(completionCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="experiment-container">
      <div className="debrief-page">
        <div className="success-icon" style={{ textAlign: 'center', fontSize: '50px', marginBottom: '10px' }}>
          🎉
        </div>

        <h1 style={{ fontSize: '22px', textAlign: 'center', color: '#075E54', marginBottom: '8px' }}>
          অংশগ্রহণের জন্য আন্তরিক ধন্যবাদ!
        </h1>

        <p style={{ textAlign: 'center', fontSize: '13px', color: '#666', marginBottom: '20px' }}>
          আপনার মূল্যবান প্রতিক্রিয়া বাংলা ভাষায় সাইবার নিরাপত্তা ও সচেতনতামূলক ব্যবস্থার উন্নয়নে সরাসরি অবদান রাখবে।
        </p>

        {/* Completion Code Box */}
        <div style={{ background: '#e8f5e9', border: '1px solid #c8e6c9', borderRadius: '12px', padding: '16px', textAlign: 'center', marginBottom: '24px' }}>
          <span style={{ fontSize: '12px', color: '#2e7d32', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
            আপনার অনন্য সমাপ্তি কোড (Completion Code)
          </span>
          <div className="completion-code" style={{ fontSize: '20px', fontWeight: 700, color: '#1b5e20', letterSpacing: '2px', margin: '4px 0' }}>
            {completionCode}
          </div>
          <button
            onClick={copyToClipboard}
            style={{
              background: '#2e7d32',
              color: 'white',
              border: 'none',
              padding: '6px 14px',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              marginTop: '6px'
            }}
          >
            {copied ? '✓ কপি করা হয়েছে!' : '📋 কোড কপি করুন'}
          </button>
        </div>

        {/* Research Debriefing Information */}
        <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '18px', marginBottom: '20px', borderLeft: '4px solid #075E54' }}>
          <h3 style={{ fontSize: '15px', color: '#075E54', margin: '0 0 10px 0' }}>
            🔍 গবেষণার পেছনের উদ্দেশ্য (Study Debrief)
          </h3>
          <p style={{ fontSize: '13px', lineHeight: '1.7', color: '#444', margin: '0 0 10px 0' }}>
            এই গবেষণার মূল উদ্দেশ্য হলো—বাংলা ভাষায় প্রতারণামূলক SMS সতর্কবার্তাগুলোর ধরণ (সাধারণ বনাম কারণসহ করণীয় পদক্ষেপ) 
            শিক্ষার্থীদের নিরাপদ সিদ্ধান্ত নিতে কতটা কার্যকর ভূমিকা পালন করে তা বৈজ্ঞানিকভাবে যাচাই করা।
          </p>
          <p style={{ fontSize: '13px', lineHeight: '1.7', color: '#444', margin: 0 }}>
            গবেষণায় সতর্কবার্তাগুলো বাস্তব ব্যবস্থার মতো <strong>ইচ্ছাকৃতভাবে ত্রুটিযুক্ত (Imperfect)</strong> রাখা হয়েছিল—কিছু প্রতারণামূলক 
            মেসেজে সতর্কতা ছিল না, আবার কিছু সাধারণ মেসেজে সতর্কতা প্রদর্শিত হয়েছিল, যাতে বোঝা যায় ব্যবহারকারীরা সতর্কতার ওপর কতটা অন্ধভাবে নির্ভর করেন।
          </p>
        </div>

        {/* Real-World Safety Tips for Students */}
        <div style={{ background: '#fff3cd', border: '1px solid #ffeeba', borderRadius: '12px', padding: '18px', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '15px', color: '#856404', margin: '0 0 12px 0' }}>
            🛡️ বাস্তব জীবনে নিরাপদ থাকার ৪টি গুরুত্বপূর্ণ নিয়ম
          </h3>
          <ul style={{ fontSize: '13px', lineHeight: '1.7', color: '#664d03', margin: 0, paddingLeft: '18px' }}>
            <li>
              <strong>কখনোই প্রসেসিং ফি দেবেন না:</strong> কোনো অনুমোদিত স্কলারশিপ বা আর্থিক অনুদান পেতে আগে থেকে কোনো প্রসেসিং ফি দিতে হয় না।
            </li>
            <li>
              <strong>অজানা ফর্মে ব্যক্তিগত তথ্য নয়:</strong> এসএমএস বা লিংকের মাধ্যমে কোনো গুগল ফর্মে জাতীয় পরিচয়পত্র (NID), ব্যাংকিং তথ্য বা ওটিপি (OTP) শেয়ার করবেন না।
            </li>
            <li>
              <strong>ডেলিভারি লিংক স্ক্যাম থেকে সাবধান:</strong> কুরিয়ারের ডেলিভারি আটকে থাকার কথা বলে ছোট অংকের রি-শিপিং চার্জ চাওয়ার লিংক সবসময় এড়িয়ে চলুন।
            </li>
            <li>
              <strong>সবসময় অফিসিয়াল মাধ্যমে যোগাযোগ করুন:</strong> যেকোনো সন্দেহজনক মেসেজ পেলে লিংকে ক্লিক না করে প্রতিষ্ঠানের মূল পোর্টাল বা অফিসিয়াল হটলাইনে ফোন দিন।
            </li>
          </ul>
        </div>

        <button
          className="btn-primary"
          onClick={onReset}
          style={{ background: '#555' }}
        >
          🔄 নতুন সেশন শুরু করুন / প্রস্থান করুন
        </button>
      </div>
    </div>
  );
}
