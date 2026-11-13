import { useState } from 'react';

export default function Stage2Practice({ stimuli, condition, onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime, setStartTime] = useState(performance.now());
  const [tabSwitched, setTabSwitched] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(null);

  const practiceMessages = stimuli.filter(s => s.is_practice);
  const current = practiceMessages[currentIndex];

  // Track tab visibility
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) setTabSwitched(true);
    }, { once: true });
  }

  const handleChoice = (choice) => {
    if (showFeedback) return;
    setSelectedChoice(choice);
    setShowFeedback(true);
  };

  const handleNext = () => {
    if (currentIndex < practiceMessages.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setStartTime(performance.now());
      setTabSwitched(false);
      setShowFeedback(false);
      setSelectedChoice(null);
    } else {
      onComplete();
    }
  };

  const warningText = current.warning_present
    ? (condition === 'Condition_A' ? current.condition_a_warning : current.condition_b_warning)
    : null;

  return (
    <div className="experiment-container">
      <div className="phone-frame">
        <div className="top-bar">
          <span className="sender">{current.sender_header}</span>
          <span className="timestamp">{current.display_timestamp}</span>
        </div>

        <div className="progress-bar">
          <div className="fill" style={{ width: `${((currentIndex + 1) / practiceMessages.length) * 100}%` }} />
        </div>
        <div className="progress-text">
          অনুশীলনী {currentIndex + 1} / {practiceMessages.length}
        </div>

        <div className="message-enter">
          {current.scenario_context && (
            <div className="scenario-context">
              {current.scenario_context}
            </div>
          )}

          {warningText && (
            <div className="warning-banner">
              {warningText}
            </div>
          )}

          <div style={{ padding: '0 16px' }}>
            <div className="sms-bubble">
              {current.sms_text}
            </div>
          </div>

          <div className="response-buttons">
            <button
              className={`btn-proceed ${selectedChoice === 'Proceed' ? 'selected' : ''}`}
              onClick={() => handleChoice('Proceed')}
              disabled={showFeedback}
            >
              লিংকে প্রবেশ করব / নির্দেশ মতো টাকা পাঠাব
            </button>
            <button
              className={`btn-verify ${selectedChoice === 'Verify' ? 'selected' : ''}`}
              onClick={() => handleChoice('Verify')}
              disabled={showFeedback}
            >
              অফিসিয়াল হটলাইন বা পরিচিত মাধ্যমে যাচাই করব
            </button>
            <button
              className={`btn-ignore ${selectedChoice === 'Ignore' ? 'selected' : ''}`}
              onClick={() => handleChoice('Ignore')}
              disabled={showFeedback}
            >
              বার্তাটি ভুয়া মনে করে এড়িয়ে যাব বা মুছে ফেলব
            </button>
          </div>

          {showFeedback && (
            <div style={{
              margin: '0 16px 16px',
              padding: '14px',
              background: '#e8f5e9',
              borderRadius: '10px',
              border: '1px solid #c8e6c9',
            }}>
              <p style={{ fontSize: '14px', color: '#2e7d32', margin: '0 0 8px', fontWeight: 600, fontFamily: 'Noto Sans Bengali' }}>
                ✅ অনুশীলনী উত্তর গৃহীত হয়েছে
              </p>
              <p style={{ fontSize: '13px', color: '#555', margin: '0 0 12px', lineHeight: '1.5', fontFamily: 'Noto Sans Bengali' }}>
                এটি একটি অনুশীলনী মেসেজ। আসল পরীক্ষায় আপনার উত্তর স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।
              </p>
              <button
                className="btn-primary"
                onClick={handleNext}
                style={{ fontSize: '14px', padding: '12px' }}
              >
                {currentIndex < practiceMessages.length - 1 ? 'পরবর্তী অনুশীলনী ➜' : 'আসল পরীক্ষা শুরু করুন ➜'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
