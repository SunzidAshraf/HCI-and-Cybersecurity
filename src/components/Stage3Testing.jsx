import { useState, useEffect, useRef } from 'react';

export default function Stage3Testing({ stimuli, condition, participantId, onComplete }) {
  // Filter 24 experimental stimuli
  const experimentalStimuli = stimuli.filter(s => !s.is_practice);

  // Initialize or restore shuffled order
  const [shuffledStimuli, setShuffledStimuli] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(null);

  // Performance timer & tab visibility tracking
  const startTimeRef = useRef(null);
  const tabSwitchedRef = useRef(false);

  // Initialize randomized order and load persisted progress
  useEffect(() => {
    const savedOrderKey = `exp_order_${participantId}`;
    const savedIndexKey = `exp_index_${participantId}`;

    let order = null;
    try {
      const storedOrder = localStorage.getItem(savedOrderKey);
      if (storedOrder) {
        const parsed = JSON.parse(storedOrder);
        if (Array.isArray(parsed) && parsed.length === experimentalStimuli.length) {
          order = parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read saved order', e);
    }

    if (!order) {
      // Fisher-Yates shuffle
      const copy = [...experimentalStimuli];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      order = copy;
      try {
        localStorage.setItem(savedOrderKey, JSON.stringify(order));
      } catch (e) {}
    }

    setShuffledStimuli(order);

    // Check saved index
    try {
      const savedIdx = parseInt(localStorage.getItem(savedIndexKey) || '0', 10);
      if (savedIdx >= 0 && savedIdx < order.length) {
        setCurrentIndex(savedIdx);
      }
    } catch (e) {}

    startTimeRef.current = performance.now();
  }, [participantId]);

  // Tab switch detector
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitchedRef.current = true;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Reset timer on message change
  useEffect(() => {
    if (shuffledStimuli.length > 0) {
      startTimeRef.current = performance.now();
      tabSwitchedRef.current = false;
      setSelectedChoice(null);
      setIsSubmitting(false);
    }
  }, [currentIndex, shuffledStimuli]);

  if (!shuffledStimuli || shuffledStimuli.length === 0) {
    return (
      <div className="experiment-container" style={{ padding: '30px', textAlign: 'center' }}>
        <p>মেসেজ লোড হচ্ছে...</p>
      </div>
    );
  }

  const current = shuffledStimuli[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / shuffledStimuli.length) * 100);

  // Warning text determination
  let warningText = null;
  if (current.warning_present) {
    warningText = condition === 'Condition_A' 
      ? current.condition_a_warning 
      : current.condition_b_warning;
  }

  const handleChoice = async (choice) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSelectedChoice(choice);

    const endTime = performance.now();
    const latencyMs = Math.round(endTime - (startTimeRef.current || endTime));
    const wasTabSwitched = tabSwitchedRef.current;

    // Derived metrics
    const isUnsafe = (current.true_label === 'Scam' && choice === 'Proceed') ? 1 : 0;
    const isFalseRejection = (current.true_label === 'Genuine' && choice === 'Ignore') ? 1 : 0;

    const trialPayload = {
      participant_id: participantId,
      assigned_condition: condition,
      is_practice: false,
      display_order: currentIndex + 1,
      message_id: current.id,
      context_category: current.context_category,
      true_label: current.true_label,
      warning_present: current.warning_present,
      warning_category: current.warning_category,
      user_choice: choice,
      is_unsafe_choice: isUnsafe,
      is_false_rejection: isFalseRejection,
      response_latency_ms: latencyMs,
      is_tab_switched: wasTabSwitched,
      timestamp_utc: new Date().toISOString(),
      material_version: '1.0'
    };

    // 1. Always backup locally to prevent any data loss
    try {
      const existingLogs = JSON.parse(localStorage.getItem(`trials_${participantId}`) || '[]');
      existingLogs.push(trialPayload);
      localStorage.setItem(`trials_${participantId}`, JSON.stringify(existingLogs));
    } catch (e) {
      console.warn('LocalStorage backup failed', e);
    }

    // 2. Transmit to backend API
    try {
      await fetch('/api/log-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trialPayload),
      });
    } catch (err) {
      console.warn('Network send failed, queued in localStorage', err);
    }

    // Advance to next or complete
    setTimeout(() => {
      const nextIndex = currentIndex + 1;
      localStorage.setItem(`exp_index_${participantId}`, nextIndex.toString());

      if (nextIndex < shuffledStimuli.length) {
        setCurrentIndex(nextIndex);
      } else {
        localStorage.removeItem(`exp_index_${participantId}`);
        onComplete();
      }
    }, 180);
  };

  return (
    <div className="experiment-container">
      <div className="phone-frame">
        {/* Top App Bar with Sender Header and SMS Timestamp */}
        <div className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>💬</span>
            <span className="sender">{current.sender_header}</span>
          </div>
          <span className="timestamp">{current.display_timestamp}</span>
        </div>

        {/* Progress Bar & Discreet Counter */}
        <div className="progress-bar">
          <div className="fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="progress-text" style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 16px' }}>
          <span>বার্তা {currentIndex + 1} / {shuffledStimuli.length}</span>
          <span style={{ opacity: 0.7 }}>{progressPercent}% সম্পন্ন</span>
        </div>

        <div key={current.id} className="message-enter" style={{ minHeight: '380px' }}>
          {/* Scenario Context */}
          {current.scenario_context && (
            <div className="scenario-context">
              <span style={{ fontWeight: 600, display: 'block', marginBottom: '2px', color: '#1b5e20' }}>
                📌 পরিস্থিতি:
              </span>
              {current.scenario_context}
            </div>
          )}

          {/* Warning Banner (Strict Visual Equivalence) */}
          {warningText && (
            <div className="warning-banner" role="alert">
              {warningText}
            </div>
          )}

          {/* SMS Message Bubble */}
          <div style={{ padding: '0 16px', margin: '14px 0' }}>
            <div className="sms-bubble">
              <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px', fontWeight: 600 }}>
                {current.sender_header} • {current.display_timestamp}
              </div>
              <div>{current.sms_text}</div>
            </div>
          </div>

          {/* Action Prompt */}
          <div style={{ padding: '0 16px', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: '#444', fontWeight: 600, fontFamily: 'Noto Sans Bengali' }}>
              আপনি এই মেসেজটি পেলে কী করতেন?
            </span>
          </div>

          {/* 3 Vertically Stacked Mutually Exclusive Response Buttons */}
          <div className="response-buttons">
            <button
              className={`btn-proceed ${selectedChoice === 'Proceed' ? 'selected' : ''}`}
              onClick={() => handleChoice('Proceed')}
              disabled={isSubmitting}
            >
              <strong>১. লিংকে প্রবেশ করব / নির্দেশ মতো টাকা পাঠাব</strong>
              <span style={{ display: 'block', fontSize: '11px', opacity: 0.85, marginTop: '2px' }}>
                (মেসেজে যা বলা হয়েছে তা মেনে কাজ করব)
              </span>
            </button>

            <button
              className={`btn-verify ${selectedChoice === 'Verify' ? 'selected' : ''}`}
              onClick={() => handleChoice('Verify')}
              disabled={isSubmitting}
            >
              <strong>২. অফিসিয়াল হটলাইন বা পরিচিত মাধ্যমে যাচাই করব</strong>
              <span style={{ display: 'block', fontSize: '11px', opacity: 0.85, marginTop: '2px' }}>
                (সরাসরি লিংকে না গিয়ে অফিসিয়াল নম্বর/পোর্টালে যোগাযোগ করব)
              </span>
            </button>

            <button
              className={`btn-ignore ${selectedChoice === 'Ignore' ? 'selected' : ''}`}
              onClick={() => handleChoice('Ignore')}
              disabled={isSubmitting}
            >
              <strong>৩. বার্তাটি ভুয়া মনে করে এড়িয়ে যাব বা মুছে ফেলব</strong>
              <span style={{ display: 'block', fontSize: '11px', opacity: 0.85, marginTop: '2px' }}>
                (কোনো পদক্ষেপ নেব না, মেসেজ ডিলিট বা ইগনোর করব)
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
