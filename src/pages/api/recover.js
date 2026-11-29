import { getServiceSupabase } from '../../lib/supabase';

function sameTimestamp(tsA, tsB) {
  if (!tsA || !tsB) return false;
  const a = Date.parse(tsA);
  const b = Date.parse(tsB);
  if (Number.isNaN(a) || Number.isNaN(b)) return String(tsA) === String(tsB);
  return Math.abs(a - b) < 5000;
}

function normalizeTrial(t, targetPid, fallbackCondition) {
  const cond = ['Condition_A', 'Condition_B'].includes(t.assigned_condition)
    ? t.assigned_condition
    : fallbackCondition;
  const trueLabel = t.true_label === 'Genuine' ? 'Genuine' : 'Scam';
  const choice = ['Proceed', 'Verify', 'Ignore'].includes(t.user_choice)
    ? t.user_choice
    : 'Verify';

  return {
    participant_id: targetPid,
    assigned_condition: cond,
    is_practice: Boolean(t.is_practice),
    display_order: parseInt(t.display_order, 10) || 1,
    message_id: String(t.message_id || 'M01'),
    context_category: t.context_category || '',
    true_label: trueLabel,
    warning_present: Boolean(t.warning_present),
    warning_category: t.warning_category || '',
    user_choice: choice,
    is_unsafe_choice: trueLabel === 'Scam' && choice === 'Proceed' ? 1 : 0,
    is_false_rejection: trueLabel === 'Genuine' && choice === 'Ignore' ? 1 : 0,
    response_latency_ms: Math.max(0, parseFloat(t.response_latency_ms) || 0),
    is_tab_switched: Boolean(t.is_tab_switched),
    timestamp_utc: t.timestamp_utc || new Date().toISOString(),
    material_version: t.material_version || 'v2.0-middle-ground',
  };
}

