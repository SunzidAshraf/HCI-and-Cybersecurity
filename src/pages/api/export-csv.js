import { getServiceSupabase } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { password, type } = req.query;
  const adminPass = process.env.ADMIN_PASSWORD || 'bangla-scam-research-2026';

  if (password !== adminPass) {
    return res.status(401).json({ error: 'Unauthorized: Invalid Admin Password' });
  }

  if (!['trial_responses', 'participants'].includes(type)) {
    return res.status(400).json({ error: 'Invalid type. Use trial_responses or participants.' });
  }

  try {
    const supabase = getServiceSupabase();
    let data = [];

    if (supabase) {
      const orderCol = type === 'trial_responses' ? 'timestamp_utc' : 'created_at';
      const { data: dbData, error } = await supabase
        .from(type)
        .select('*')
        .order(orderCol, { ascending: true });

      if (error) throw error;
      data = dbData || [];
    }

    const date = new Date().toISOString().split('T')[0];

    if (!data || data.length === 0) {
      // Return empty CSV template with standard research headers
      let headers = [];
      if (type === 'trial_responses') {
        headers = [
          'timestamp_utc', 'participant_id', 'assigned_condition', 'is_practice',
          'display_order', 'message_id', 'context_category', 'true_label',
          'warning_present', 'warning_category', 'user_choice', 'is_unsafe_choice',
          'is_false_rejection', 'response_latency_ms', 'is_tab_switched', 'material_version'
        ];
      } else {
        headers = [
          'created_at', 'participant_id', 'assigned_condition', 'device_type',
          'viewport_width', 'academic_level', 'department_group', 'mfs_usage_frequency',
          'prior_scam_exposure', 'clarity_rating', 'feedback_helped_decide',
          'feedback_confusing', 'feedback_disagreed', 'session_status', 'total_duration_sec', 'completed_at'
        ];
      }
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=${type}_${date}.csv`);
      return res.status(200).send('\uFEFF' + headers.join(',') + '\n');
    }

    // Convert to CSV
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(h => {
        const val = row[h];
        if (val === null || val === undefined) return '';
        const str = String(val);
        // Quote if contains comma, quote, or newline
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
    return res.status(500).json({ error: 'Failed to export data: ' + error.message });
  }
}
