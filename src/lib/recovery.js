// Shared helper to read cached trial/feedback sessions from browser localStorage
export function collectLocalSessions() {
  if (typeof window === 'undefined') return [];

  const pids = new Set();
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('trials_PID-')) {
      pids.add(key.replace('trials_', ''));
    } else if (key && key.startsWith('feedback_PID-')) {
      pids.add(key.replace('feedback_', ''));
    }
  }

  let backupSession = null;
  try {
    backupSession = JSON.parse(localStorage.getItem('experiment_session_backup') || 'null');
  } catch (e) {}

  const sessions = [];
  for (const pid of pids) {
    let trials = [];
    let feedback = null;
    let demographics = null;
    let mappedPid = null;

    try {
      trials = JSON.parse(localStorage.getItem(`trials_${pid}`) || '[]');
    } catch (e) {}
    try {
      feedback = JSON.parse(localStorage.getItem(`feedback_${pid}`) || 'null');
    } catch (e) {}
    try {
      demographics = JSON.parse(localStorage.getItem(`demo_${pid}`) || 'null');
    } catch (e) {}
    try {
      mappedPid = localStorage.getItem(`recovered_pid_${pid}`) || null;
    } catch (e) {}

    if (trials.length === 0 && !feedback) continue;

    const assignedCondition =
      trials[0]?.assigned_condition ||
      (backupSession?.participant_id === pid ? backupSession.assigned_condition : null);

    sessions.push({
      local_pid: pid,
      mapped_pid: mappedPid,
      assigned_condition: assignedCondition,
      device_type: window.innerWidth <= 768 ? 'Mobile' : 'Desktop',
      viewport_width: window.innerWidth,
      user_agent: navigator.userAgent,
      demographics,
      trials,
      feedback,
    });
  }
  return sessions;
}
