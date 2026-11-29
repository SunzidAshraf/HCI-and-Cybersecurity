import { getServiceSupabase } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return res.status(503).json({
      error: 'ডাটাবেস কনফিগার করা হয়নি। অনুগ্রহ করে অ্যাডমিনকে জানান।',
    });
  }

  try {
    const {
      academic_level,
      department_group,
      mfs_usage_frequency,
      prior_scam_exposure,
      device_type,
      viewport_width,
      user_agent,
    } = req.body;

    // Fetch existing participants for balanced allocation & next sequential PID
    const { data: allParticipants, error: countError } = await supabase
      .from('participants')
      .select('participant_id, assigned_condition');

    if (countError) throw countError;

    const rows = allParticipants || [];
    const countA = rows.filter((p) => p.assigned_condition === 'Condition_A').length;
    const countB = rows.filter((p) => p.assigned_condition === 'Condition_B').length;

    // Concealed balanced randomization
    let assigned_condition;
    if (countA < countB) {
      assigned_condition = 'Condition_A';
    } else if (countB < countA) {
      assigned_condition = 'Condition_B';
    } else {
      assigned_condition = Math.random() < 0.5 ? 'Condition_A' : 'Condition_B';
    }

    // Find highest existing numeric PID-XXX so recovered IDs never break sequence
    let maxNum = 0;
    for (const row of rows) {
      const match = /^PID-(\d+)$/.exec(row.participant_id || '');
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }

    // Retry up to 3 times if two participants submit at the exact same millisecond
    let enrolled = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const nextNum = maxNum + 1 + attempt;
      const participant_id = `PID-${String(nextNum).padStart(3, '0')}`;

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
          viewport_width: parseInt(viewport_width, 10) || 0,
          user_agent: user_agent || '',
          session_status: 'in_progress',
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (!error && data) {
        enrolled = data;
        break;
      }

      // 23505 = unique_violation on participant_id -> retry next number
      if (error && error.code === '23505') {
        continue;
      }
      throw error;
    }

    if (!enrolled) {
      throw new Error('Could not allocate unique participant ID after retries');
    }

    return res.status(200).json({
      participant_id: enrolled.participant_id,
      assigned_condition: enrolled.assigned_condition,
    });
  } catch (error) {
    console.error('Enrollment error:', error);
    return res.status(503).json({
      error: 'ডাটাবেসের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
      details: error.message,
    });
  }
}
