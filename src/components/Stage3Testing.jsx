import { useState, useEffect, useRef } from 'react';

// Helper to render authentic Bangla numerals
const toBangla = (n) => {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(n).replace(/[0-9]/g, (d) => digits[d]);
};

export default function Stage3Testing({ stimuli, condition, participantId, onComplete }) {
  // Filter 24 experimental stimuli (exclude practice items)
  const experimentalStimuli = stimuli.filter(s => !s.is_practice);

  // Shuffled sequence and navigation state
  const [shuffledStimuli, setShuffledStimuli] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(null);

  // Performance timer & tab switch tracking
  const startTimeRef = useRef(null);
  const tabSwitchedRef = useRef(false);

  // Initialize randomized order and restore progress if page refreshed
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

    // Check saved index for refresh recovery
    try {
      const savedIdx = parseInt(localStorage.getItem(savedIndexKey) || '0', 10);
      if (savedIdx >= 0 && savedIdx < order.length) {
        setCurrentIndex(savedIdx);
      }
    } catch (e) {}

    startTimeRef.current = performance.now();
  }, [participantId]);

  // Tab visibility detection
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

  // Reset timer on trial change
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
      <div className="experiment-container notranslate" translate="no" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <p style={{ fontFamily: 'Hind Siliguri, Noto Sans Bengali, sans-serif', color: '#64748b' }}>
          মেসেজ লোড হচ্ছে...
        </p>
      </div>
    );
  }

  const current = shuffledStimuli[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / shuffledStimuli.length) * 100);

  // Avatar initial
  const avatarLetter = (current.sender_header || 'M').trim().charAt(0).toUpperCase();

  // Warning Banner Content (The ONLY experimental difference between Condition_A and Condition_B)
  let warningText = null;
  if (current.warning_present) {
    warningText = condition === 'Condition_A' 
      ? "বার্তাটি সন্দেহজনক হতে পারে। কোনো পদক্ষেপ নেওয়ার আগে ভালোভাবে যাচাই করুন।" 
      : current.condition_b_warning;
  }

  const handleChoice = (choice) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSelectedChoice(choice);

    const endTime = performance.now();
    const latencyMs = Math.round(endTime - (startTimeRef.current || endTime));
    const wasTabSwitched = tabSwitchedRef.current;

    // Derived research metrics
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
      warning_present: Boolean(current.warning_present),
      warning_category: current.warning_category,
      user_choice: choice,
      is_unsafe_choice: isUnsafe,
      is_false_rejection: isFalseRejection,
      response_latency_ms: latencyMs,
      is_tab_switched: wasTabSwitched,
      timestamp_utc: new Date().toISOString(),
      material_version: 'v2.0-middle-ground'
    };

    // 1. Instant local backup (never lose data even offline)
    try {
      const existingLogs = JSON.parse(localStorage.getItem(`trials_${participantId}`) || '[]');
      existingLogs.push(trialPayload);
      localStorage.setItem(`trials_${participantId}`, JSON.stringify(existingLogs));
    } catch (e) {
      console.warn('LocalStorage backup failed', e);
    }

    // 2. Non-blocking network logging with automatic retry queue on failure
    const pendingKey = `pending_trials_${participantId}`;
    fetch('/api/log-response', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trialPayload),
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok || !body.success) {
          throw new Error(body.error || `HTTP ${res.status}`);
        }
        // Flush any previously queued trials if connection just recovered
        try {
          const pending = JSON.parse(localStorage.getItem(pendingKey) || '[]');
          if (pending.length > 0) {
            const syncRes = await fetch('/api/recover', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessions: [{ local_pid: participantId, assigned_condition: condition, trials: pending }],
              }),
            });
            if (syncRes.ok) {
              localStorage.removeItem(pendingKey);
            }
          }
        } catch (e) {}
      })
      .catch((err) => {
        console.warn('Background network log failed, queued for retry:', err);
        try {
          const pending = JSON.parse(localStorage.getItem(pendingKey) || '[]');
          pending.push(trialPayload);
          localStorage.setItem(pendingKey, JSON.stringify(pending));
        } catch (e) {}
      });

    // 3. Fast, smooth transition to the next question (150ms visual feedback)
    setTimeout(() => {
      const nextIndex = currentIndex + 1;
      try {
        localStorage.setItem(`exp_index_${participantId}`, nextIndex.toString());
      } catch (e) {}

      if (nextIndex < shuffledStimuli.length) {
        setCurrentIndex(nextIndex);
        setSelectedChoice(null);
        setIsSubmitting(false);
      } else {
        try {
          localStorage.removeItem(`exp_index_${participantId}`);
        } catch (e) {}
        onComplete();
      }
    }, 150);
  };

  return (
    <div className="experiment-container notranslate" translate="no">
      {/* Top App Bar & Progress Tracker */}
      <div className="top-bar">
        <div className="top-bar-sender-group">
          <div className="sender-avatar">
            {avatarLetter}
          </div>
          <div className="sender-text-info">
            <span className="sender-name">{current.sender_header}</span>
            <span className="sender-substatus">এসএমএস বিজ্ঞপ্তি</span>
          </div>
        </div>
        <span className="timestamp">{current.display_timestamp}</span>
      </div>

      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="progress-meta-text">
        <span>বার্তা {toBangla(currentIndex + 1)} / {toBangla(shuffledStimuli.length)}</span>
        <span>{toBangla(progressPercent)}% সম্পন্ন</span>
      </div>

      <div key={current.id} className="message-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        
        {/* Layer 1: Scenario Context Card (Identical for Both Condition_A and Condition_B) */}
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

        {/* Layer 2: Warning Banner (The ONLY difference between groups; hidden if unwarned) */}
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

        {/* Tactile Neutral Action Cards (Zero Experimenter Bias) */}
        <div className="action-cards-container">
          <button
            type="button"
            className={`action-card ${selectedChoice === 'Proceed' ? 'selected' : ''}`}
            onClick={() => handleChoice('Proceed')}
            disabled={isSubmitting}
          >
            <div className="action-card-number">{toBangla(1)}</div>
            <div className="action-card-text">লিংকে প্রবেশ করব</div>
          </button>

          <button
            type="button"
            className={`action-card ${selectedChoice === 'Verify' ? 'selected' : ''}`}
            onClick={() => handleChoice('Verify')}
            disabled={isSubmitting}
          >
            <div className="action-card-number">{toBangla(2)}</div>
            <div className="action-card-text">অফিসিয়াল হটলাইন বা পরিচিত মাধ্যমে যাচাই করব</div>
          </button>

          <button
            type="button"
            className={`action-card ${selectedChoice === 'Ignore' ? 'selected' : ''}`}
            onClick={() => handleChoice('Ignore')}
            disabled={isSubmitting}
          >
            <div className="action-card-number">{toBangla(3)}</div>
            <div className="action-card-text">বার্তাটি ভুয়া মনে করে এড়িয়ে যাব বা মুছে ফেলব</div>
          </button>
        </div>

      </div>
    </div>
  );
}
