import { useState } from 'react';

// Helper to render authentic Bangla numerals
const toBangla = (n) => {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(n).replace(/[0-9]/g, (d) => digits[d]);
};

export default function Stage2Practice({ stimuli, condition, onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(null);

  const practiceMessages = stimuli.filter(s => s.is_practice);
  const current = practiceMessages[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / practiceMessages.length) * 100);
  const avatarLetter = (current.sender_header || 'P').trim().charAt(0).toUpperCase();

  // Warning text determination for practice item (P02 is warned, P01 is unwarned)
  let warningText = null;
  if (current.warning_present) {
    warningText = condition === 'Condition_A'
      ? "বার্তাটি সন্দেহজনক হতে পারে। কোনো পদক্ষেপ নেওয়ার আগে ভালোভাবে যাচাই করুন।"
      : current.condition_b_warning;
  }

  const handleChoice = (choice) => {
    if (showFeedback) return;
    setSelectedChoice(choice);
    setShowFeedback(true);
  };

  const handleNext = () => {
    if (currentIndex < practiceMessages.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setShowFeedback(false);
      setSelectedChoice(null);
    } else {
      onComplete();
    }
  };

  return (
    <div className="experiment-container notranslate" translate="no">
      {/* Top App Bar & Progress */}
      <div className="top-bar">
        <div className="top-bar-sender-group">
          <div className="sender-avatar">
            {avatarLetter}
          </div>
          <div className="sender-text-info">
            <span className="sender-name">{current.sender_header}</span>
            <span className="sender-substatus">অনুশীলনী বার্তা</span>
          </div>
        </div>
        <span className="timestamp">{current.display_timestamp}</span>
      </div>

      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: `${progressPercent}%`, background: '#f59e0b' }} />
      </div>

      <div className="progress-meta-text">
        <span>অনুশীলনী {toBangla(currentIndex + 1)} / {toBangla(practiceMessages.length)}</span>
        <span>ডেমো ট্রায়াল</span>
      </div>

      <div key={current.id} className="message-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        
        {/* Layer 1: Scenario Context Card */}
        {current.scenario_context && (
          <div className="scenario-context-card">
            <div className="scenario-badge">
              <span>📌 আপনার বর্তমান পরিস্থিতি:</span>
            </div>
            <div className="scenario-body-text">
              {current.scenario_context}
            </div>
          </div>
        )}

        {/* Layer 2: Warning Banner (shown on P02 only) */}
        {warningText && (
          <div className="warning-banner" role="alert">
            <span className="warning-icon">⚠️</span>
            <div className="warning-content">
              {warningText}
            </div>
          </div>
        )}

        {/* Layer 3: Native SMS Message Bubble */}
        <div className="sms-bubble-container">
          <div className="sms-bubble">
            <div className="sms-bubble-sender-meta">
              {current.sender_header} • {current.display_timestamp}
            </div>
            <div>{current.sms_text}</div>
          </div>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Decision Prompt Label */}
        <div className="decision-prompt-label">
          আপনি এই মেসেজটি পেলে কী করতেন?
        </div>

        {/* Tactile Neutral Action Cards */}
        <div className="action-cards-container">
          <button
            type="button"
            className={`action-card ${selectedChoice === 'Proceed' ? 'selected' : ''}`}
            onClick={() => handleChoice('Proceed')}
            disabled={showFeedback}
          >
            <div className="action-card-number">{toBangla(1)}</div>
            <div className="action-card-text">লিংকে প্রবেশ করব</div>
          </button>

          <button
            type="button"
            className={`action-card ${selectedChoice === 'Verify' ? 'selected' : ''}`}
            onClick={() => handleChoice('Verify')}
            disabled={showFeedback}
          >
            <div className="action-card-number">{toBangla(2)}</div>
            <div className="action-card-text">অফিসিয়াল হটলাইন বা পরিচিত মাধ্যমে যাচাই করব</div>
          </button>

          <button
            type="button"
            className={`action-card ${selectedChoice === 'Ignore' ? 'selected' : ''}`}
            onClick={() => handleChoice('Ignore')}
            disabled={showFeedback}
          >
            <div className="action-card-number">{toBangla(3)}</div>
            <div className="action-card-text">বার্তাটি ভুয়া মনে করে এড়িয়ে যাব বা মুছে ফেলব</div>
          </button>
        </div>

        {/* Practice Confirmation Note */}
        {showFeedback && (
          <div style={{
            margin: '0 16px 20px',
            padding: '14px 16px',
            background: '#ecfdf5',
            borderRadius: '12px',
            border: '1px solid #a7f3d0',
            fontFamily: 'Hind Siliguri, Noto Sans Bengali, sans-serif'
          }}>
            <p style={{ fontSize: '14px', color: '#065f46', margin: '0 0 6px', fontWeight: 700 }}>
              ✅ অনুশীলনী উত্তর গৃহীত হয়েছে
            </p>
            <p style={{ fontSize: '13px', color: '#047857', margin: '0 0 12px', lineHeight: '1.5' }}>
              এটি একটি পরিচিতিমূলক অনুশীলনী ছিল। মূল পরীক্ষায় কোনো বিরতি ছাড়াই পরবর্তী বার্তাগুলো আসবে।
            </p>
            <button
              className="btn-primary"
              onClick={handleNext}
              style={{ padding: '12px', fontSize: '14px' }}
            >
              {currentIndex < practiceMessages.length - 1 ? 'পরবর্তী অনুশীলনী ➜' : 'মূল ২৪টি পরীক্ষা শুরু করুন ➜'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