async function allocateUniqueRecoveryPid(supabase) {
  const { data, error } = await supabase
    .from('participants')
    .select('participant_id')
    .like('participant_id', 'PID-REC-%');

  if (error) throw error;

  let maxNum = 0;
  for (const row of data || []) {
    const m = /^PID-REC-(\d+)$/.exec(row.participant_id || '');
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return maxNum;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return res.status(503).json({ error: 'Database unavailable' });
  }

  try {
    // Optional post-recovery demographics update
    if (req.body?.action === 'update_demographics') {
      const { participant_id, demographics } = req.body;
      if (!participant_id || !demographics) {
        return res.status(400).json({ error: 'Missing participant_id or demographics' });
      }
      const { error } = await supabase
        .from('participants')
        .update({
          academic_level: demographics.academic_level || 'Recovered_Cache',
          department_group: demographics.department_group || 'Recovered_Cache',
          mfs_usage_frequency: demographics.mfs_usage_frequency || 'Recovered_Cache',
          prior_scam_exposure: demographics.prior_scam_exposure || 'Recovered_Cache',
        })
        .eq('participant_id', participant_id);

      if (error) throw error;
      return res.status(200).json({ ok: true, updated: participant_id });
    }

    const sessions = Array.isArray(req.body?.sessions) ? req.body.sessions : [];
    const results = [];

    for (const sess of sessions) {
      const trials = Array.isArray(sess.trials) ? sess.trials : [];
      const feedback = sess.feedback || null;
      const demographics = sess.demographics || null;
      const localPid = String(sess.local_pid || '').trim();
      const mappedPid = sess.mapped_pid ? String(sess.mapped_pid).trim() : null;

      if (!localPid || (trials.length === 0 && !feedback)) {
        continue;
      }

      const candidatePid = mappedPid || localPid;
      const rawCond = sess.assigned_condition || trials[0]?.assigned_condition;
      const validCond = ['Condition_A', 'Condition_B'].includes(rawCond)
        ? rawCond
        : 'Condition_A';

      // Check if candidatePid already exists in Supabase
      const { data: existingParticipant, error: findErr } = await supabase
        .from('participants')
        .select('*')
        .eq('participant_id', candidatePid)
        .maybeSingle();

      if (findErr) throw findErr;

      let targetPid = candidatePid;
      let isSameSession = false;
      let existingTrials = [];

      if (existingParticipant) {
        const { data: dbTrials, error: trErr } = await supabase
          .from('trial_responses')
          .select('message_id, timestamp_utc')
          .eq('participant_id', candidatePid);

        if (trErr) throw trErr;
        existingTrials = dbTrials || [];

        if (mappedPid) {
          isSameSession = true;
        } else if (existingTrials.length > 0 && trials.length > 0) {
          isSameSession = trials.some((lt) =>
            existingTrials.some(
              (dt) => dt.message_id === lt.message_id && sameTimestamp(dt.timestamp_utc, lt.timestamp_utc)
            )
          );
        } else if (existingTrials.length === 0 && trials.length > 0) {
          const pTime = Date.parse(existingParticipant.created_at);
          const tTime = Date.parse(trials[0].timestamp_utc);
          if (!Number.isNaN(pTime) && !Number.isNaN(tTime) && Math.abs(tTime - pTime) < 3600000) {
            isSameSession = true;
          }
        }
      }

      const parsedClarity = feedback ? parseInt(feedback.clarity_rating, 10) : NaN;
      const validClarity = parsedClarity >= 1 && parsedClarity <= 5 ? parsedClarity : null;

      // If candidatePid is already taken by a DIFFERENT participant, assign a fresh PID-REC-XXX
      if (!existingParticipant || !isSameSession) {
        let baseRecNum = existingParticipant ? await allocateUniqueRecoveryPid(supabase) : 0;
        let createdParticipant = null;

        for (let attempt = 0; attempt < 5; attempt++) {
          const tryPid =
            !existingParticipant && attempt === 0
              ? candidatePid
              : `PID-REC-${String(baseRecNum + 1 + attempt).padStart(3, '0')}`;

          const firstTs = trials[0]?.timestamp_utc || new Date().toISOString();
          const lastTs = trials[trials.length - 1]?.timestamp_utc || new Date().toISOString();
          const isComplete = Boolean(feedback) || trials.length >= 24;

          const { data: inserted, error: insErr } = await supabase
            .from('participants')
            .insert({
              participant_id: tryPid,
              assigned_condition: validCond,
              device_type:
                sess.device_type ||
                (sess.viewport_width && parseInt(sess.viewport_width, 10) <= 768 ? 'Mobile' : 'Desktop'),
              viewport_width: parseInt(sess.viewport_width, 10) || 0,
              user_agent: sess.user_agent || '',
              academic_level: demographics?.academic_level || 'Recovered_Cache',
              department_group: demographics?.department_group || 'Recovered_Cache',
              mfs_usage_frequency: demographics?.mfs_usage_frequency || 'Recovered_Cache',
              prior_scam_exposure: demographics?.prior_scam_exposure || 'Recovered_Cache',
              clarity_rating: validClarity,
              feedback_helped_decide: feedback?.feedback_helped_decide || '',
              feedback_confusing: feedback?.feedback_confusing || '',
              feedback_disagreed: feedback?.feedback_disagreed || '',
              session_status: isComplete ? 'completed' : 'in_progress',
              total_duration_sec: parseFloat(feedback?.total_duration_sec) || 0,
              created_at: firstTs,
              completed_at: isComplete ? lastTs : null,
            })
            .select()
            .single();

          if (!insErr && inserted) {
            createdParticipant = inserted;
            targetPid = inserted.participant_id;
            existingTrials = [];
            break;
          }
          if (insErr && insErr.code === '23505') {
            if (baseRecNum === 0) baseRecNum = await allocateUniqueRecoveryPid(supabase);
            continue;
          }
          throw insErr;
        }

        if (!createdParticipant) {
          throw new Error(`Could not create participant record for ${localPid}`);
        }
      } else if (feedback && !existingParticipant.completed_at) {
        // Same existing session -> fill missing feedback if participant hadn't completed feedback yet
        await supabase
          .from('participants')
          .update({
            clarity_rating: validClarity,
            feedback_helped_decide: feedback.feedback_helped_decide || '',
            feedback_confusing: feedback.feedback_confusing || '',
            feedback_disagreed: feedback.feedback_disagreed || '',
            total_duration_sec: parseFloat(feedback.total_duration_sec) || 0,
            session_status: 'completed',
            completed_at: new Date().toISOString(),
          })
          .eq('participant_id', targetPid);
      }

      // Filter out any trials already recorded in Supabase
      const missingTrials = trials.filter(
        (lt) =>
          !existingTrials.some(
            (dt) => dt.message_id === lt.message_id && sameTimestamp(dt.timestamp_utc, lt.timestamp_utc)
          )
      );

      if (missingTrials.length > 0) {
        const rowsToInsert = missingTrials.map((lt) => normalizeTrial(lt, targetPid, validCond));
        const { error: trInsertErr } = await supabase.from('trial_responses').insert(rowsToInsert);
        if (trInsertErr) throw trInsertErr;
      }

      const currentAcademic = existingParticipant?.academic_level || demographics?.academic_level;
      const needsDemographics = !currentAcademic || currentAcademic === 'Recovered_Cache';

      results.push({
        local_pid: localPid,
        synced_pid: targetPid,
        inserted_trials: missingTrials.length,
        total_local_trials: trials.length,
        needs_demographics: needsDemographics && missingTrials.length > 0,
        status: !existingParticipant || !isSameSession
          ? targetPid !== localPid
            ? 'recovered_new_id'
            : 'recovered'
          : missingTrials.length > 0
          ? 'topped_up'
          : 'already_synced',
      });
    }

    return res.status(200).json({ ok: true, results });
  } catch (error) {
    console.error('Recovery API error:', error);
    return res.status(503).json({ ok: false, error: error.message });
  }
}
