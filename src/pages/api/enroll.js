import { getServiceSupabase } from '../../lib/supabase';

// In-memory fallback counters for local dev/testing before Supabase is connected
let mockCountA = 0;
let mockCountB = 0;
let mockTotal = 0;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabase = getServiceSupabase();
    const { academic_level, department_group, mfs_usage_frequency, prior_scam_exposure, device_type, viewport_width, user_agent } = req.body;

    if (supabase) {
      // Live Supabase Mode
      const { data: allParticipants, error: countError } = await supabase
        .from('participants')
        .select('assigned_condition');
      
      if (countError) throw countError;

      const countA = (allParticipants || []).filter(p => p.assigned_condition === 'Condition_A').length;
      const countB = (allParticipants || []).filter(p => p.assigned_condition === 'Condition_B').length;
      
      // Concealed balanced randomization
      let assigned_condition;
      if (countA < countB) {
        assigned_condition = 'Condition_A';
      } else if (countB < countA) {
        assigned_condition = 'Condition_B';
      } else {
        assigned_condition = Math.random() < 0.5 ? 'Condition_A' : 'Condition_B';
      }

      const totalCount = (allParticipants || []).length + 1;
      const participant_id = `PID-${String(totalCount).padStart(3, '0')}`;

      const { data, error } = await supabase
        .from('participants')
        .insert({
          participant_id,
          assigned_condition,
          academic_level,
          department_group,
          mfs_usage_frequency,
          prior_scam_exposure,
          device_type,
          viewport_width: parseInt(viewport_width) || 0,
          user_agent: user_agent || '',
          session_status: 'in_progress',
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(200).json({ participant_id, assigned_condition });
    } else {
      // Local Mock / Demo Mode (runs seamlessly when Supabase credentials are pending)
      let assigned_condition;
      if (mockCountA < mockCountB) {
        assigned_condition = 'Condition_A';
        mockCountA++;
      } else if (mockCountB < mockCountA) {
        assigned_condition = 'Condition_B';
        mockCountB++;
      } else {
        assigned_condition = Math.random() < 0.5 ? 'Condition_A' : 'Condition_B';
        if (assigned_condition === 'Condition_A') mockCountA++; else mockCountB++;
      }

      mockTotal++;
      const participant_id = `PID-${String(mockTotal).padStart(3, '0')}`;
      return res.status(200).json({ participant_id, assigned_condition, note: 'demo_local_mode' });
    }
  } catch (error) {
    console.error('Enrollment error:', error);
    // Graceful fallback to allow testing
    const fallbackId = `PID-${Date.now().toString().slice(-3)}`;
    const fallbackCond = Math.random() < 0.5 ? 'Condition_A' : 'Condition_B';
    return res.status(200).json({ participant_id: fallbackId, assigned_condition: fallbackCond, warning: 'fallback_mode' });
  }
}
