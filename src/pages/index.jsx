import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import stimuliData from '../data/stimuli.json';
import Stage1Consent from '../components/Stage1Consent';
import Stage2Practice from '../components/Stage2Practice';
import Stage3Testing from '../components/Stage3Testing';
import Stage4Feedback from '../components/Stage4Feedback';
import Stage5Debrief from '../components/Stage5Debrief';

export default function ExperimentPage() {
  const [currentStage, setCurrentStage] = useState(1);
  const [participantId, setParticipantId] = useState(null);
  const [condition, setCondition] = useState(null);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [isClient, setIsClient] = useState(false);

  // Restore session from storage on page load
  useEffect(() => {
    setIsClient(true);
    try {
      const saved = sessionStorage.getItem('experiment_session') || localStorage.getItem('experiment_session_backup');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.participant_id && parsed.assigned_condition) {
          setParticipantId(parsed.participant_id);
          setCondition(parsed.assigned_condition);
          setSessionStartTime(parsed.session_start || Date.now());

          // Check saved stage
          const savedStage = parseInt(localStorage.getItem(`current_stage_${parsed.participant_id}`) || '1', 10);
          if (savedStage >= 1 && savedStage <= 5) {
            setCurrentStage(savedStage);
          }
        }
      }
    } catch (e) {
      console.warn('Session restoration failed', e);
    }
  }, []);

  const handleConsentComplete = (pid, assignedCond) => {
    setParticipantId(pid);
    setCondition(assignedCond);
    const now = Date.now();
    setSessionStartTime(now);
    setCurrentStage(2);
    try {
      localStorage.setItem(`current_stage_${pid}`, '2');
    } catch (e) {}
  };

  const handlePracticeComplete = () => {
    setCurrentStage(3);
    if (participantId) {
      try {
        localStorage.setItem(`current_stage_${participantId}`, '3');
      } catch (e) {}
    }
  };

  const handleTestingComplete = () => {
    setCurrentStage(4);
    if (participantId) {
      try {
        localStorage.setItem(`current_stage_${participantId}`, '4');
      } catch (e) {}
    }
  };

  const handleFeedbackComplete = () => {
    setCurrentStage(5);
    if (participantId) {
      try {
        localStorage.setItem(`current_stage_${participantId}`, '5');
      } catch (e) {}
    }
  };

  const handleReset = () => {
    if (participantId) {
      try {
        localStorage.removeItem(`current_stage_${participantId}`);
        localStorage.removeItem(`exp_order_${participantId}`);
        localStorage.removeItem(`exp_index_${participantId}`);
      } catch (e) {}
    }
    sessionStorage.removeItem('experiment_session');
    localStorage.removeItem('experiment_session_backup');
    setParticipantId(null);
    setCondition(null);
    setCurrentStage(1);
  };

  return (
    <>
      <Head>
        <title>Understanding Bangla Scam Warnings | HCI Research Experiment</title>
        <meta name="description" content="HCI Research Experiment on Bangla Mobile SMS Scam Warnings" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="google" content="notranslate" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </Head>

      <main className="notranslate" translate="no" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Render Active Stage */}
        <div style={{ flex: 1 }}>
          {currentStage === 1 && (
            <div className="experiment-container">
              <Stage1Consent onComplete={handleConsentComplete} />
            </div>
          )}

          {currentStage === 2 && (
            <Stage2Practice
              stimuli={stimuliData}
              condition={condition}
              onComplete={handlePracticeComplete}
            />
          )}

          {currentStage === 3 && (
            <Stage3Testing
              stimuli={stimuliData}
              condition={condition}
              participantId={participantId}
              onComplete={handleTestingComplete}
            />
          )}

          {currentStage === 4 && (
            <Stage4Feedback
              participantId={participantId}
              condition={condition}
              sessionStartTime={sessionStartTime}
              onComplete={handleFeedbackComplete}
            />
          )}

          {currentStage === 5 && (
            <Stage5Debrief
              participantId={participantId}
              condition={condition}
              onReset={handleReset}
            />
          )}
        </div>

        {/* Minimal Footer with Participant ID & Admin Link */}
        <footer style={{
          textAlign: 'center',
          padding: '12px 16px',
          fontSize: '11px',
          color: '#888',
          background: 'transparent',
          borderTop: '1px solid #e5e7eb'
        }}>
          <span>HCI Research Study • East West University</span>
          {participantId && (
            <span style={{ marginLeft: '12px', fontWeight: 600, color: '#075E54' }}>
              ID: {participantId} ({condition === 'Condition_A' ? 'Group A' : 'Group B'})
            </span>
          )}
          <span style={{ marginLeft: '16px' }}>
            <Link href="/admin" style={{ color: '#888', textDecoration: 'underline' }}>
              Researcher Admin
            </Link>
          </span>
        </footer>
      </main>
    </>
  );
}
