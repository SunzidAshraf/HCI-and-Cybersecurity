import { getServiceSupabase } from '../../lib/supabase';

// Fetch all rows in 1000-row pages so >1000 trial rows never get truncated by Supabase default limit
async function fetchAllRows(supabase, table, orderCol) {
  const pageSize = 1000;
  let from = 0;
  let allRows = [];

  while (true) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order(orderCol, { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) throw error;
    if (!data || data.length === 0) break;

    allRows = allRows.concat(data);
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return allRows;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { password, type, mode } = req.query;
  const adminPass = process.env.ADMIN_PASSWORD || 'bangla-scam-research-2026';

  if (password !== adminPass) {
    return res.status(401).json({ error: 'Unauthorized: Invalid Admin Password' });
  }

  const supabase = getServiceSupabase();

  // Lightweight live health & stats check for /admin dashboard
  if (mode === 'status') {
    if (!supabase) {
      return res.status(200).json({
        connected: false,
        error: 'Supabase environment variables are missing or invalid in Vercel.',
      });
    }

    try {
      const participants = await fetchAllRows(supabase, 'participants', 'created_at');
      const { count: totalTrials, error: countErr } = await supabase
        .from('trial_responses')
        .select('*', { count: 'exact', head: true });

      if (countErr) throw countErr;

      const stats = {
        totalParticipants: participants.length,
        completedParticipants: participants.filter((p) => p.session_status === 'completed').length,
        groupACount: participants.filter((p) => p.assigned_condition === 'Condition_A').length,
        groupBCount: participants.filter((p) => p.assigned_condition === 'Condition_B').length,
        mobileCount: participants.filter((p) => p.device_type === 'Mobile').length,
        desktopCount: participants.filter((p) => p.device_type === 'Desktop').length,
        totalTrials: totalTrials || 0,
      };

      return res.status(200).json({ connected: true, stats });
    } catch (error) {
      return res.status(200).json({
        connected: false,
        error: error.message || 'Unable to reach Supabase database.',
      });
    }
  }

  if (!['trial_responses', 'participants'].includes(type)) {
    return res.status(400).json({ error: 'Invalid type. Use trial_responses or participants.' });
  }

  try {
    if (!supabase) {
      return res.status(503).json({
        error: 'Supabase is not configured. Check NEXT_PUBLIC_SUPABASE_URL and keys in Vercel.',
      });
    }

    const orderCol = type === 'trial_responses' ? 'timestamp_utc' : 'created_at';
    const data = await fetchAllRows(supabase, type, orderCol);
    const date = new Date().toISOString().split('T')[0];

    if (!data || data.length === 0) {
      const headers =
        type === 'trial_responses'
          ? [
              'timestamp_utc', 'participant_id', 'assigned_condition', 'is_practice',
              'display_order', 'message_id', 'context_category', 'true_label',
              'warning_present', 'warning_category', 'user_choice', 'is_unsafe_choice',
              'is_false_rejection', 'response_latency_ms', 'is_tab_switched', 'material_version',
            ]
          : [
              'created_at', 'participant_id', 'assigned_condition', 'device_type',
              'viewport_width', 'academic_level', 'department_group', 'mfs_usage_frequency',
              'prior_scam_exposure', 'clarity_rating', 'feedback_helped_decide',
              'feedback_confusing', 'feedback_disagreed', 'session_status', 'total_duration_sec', 'completed_at',
            ];

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=${type}_${date}.csv`);
      return res.status(200).send('\uFEFF' + headers.join(',') + '\n');
    }

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map((h) => {
        const val = row[h];
        if (val === null || val === undefined) return '';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      });
      csvRows.push(values.join(','));
    }

    const csv = csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=${type}_${date}.csv`);
    return res.status(200).send('\uFEFF' + csv); // BOM for Excel UTF-8 compatibility
  } catch (error) {
    console.error('Export error:', error);
    return res.status(503).json({
      error: `Database unreachable (${error.message}). If using Supabase Free Tier, check if your project is paused and click "Resume project" in Supabase Dashboard.`,
    });
  }
}
